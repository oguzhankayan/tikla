import Foundation

struct Deeplink: Codable, Identifiable, Sendable {
    let id: String
    let userId: String
    let code: String
    let originalUrl: String
    var platform: String?
    var title: String?
    var clickCount: Int?
    var isActive: Bool?
    let createdAt: Date

    var shortUrl: String {
        "tikla.to/dl/\(code)"
    }
}

/// API response wrapper
struct DeeplinksResponse: Codable, Sendable {
    let deeplinks: [Deeplink]
}
