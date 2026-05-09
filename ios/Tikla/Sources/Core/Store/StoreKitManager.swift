import StoreKit
import Foundation
import Sentry

@MainActor
@Observable
final class StoreKitManager {
    static let shared = StoreKitManager()

    private(set) var products: [Product] = []
    private(set) var purchasedProductIDs: Set<String> = []
    private(set) var subscriptionStatus: Product.SubscriptionInfo.RenewalState?
    private(set) var isInBillingRetry = false
    private(set) var isInGracePeriod = false
    private(set) var isLoading = false
    private(set) var isPurchasePending = false
    private(set) var wasSubscriptionRevoked = false
    private(set) var isEligibleForIntroOffer = false

    var syncError: String?

    private var transactionListener: Task<Void, Never>?

    init() {
        transactionListener = listenForTransactions()
        Task { [weak self] in
            await self?.updatePurchasedProducts()
            await self?.loadProducts()
        }
    }

    // MARK: - Products

    func loadProducts() async {
        isLoading = true
        defer { isLoading = false }

        do {
            products = try await Product.products(for: Configuration.allProductIDs)
                .sorted { $0.price < $1.price }
            await checkIntroEligibility()
        } catch {
            #if DEBUG
            print("[StoreKit] Failed to load products: \(error)")
            #endif
        }
    }

    func checkIntroEligibility() async {
        guard let product = proMonthly ?? proYearly ?? businessMonthly ?? businessYearly,
              let subscription = product.subscription else {
            isEligibleForIntroOffer = false
            #if DEBUG
            print("[StoreKit] No product found for intro eligibility check")
            #endif
            return
        }
        let eligible = await subscription.isEligibleForIntroOffer
        isEligibleForIntroOffer = eligible
        #if DEBUG
        print("[StoreKit] Intro offer eligible: \(eligible), product: \(product.id), price: \(product.displayPrice)")
        #endif
    }

    func product(for id: String) -> Product? {
        products.first { $0.id == id }
    }

    var proMonthly: Product? { product(for: Configuration.proMonthlyProductID) }
    var proYearly: Product? { product(for: Configuration.proYearlyProductID) }
    var businessMonthly: Product? { product(for: Configuration.businessMonthlyProductID) }
    var businessYearly: Product? { product(for: Configuration.businessYearlyProductID) }

    // MARK: - Purchase

    enum PurchaseResult {
        case success(Transaction)
        case pending
        case cancelled
    }

    func purchase(_ product: Product, userID: String? = nil) async throws -> PurchaseResult {
        var options: Set<Product.PurchaseOption> = []
        if let userID, let token = UUID(uuidString: userID) {
            options.insert(.appAccountToken(token))
        }

        let result = try await product.purchase(options: options)

        switch result {
        case .success(let verification):
            let transaction = try checkStoreVerification(verification)
            await transaction.finish()

            await syncWithBackend(transaction: transaction)

            purchasedProductIDs.insert(product.id)
            isPurchasePending = false
            await refreshSubscriptionStatus()
            return .success(transaction)

        case .userCancelled:
            return .cancelled

        case .pending:
            isPurchasePending = true
            return .pending

        @unknown default:
            return .cancelled
        }
    }

    func clearPendingState() {
        isPurchasePending = false
    }

    func clearRevocationFlag() {
        wasSubscriptionRevoked = false
    }

    // MARK: - Restore

    func restorePurchases() async {
        do {
            try await AppStore.sync()
        } catch {
            #if DEBUG
            print("[StoreKit] Restore failed: \(error)")
            #endif
            syncError = "Satın almalar geri yüklenemedi. Lütfen tekrar deneyin."
        }
        await updatePurchasedProducts()
    }

    // MARK: - Entitlements

    func updatePurchasedProducts() async {
        var purchased: Set<String> = []

        for await result in Transaction.currentEntitlements {
            if let transaction = try? checkStoreVerification(result),
               transaction.revocationDate == nil {
                purchased.insert(transaction.productID)
            }
        }

        if isPurchasePending && !purchased.isEmpty {
            isPurchasePending = false
        }

        purchasedProductIDs = purchased
        await refreshSubscriptionStatus()
    }

    var hasActiveSubscription: Bool {
        !purchasedProductIDs.isEmpty
    }

    var currentSubscriptionProductID: String? {
        purchasedProductIDs.first
    }

    // MARK: - Subscription Status

    func refreshSubscriptionStatus() async {
        guard let product = proMonthly ?? proYearly ?? businessMonthly ?? businessYearly,
              let subscription = product.subscription else { return }

        do {
            let statuses = try await subscription.status
            guard let status = statuses.first else {
                subscriptionStatus = nil
                isInBillingRetry = false
                isInGracePeriod = false
                return
            }

            subscriptionStatus = status.state

            if let renewalInfo = try? checkStoreVerification(status.renewalInfo) {
                isInGracePeriod = renewalInfo.gracePeriodExpirationDate != nil
                isInBillingRetry = status.state == .revoked ? false : renewalInfo.isInBillingRetry
            }
        } catch {
            #if DEBUG
            print("[StoreKit] Failed to fetch subscription status: \(error)")
            #endif
        }
    }

    // MARK: - Backend Sync

    private func syncWithBackend(transaction: Transaction) async {
        struct VerifyBody: Encodable {
            let originalTransactionId: String
            let productId: String
            let environment: String
        }

        let body = VerifyBody(
            originalTransactionId: String(transaction.originalID),
            productId: transaction.productID,
            environment: transaction.environment.rawValue
        )

        do {
            try await APIClient.shared.post(.appleVerify, body: body)
            syncError = nil
        } catch {
            #if DEBUG
            print("[StoreKit] Backend sync failed: \(error)")
            #endif
            syncError = "Satın alma kaydedilemedi. Lütfen internet bağlantınızı kontrol edip tekrar deneyin."
            SentrySDK.capture(error: error)
        }
    }

    // MARK: - Transaction Listener

    private func listenForTransactions() -> Task<Void, Never> {
        Task.detached { [weak self] in
            for await result in Transaction.updates {
                guard let self else { return }
                do {
                    let transaction = try checkStoreVerification(result)
                    await transaction.finish()
                    if transaction.revocationDate != nil {
                        await MainActor.run {
                            self.purchasedProductIDs.remove(transaction.productID)
                            self.wasSubscriptionRevoked = true
                        }
                    } else {
                        await self.syncWithBackend(transaction: transaction)
                        await self.updatePurchasedProducts()
                    }
                } catch {
                    #if DEBUG
                    print("[StoreKit] Transaction verification failed: \(error)")
                    #endif
                    SentrySDK.capture(error: error)
                }
            }
        }
    }

    // MARK: - Verification

    nonisolated private func checkStoreVerification<T>(_ result: VerificationResult<T>) throws -> T {
        switch result {
        case .verified(let value):
            return value
        case .unverified:
            throw StoreError.failedVerification
        }
    }
}

enum StoreError: LocalizedError {
    case failedVerification

    var errorDescription: String? {
        "Satın alma doğrulanamadı. Lütfen tekrar deneyin."
    }
}
