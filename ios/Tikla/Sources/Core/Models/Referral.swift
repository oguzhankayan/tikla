import Foundation

struct ReferralCode: Codable, Identifiable, Sendable {
    let id: String
    let userId: String?
    let code: String
    var uses: Int
    var successfulRefs: Int
    var proMonthsEarned: Int
    let createdAt: Date
}

struct ReferralStats: Codable, Sendable {
    let code: String?
    let totalVisits: Int
    let successfulReferrals: Int
    let proMonthsEarned: Int
    let recentReferrals: [RecentReferral]?
}

struct RecentReferral: Codable, Identifiable, Sendable {
    let id: String
    let converted: Bool
    let createdAt: String?
    let convertedAt: String?
}
