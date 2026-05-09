import Foundation

struct User: Codable, Identifiable, Sendable {
    let id: String
    let clerkId: String
    let email: String
    let username: String
    var displayName: String?
    var bio: String?
    var avatarUrl: String?
    var plan: String
    var customDomain: String?
    var locale: String?
    var currency: String?
    var onboardingCompleted: Bool
    var activatedAt: Date?
    var trialEndsAt: Date?
    var trialConverted: Bool
    var paymentFailedAt: Date?
    var referredByCode: String?
    var aiProfileGenerations: Int?
    var dismissedHints: [String: Bool]?
    var digestUnsubscribed: Bool?
    var allEmailsUnsubscribed: Bool?
    let createdAt: Date
    var updatedAt: Date

    var effectivePlan: PlanType {
        // Check trial
        if let trialEnd = trialEndsAt, trialEnd > Date(), !trialConverted {
            return .pro
        }
        return PlanType(rawValue: plan) ?? .free
    }

    var isTrialActive: Bool {
        guard let trialEnd = trialEndsAt, !trialConverted else { return false }
        return trialEnd > Date()
    }

    var trialDaysRemaining: Int {
        guard let trialEnd = trialEndsAt, isTrialActive else { return 0 }
        return max(0, Calendar.current.dateComponents([.day], from: Date(), to: trialEnd).day ?? 0)
    }

    var firstName: String {
        (displayName ?? username).components(separatedBy: " ").first ?? username
    }
}

enum PlanType: String, Codable, CaseIterable, Sendable {
    case free
    case starter
    case pro
    case business

    var displayName: String {
        switch self {
        case .free: "Ücretsiz"
        case .starter: "Başlangıç"
        case .pro: "Pro"
        case .business: "İşletme"
        }
    }

    var maxPages: Int {
        switch self {
        case .free: 1
        case .starter, .pro, .business: 3
        }
    }

    var analyticsRetentionDays: Int {
        switch self {
        case .free: 7
        case .starter, .pro: 90
        case .business: 365
        }
    }

    var maxThemes: Int {
        switch self {
        case .free: 3
        case .starter, .pro, .business: .max
        }
    }

    var deepLinks: Bool { true } // All plans
    var removeBranding: Bool { self != .free }
    var scheduledLinks: Bool { self != .free }
    var emailCollection: Bool { self != .free }
    var exclusiveContent: Bool { self == .pro || self == .business }
    var customCss: Bool { self == .business }
    var agencyCreate: Bool { self == .business }
    var agencyJoin: Bool { self == .pro || self == .business }
}
