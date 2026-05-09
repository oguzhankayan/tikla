import Foundation

enum Configuration {
    // MARK: - API
    static let apiBaseURL = URL(string: "https://tikla.to/api")!
    static let webBaseURL = URL(string: "https://tikla.to")!

    // MARK: - Clerk
    static let clerkPublishableKey: String = {
        Bundle.main.infoDictionary?["CLERK_PUBLISHABLE_KEY"] as? String ?? "pk_live_Y2xlcmsudGlrbGEudG8k"
    }()

    // MARK: - Sentry (injected via xcconfig → Info.plist via INFOPLIST_KEY_SENTRY_DSN)
    static let sentryDSN: String = {
        Bundle.main.infoDictionary?["SENTRY_DSN"] as? String ?? ""
    }()

    // MARK: - StoreKit Product IDs
    static let proMonthlyProductID = "com.tikla.pro.monthly"
    static let proYearlyProductID = "com.tikla.pro.yearly"
    static let businessMonthlyProductID = "com.tikla.business.monthly"
    static let businessYearlyProductID = "com.tikla.business.yearly"

    static var allProductIDs: Set<String> {
        [proMonthlyProductID, proYearlyProductID, businessMonthlyProductID, businessYearlyProductID]
    }

    // MARK: - Validation
    static func validateKeys() {
        #if DEBUG
        if clerkPublishableKey.isEmpty || !clerkPublishableKey.hasPrefix("pk_") {
            print("⚠️ [Configuration] Clerk publishable key is invalid. Check Info.plist or Configuration.swift.")
        }
        if sentryDSN.isEmpty {
            print("⚠️ [Configuration] Sentry DSN is empty. Crash reporting disabled.")
        }
        #endif
    }

    // MARK: - Environment
    static var isProduction: Bool {
        #if DEBUG
        return false
        #else
        return true
        #endif
    }
}
