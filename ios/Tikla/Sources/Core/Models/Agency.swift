import Foundation

struct Agency: Codable, Identifiable, Sendable {
    let id: String
    let name: String
    var logoUrl: String?
    let ownerId: String
    var role: String?          // user's role in this agency
    var members: [AgencyMember]?
    var memberCount: Int?
    let createdAt: Date
    var updatedAt: Date
}

struct AgencyMember: Codable, Identifiable, Sendable {
    let id: String
    var agencyId: String?
    let userId: String
    var role: AgencyRole
    var joinedAt: Date?
    let createdAt: Date?

    // Joined user info
    var username: String?
    var displayName: String?
    var avatarUrl: String?
    var email: String?
}

enum AgencyRole: String, Codable, Sendable {
    case owner
    case admin
    case member

    var displayName: String {
        switch self {
        case .owner: "Kurucu"
        case .admin: "Yönetici"
        case .member: "Üye"
        }
    }
}

// MARK: - Bulk Link Campaign

struct BulkLinkCampaign: Identifiable, Sendable {
    let id: String // Generated from title+url hash
    let title: String
    let url: String
    let linkIds: [String]
    let memberCount: Int
    let isActive: Bool
    let scheduledStart: Date?
    let scheduledEnd: Date?
    let createdAt: Date
}

struct BulkLinkItem: Codable, Sendable {
    let id: String
    let title: String
    let url: String?
    let isActive: Bool
    let isPinned: Bool?
    let scheduledStart: Date?
    let scheduledEnd: Date?
    let createdAt: Date
    let updatedAt: Date
    let userId: String?
    let username: String?
}

struct AgencyInvite: Codable, Identifiable, Sendable {
    let id: String
    let agencyId: String
    let email: String
    var role: AgencyRole
    var token: String?
    let expiresAt: Date?
    let createdAt: Date

    var isExpired: Bool {
        guard let exp = expiresAt else { return false }
        return exp < Date()
    }
}
