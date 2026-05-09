import Foundation

struct ContactMessage: Codable, Identifiable, Sendable {
    let id: String
    let userId: String
    let linkId: String
    let name: String
    let email: String
    let message: String
    var isRead: Bool
    let createdAt: Date
}
