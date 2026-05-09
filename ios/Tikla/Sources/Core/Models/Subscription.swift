import Foundation

struct Subscription: Codable, Identifiable, Sendable {
    let id: String
    let userId: String
    var planId: String
    var provider: String // "iyzico" | "apple_iap"
    var status: String // "active" | "pending" | "unpaid" | "cancelled"
    var currentPeriodStart: Date?
    var currentPeriodEnd: Date?
    var cancelAtPeriodEnd: Bool
    var cycle: String // "monthly" | "yearly"

    // Apple IAP fields
    var appleOriginalTransactionId: String?
    var appleProductId: String?
    var appleEnvironment: String?

    let createdAt: Date
    var updatedAt: Date

    var isActive: Bool {
        status == "active" || (status == "cancelled" && !isPeriodExpired)
    }

    var isPeriodExpired: Bool {
        guard let end = currentPeriodEnd else { return true }
        return end < Date()
    }

    var isAppleSubscription: Bool { provider == "apple_iap" }
}

struct BillingDetails: Codable, Sendable {
    let subscription: BillingSubscription?
}

struct BillingSubscription: Codable, Sendable {
    let status: String
    let trialDays: Int?
    let trialEndDate: String?
    let planName: String?
    let nextPayment: NextPayment?
    let orders: [BillingOrder]?
}

struct NextPayment: Codable, Sendable {
    let date: String?
    let amount: Double?
    let status: String?
}

struct BillingOrder: Codable, Identifiable, Sendable {
    var id: String { referenceCode }
    let referenceCode: String
    let date: String?
    let amount: Double?
    let status: String?
}
