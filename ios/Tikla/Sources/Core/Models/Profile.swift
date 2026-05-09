import Foundation

struct Profile: Codable, Identifiable, Sendable {
    let id: String
    let userId: String

    // Theme
    var themeId: String?

    // Colors
    var backgroundColor: String?
    var backgroundGradient: String?
    var backgroundImage: String?
    var buttonColor: String?
    var buttonTextColor: String?
    var textColor: String?
    var titleColor: String?

    // Wallpaper
    var wallpaperStyle: String?
    var gradientStartColor: String?
    var gradientEndColor: String?
    var gradientDirection: String?

    // Typography
    var fontFamily: String?

    // Button styling
    var buttonStyle: String?
    var buttonShape: String?

    // Layout
    var headerLayout: String?
    var titleSize: String?

    // Branding
    var showBranding: Bool?

    // SEO
    var seoTitle: String?
    var seoDescription: String?
    var ogImage: String?
    var customCss: String?

    // Social icons
    var socialIcons: [SocialIcon]?

    // Toggles
    var bioEnabled: Bool?
    var emailContactEnabled: Bool?

    // Video
    var profileVideoUrl: String?

    // Deep link banner
    var deeplinkBannerEnabled: Bool?

    // Section ordering
    var sectionOrder: [String]?

    let createdAt: Date
    var updatedAt: Date
}

struct SocialIcon: Codable, Identifiable, Sendable {
    var id: String { platform }
    let platform: String
    let url: String
}
