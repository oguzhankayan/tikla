import Foundation

struct SupportTicket: Codable, Identifiable, Sendable {
    let id: String
    let userId: String
    var subject: String
    var status: TicketStatus
    let createdAt: Date
    var updatedAt: Date
}

enum TicketStatus: String, Codable, Sendable {
    case open
    case answered
    case closed

    var displayName: String {
        switch self {
        case .open: "Açık"
        case .answered: "Yanıtlandı"
        case .closed: "Kapatıldı"
        }
    }
}

struct SupportMessage: Codable, Identifiable, Sendable {
    let id: String
    let ticketId: String
    let senderId: String?
    let isAdmin: Bool
    let message: String
    let createdAt: Date
}
