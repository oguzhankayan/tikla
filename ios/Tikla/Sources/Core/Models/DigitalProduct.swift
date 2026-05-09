import Foundation

struct DigitalProduct: Codable, Identifiable, Sendable {
    let id: String
    let userId: String
    var title: String
    var description: String?
    var type: String // "downloadable" | "pay_to_unlock"
    var price: Int? // in cents
    var currency: String?
    var fileUrl: String?
    var previewUrl: String?
    var thumbnailUrl: String?
    var isActive: Bool
    var position: Int
    var salesCount: Int?
    let createdAt: Date
    var updatedAt: Date

    @MainActor
    var formattedPrice: String {
        let amount = Double(price ?? 0) / 100.0
        return Formatters.formatPrice(amount, currency: currency ?? "TRY")
    }
}
