import Foundation

struct Page: Codable, Identifiable, Hashable, Sendable {
    static func == (lhs: Page, rhs: Page) -> Bool { lhs.id == rhs.id }
    func hash(into hasher: inout Hasher) { hasher.combine(id) }
    let id: String
    let userId: String
    var title: String
    var slug: String
    var description: String?
    var displayName: String?
    var bio: String?
    var avatarUrl: String?
    var profileVideoUrl: String?
    var isMain: Bool
    var isActive: Bool

    // Theme overrides
    var themeId: String?
    var backgroundColor: String?
    var backgroundGradient: String?
    var backgroundImage: String?
    var buttonStyle: String?
    var buttonColor: String?
    var buttonTextColor: String?
    var textColor: String?
    var titleColor: String?
    var fontFamily: String?
    var theme: String?
    var wallpaperStyle: String?
    var gradientStartColor: String?
    var gradientEndColor: String?
    var gradientDirection: String?
    var headerLayout: String?
    var titleSize: String?
    var buttonShape: String?

    // Social
    var socialIcons: [SocialIcon]?

    // SEO
    var seoTitle: String?
    var seoDescription: String?
    var ogImage: String?
    var customCss: String?

    // Toggles
    var showBranding: Bool?
    var bioEnabled: Bool?
    var emailContactEnabled: Bool?
    var deeplinkBannerEnabled: Bool?
    var sectionOrder: [String]?

    let createdAt: Date
    var updatedAt: Date

    var publicURL: URL {
        let encoded = slug.addingPercentEncoding(withAllowedCharacters: .urlPathAllowed) ?? slug
        return URL(string: "https://tikla.to/\(encoded)") ?? URL(string: "https://tikla.to")!
    }
}
