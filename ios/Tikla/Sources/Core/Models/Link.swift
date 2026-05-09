import Foundation

struct TiklaLink: Codable, Identifiable, Sendable {
    let id: String
    var title: String
    var url: String?
    var type: LinkType
    var position: Int
    var isActive: Bool
    var isPinned: Bool?
    var thumbnailUrl: String?
    var iconName: String?

    // Scheduled
    var scheduledStart: Date?
    var scheduledEnd: Date?

    // Deep link config
    var deepLinkEnabled: Bool?
    var appScheme: String?
    var universalLink: String?
    var intentUri: String?
    var deepLinkConfig: DeepLinkConfig?

    // Styling / metadata
    var backgroundColor: String?
    var textColor: String?
    var borderColor: String?
    var outlined: Bool?
    var animation: String?
    var metadata: LinkMetadata?

    // Stats
    var clicks: Int?
    var clickCount: Int?

    let createdAt: Date
    var updatedAt: Date

    var isScheduled: Bool {
        scheduledStart != nil || scheduledEnd != nil
    }

    var isCurrentlyActive: Bool {
        guard isActive else { return false }
        let now = Date()
        if let start = scheduledStart, start > now { return false }
        if let end = scheduledEnd, end < now { return false }
        return true
    }

    var effectiveLayout: LinkLayout {
        metadata?.size?.normalized ?? .horizontal
    }

    @available(*, deprecated, renamed: "effectiveLayout")
    var effectiveSize: LinkSize {
        metadata?.size ?? .medium
    }

    var effectiveBackgroundColor: String? {
        metadata?.backgroundColor ?? backgroundColor
    }

    var effectiveTitleColor: String? {
        metadata?.titleColor ?? textColor
    }

    var totalClicks: Int {
        clickCount ?? clicks ?? 0
    }
}

struct DeepLinkConfig: Codable, Sendable {
    var appScheme: String?
    var androidIntent: String?
    var androidPackage: String?
    var universalLink: String?
    var iosAppStoreUrl: String?
    var platform: String?
}

struct LinkMetadata: Codable, Sendable {
    var size: LinkSize?
    var backgroundColor: String?
    var titleColor: String?
    var alignment: LinkAlignment?
    var fontWeight: Int?
    var useProfileColor: Bool?

    // Event-specific
    var eventDate: String?
    var eventTime: String?
    var eventLocation: String?
    var eventDescription: String?
    var ticketUrl: String?

    // Music-specific
    var artistName: String?
    var spotifyUrl: String?
    var appleMusicUrl: String?
    var youtubeMusicUrl: String?
    var deezerUrl: String?
    var tidalUrl: String?
    var amazonMusicUrl: String?
    var soundcloudUrl: String?

    // Map-specific
    var address: String?
    var directionsUrl: String?

    // Contact form
    var formTitle: String?
    var formDescription: String?

    // Email collect
    var heading: String?
    var buttonText: String?
    var placeholder: String?
    var emailButtonColor: String?
    var emailTextColor: String?
    var emailBackgroundColor: String?

    // Shop product
    var price: Double?
    var currency: String?
    var originalPrice: Double?
    var productUrl: String?
    var productImageUrl: String?

    // YouTube
    var videoId: String?

    // Exclusive content
    var description: String?
    var gateType: String?          // "email"
    var unlockButtonText: String?  // default: "İçeriği Aç"

    // Phone / WhatsApp
    var phoneNumber: String?
    var whatsappNumber: String?
    var message: String?
    var isWhatsApp: Bool?

    // Backend expects camelCase keys — override .convertToSnakeCase encoder strategy.
    enum CodingKeys: String, CodingKey {
        case size, backgroundColor, titleColor, alignment, fontWeight, useProfileColor
        case eventDate, eventTime, eventLocation, eventDescription, ticketUrl
        case artistName, spotifyUrl, appleMusicUrl, youtubeMusicUrl, deezerUrl, tidalUrl, amazonMusicUrl, soundcloudUrl
        case address, directionsUrl
        case formTitle, formDescription
        case heading, buttonText, placeholder, emailButtonColor, emailTextColor, emailBackgroundColor
        case price, currency, originalPrice, productUrl, productImageUrl
        case videoId
        case description, gateType, unlockButtonText
        case phoneNumber, whatsappNumber, message, isWhatsApp
    }
}

/// New 5-layout system. Decodes both legacy (big/medium/small/button) and new layout values.
enum LinkLayout: String, Codable, CaseIterable, Sendable {
    case vertical
    case horizontal
    case verticalOverlay = "vertical-overlay"
    case landscape
    case grid

    var displayName: String {
        switch self {
        case .vertical: "Dikey"
        case .horizontal: "Yatay"
        case .verticalOverlay: "Dikey Kaplama"
        case .landscape: "Yatay Görsel"
        case .grid: "Izgara"
        }
    }

    var systemIcon: String {
        switch self {
        case .vertical: "rectangle.portrait"
        case .horizontal: "rectangle"
        case .verticalOverlay: "rectangle.portrait.inset.filled"
        case .landscape: "rectangle.landscape.rotate"
        case .grid: "square.grid.2x2"
        }
    }
}

/// Legacy size enum — decodes old values and normalizes to LinkLayout.
enum LinkSize: String, Codable, CaseIterable, Sendable {
    // Legacy values (backward compat)
    case big
    case medium
    case small
    case button
    // New layout values
    case vertical
    case horizontal
    case verticalOverlay = "vertical-overlay"
    case landscape
    case grid

    /// Normalize legacy sizes to new layout types.
    var normalized: LinkLayout {
        switch self {
        case .big, .verticalOverlay: .verticalOverlay
        case .medium, .small, .button, .horizontal: .horizontal
        case .vertical: .vertical
        case .landscape: .landscape
        case .grid: .grid
        }
    }

    var displayName: String {
        normalized.displayName
    }
}

enum LinkAlignment: String, Codable, Sendable {
    case left
    case center
    case right
}

enum LinkType: String, Codable, CaseIterable, Sendable {
    case link
    case header
    case social
    case contactForm = "contact-form"
    case event
    case musicLink = "music-link"
    case map
    case emailCollect = "email-collect"
    case shopProduct = "shop-product"
    case youtube
    case exclusiveContent = "exclusive-content"

    var displayName: String {
        switch self {
        case .link: "Bağlantı"
        case .header: "Başlık"
        case .social: "Sosyal Medya"
        case .contactForm: "İletişim Formu"
        case .event: "Etkinlik"
        case .musicLink: "Müzik"
        case .map: "Harita"
        case .emailCollect: "E-posta Toplama"
        case .shopProduct: "Ürün"
        case .youtube: "YouTube Video"
        case .exclusiveContent: "Özel İçerik"
        }
    }

    var systemIcon: String {
        switch self {
        case .link: "link"
        case .header: "text.alignleft"
        case .social: "person.2"
        case .contactForm: "envelope"
        case .event: "calendar"
        case .musicLink: "music.note"
        case .map: "map"
        case .emailCollect: "at"
        case .shopProduct: "bag"
        case .youtube: "play.rectangle.fill"
        case .exclusiveContent: "lock.shield"
        }
    }

    var needsURL: Bool {
        switch self {
        case .header, .contactForm, .emailCollect, .event, .musicLink, .map, .youtube, .exclusiveContent: false
        default: true
        }
    }

    var hasSpecialEditor: Bool {
        switch self {
        case .event, .musicLink, .map, .contactForm, .emailCollect, .shopProduct, .youtube, .exclusiveContent: true
        default: false
        }
    }

    /// Hidden from the type picker (still decodable)
    var isHidden: Bool {
        self == .social
    }

    /// Link types that require a paid plan
    var requiresPaid: Bool {
        switch self {
        case .contactForm, .emailCollect, .shopProduct, .exclusiveContent: true
        default: false
        }
    }

    /// Link types that require Pro or Business plan
    var requiresPro: Bool {
        switch self {
        case .exclusiveContent: true
        default: false
        }
    }
}
