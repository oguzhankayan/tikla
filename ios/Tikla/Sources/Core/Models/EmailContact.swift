import Foundation

struct EmailContact: Codable, Identifiable, Sendable {
    let id: String
    let userId: String
    let email: String
    var name: String?
    var source: String?
    var confirmed: Bool?
    var unsubscribed: Bool?
    let createdAt: Date
}
