import Foundation

struct ThemePreset: Identifiable, Sendable {
    let id: String
    let name: String
    let bg: String
    let buttonColor: String
    let buttonTextColor: String
    let textColor: String
    let titleColor: String
    let fontFamily: String
    let wallpaperStyle: String
    var gradientStart: String?
    var gradientEnd: String?
    let buttonStyle: String
    let buttonShape: String

    var isFree: Bool {
        Self.freeThemeIds.contains(id)
    }

    static let freeThemeIds = ["minimal-light", "bloom", "dark-classic"]
    static let freeFontValues = ["Montserrat", "Poppins", "Inter"]

    static let all: [ThemePreset] = [
        // Light themes
        ThemePreset(id: "minimal-light", name: "Air", bg: "#ffffff", buttonColor: "#0f172a", buttonTextColor: "#ffffff", textColor: "#64748b", titleColor: "#0f172a", fontFamily: "Inter", wallpaperStyle: "gradient", gradientStart: "#ffffff", gradientEnd: "#f1f5f9", buttonStyle: "pill", buttonShape: "pill"),
        ThemePreset(id: "mineral", name: "Mineral", bg: "#faf7f2", buttonColor: "#78716c", buttonTextColor: "#ffffff", textColor: "#a8a29e", titleColor: "#1c1917", fontFamily: "Playfair Display", wallpaperStyle: "gradient", gradientStart: "#faf7f2", gradientEnd: "#f0ebe3", buttonStyle: "rounded", buttonShape: "rounded"),
        ThemePreset(id: "haven", name: "Haven", bg: "#f5f0e8", buttonColor: "#92400e", buttonTextColor: "#fffbeb", textColor: "#78716c", titleColor: "#292524", fontFamily: "Raleway", wallpaperStyle: "gradient", gradientStart: "#f5f0e8", gradientEnd: "#e7dfd4", buttonStyle: "pill", buttonShape: "pill"),
        ThemePreset(id: "cotton", name: "Cotton", bg: "#fdf4ff", buttonColor: "#a855f7", buttonTextColor: "#ffffff", textColor: "#9333ea", titleColor: "#581c87", fontFamily: "Nunito", wallpaperStyle: "gradient", gradientStart: "#fdf4ff", gradientEnd: "#f3e8ff", buttonStyle: "pill", buttonShape: "pill"),
        ThemePreset(id: "sage", name: "Sage", bg: "#f0fdf4", buttonColor: "#166534", buttonTextColor: "#ffffff", textColor: "#4ade80", titleColor: "#14532d", fontFamily: "DM Sans", wallpaperStyle: "gradient", gradientStart: "#f0fdf4", gradientEnd: "#dcfce7", buttonStyle: "rounded", buttonShape: "rounded"),
        ThemePreset(id: "linen", name: "Linen", bg: "#fffbeb", buttonColor: "#d97706", buttonTextColor: "#ffffff", textColor: "#92400e", titleColor: "#451a03", fontFamily: "Bricolage Grotesque", wallpaperStyle: "gradient", gradientStart: "#fffbeb", gradientEnd: "#fef3c7", buttonStyle: "rounded", buttonShape: "square"),
        // Colorful themes
        ThemePreset(id: "breeze", name: "Breeze", bg: "#fff1f2", buttonColor: "#e11d48", buttonTextColor: "#ffffff", textColor: "#be123c", titleColor: "#881337", fontFamily: "Poppins", wallpaperStyle: "gradient", gradientStart: "#fff1f2", gradientEnd: "#fce7f3", buttonStyle: "pill", buttonShape: "pill"),
        ThemePreset(id: "coral", name: "Coral", bg: "#fff7ed", buttonColor: "#ea580c", buttonTextColor: "#ffffff", textColor: "#c2410c", titleColor: "#7c2d12", fontFamily: "Outfit", wallpaperStyle: "gradient", gradientStart: "#fff7ed", gradientEnd: "#fed7aa", buttonStyle: "rounded", buttonShape: "pill"),
        ThemePreset(id: "dusk", name: "Dusk", bg: "#1e1b4b", buttonColor: "#f472b6", buttonTextColor: "#ffffff", textColor: "#c7d2fe", titleColor: "#e0e7ff", fontFamily: "Plus Jakarta Sans", wallpaperStyle: "gradient", gradientStart: "#312e81", gradientEnd: "#4c1d95", buttonStyle: "rounded", buttonShape: "rounded"),
        ThemePreset(id: "purple-blocks", name: "Blocks", bg: "#1e1b4b", buttonColor: "#a78bfa", buttonTextColor: "#1e1b4b", textColor: "#c7d2fe", titleColor: "#e0e7ff", fontFamily: "Space Grotesk", wallpaperStyle: "gradient", gradientStart: "#1e1b4b", gradientEnd: "#4338ca", buttonStyle: "rounded", buttonShape: "square"),
        ThemePreset(id: "nourish", name: "Nourish", bg: "#022c22", buttonColor: "#34d399", buttonTextColor: "#022c22", textColor: "#6ee7b7", titleColor: "#ecfdf5", fontFamily: "Bricolage Grotesque", wallpaperStyle: "gradient", gradientStart: "#022c22", gradientEnd: "#064e3b", buttonStyle: "pill", buttonShape: "pill"),
        ThemePreset(id: "ember", name: "Ember", bg: "#1c0a00", buttonColor: "#f97316", buttonTextColor: "#ffffff", textColor: "#fdba74", titleColor: "#fff7ed", fontFamily: "Montserrat", wallpaperStyle: "gradient", gradientStart: "#1c0a00", gradientEnd: "#431407", buttonStyle: "rounded", buttonShape: "rounded"),
        // Dark themes
        ThemePreset(id: "dark-classic", name: "Astrid", bg: "#09090b", buttonColor: "#b45309", buttonTextColor: "#fef3c7", textColor: "#a1a1aa", titleColor: "#fafafa", fontFamily: "Sora", wallpaperStyle: "gradient", gradientStart: "#09090b", gradientEnd: "#1c1917", buttonStyle: "rounded", buttonShape: "rounded"),
        ThemePreset(id: "dark-minimal", name: "Aura", bg: "#0c0a09", buttonColor: "#f59e0b", buttonTextColor: "#1c1917", textColor: "#a8a29e", titleColor: "#fafaf9", fontFamily: "DM Sans", wallpaperStyle: "gradient", gradientStart: "#0c0a09", gradientEnd: "#292524", buttonStyle: "rounded", buttonShape: "square"),
        ThemePreset(id: "bloom", name: "Bloom", bg: "#0c0015", buttonColor: "#a855f7", buttonTextColor: "#ffffff", textColor: "#c4b5fd", titleColor: "#f5f3ff", fontFamily: "Outfit", wallpaperStyle: "gradient", gradientStart: "#0c0015", gradientEnd: "#2e1065", buttonStyle: "pill", buttonShape: "pill"),
        ThemePreset(id: "lake", name: "Lake", bg: "#020617", buttonColor: "#06b6d4", buttonTextColor: "#ffffff", textColor: "#67e8f9", titleColor: "#ecfeff", fontFamily: "Space Grotesk", wallpaperStyle: "gradient", gradientStart: "#020617", gradientEnd: "#0c4a6e", buttonStyle: "rounded", buttonShape: "rounded"),
        ThemePreset(id: "rise", name: "Rise", bg: "#0a0118", buttonColor: "#ec4899", buttonTextColor: "#ffffff", textColor: "#f0abfc", titleColor: "#fdf4ff", fontFamily: "Montserrat", wallpaperStyle: "gradient", gradientStart: "#0a0118", gradientEnd: "#4a044e", buttonStyle: "pill", buttonShape: "pill"),
        ThemePreset(id: "slate", name: "Slate", bg: "#0c1524", buttonColor: "#2563eb", buttonTextColor: "#ffffff", textColor: "#93c5fd", titleColor: "#dbeafe", fontFamily: "Roboto", wallpaperStyle: "gradient", gradientStart: "#0c1524", gradientEnd: "#1e3a5f", buttonStyle: "rounded", buttonShape: "square"),
        ThemePreset(id: "obsidian", name: "Obsidian", bg: "#000000", buttonColor: "#ffffff", buttonTextColor: "#000000", textColor: "#a1a1aa", titleColor: "#ffffff", fontFamily: "Inter", wallpaperStyle: "gradient", gradientStart: "#000000", gradientEnd: "#18181b", buttonStyle: "rounded", buttonShape: "rounded"),
        ThemePreset(id: "cherry", name: "Cherry", bg: "#1a0000", buttonColor: "#dc2626", buttonTextColor: "#ffffff", textColor: "#fca5a5", titleColor: "#fef2f2", fontFamily: "Sora", wallpaperStyle: "gradient", gradientStart: "#1a0000", gradientEnd: "#450a0a", buttonStyle: "pill", buttonShape: "pill"),
        ThemePreset(id: "midnight", name: "Midnight", bg: "#020617", buttonColor: "#8b5cf6", buttonTextColor: "#ffffff", textColor: "#94a3b8", titleColor: "#e2e8f0", fontFamily: "Poppins", wallpaperStyle: "gradient", gradientStart: "#020617", gradientEnd: "#0f172a", buttonStyle: "rounded", buttonShape: "pill"),
        ThemePreset(id: "forest", name: "Forest", bg: "#052e16", buttonColor: "#4ade80", buttonTextColor: "#052e16", textColor: "#86efac", titleColor: "#f0fdf4", fontFamily: "Raleway", wallpaperStyle: "gradient", gradientStart: "#052e16", gradientEnd: "#14532d", buttonStyle: "rounded", buttonShape: "rounded"),
    ]

    static func find(_ id: String?) -> ThemePreset? {
        guard let id else { return nil }
        return all.first { $0.id == id }
    }
}

// Font options matching web
struct FontOption: Identifiable, Sendable {
    let id: String
    let label: String

    static let all: [FontOption] = [
        FontOption(id: "DM Sans", label: "DM Sans"),
        FontOption(id: "Sora", label: "Sora"),
        FontOption(id: "Inter", label: "Inter"),
        FontOption(id: "Poppins", label: "Poppins"),
        FontOption(id: "Montserrat", label: "Montserrat"),
        FontOption(id: "Plus Jakarta Sans", label: "Plus Jakarta Sans"),
        FontOption(id: "Space Grotesk", label: "Space Grotesk"),
        FontOption(id: "Outfit", label: "Outfit"),
        FontOption(id: "Nunito", label: "Nunito"),
        FontOption(id: "Raleway", label: "Raleway"),
        FontOption(id: "Roboto", label: "Roboto"),
        FontOption(id: "Playfair Display", label: "Playfair Display"),
        FontOption(id: "Bricolage Grotesque", label: "Bricolage Grotesque"),
    ]

    var isFree: Bool {
        ThemePreset.freeFontValues.contains(id)
    }
}

struct ButtonShapeOption: Identifiable, Sendable {
    let id: String
    let label: String

    static let all: [ButtonShapeOption] = [
        ButtonShapeOption(id: "rounded", label: "Yuvarlak"),
        ButtonShapeOption(id: "pill", label: "Hap"),
        ButtonShapeOption(id: "square", label: "Kare"),
    ]
}

struct ButtonStyleOption: Identifiable, Sendable {
    let id: String
    let label: String

    static let all: [ButtonStyleOption] = [
        ButtonStyleOption(id: "fill", label: "Dolu"),
        ButtonStyleOption(id: "outline", label: "Çerçeve"),
        ButtonStyleOption(id: "shadow", label: "Gölge"),
    ]
}

struct WallpaperStyleOption: Identifiable, Sendable {
    let id: String
    let label: String

    static let all: [WallpaperStyleOption] = [
        WallpaperStyleOption(id: "fill", label: "Düz Renk"),
        WallpaperStyleOption(id: "gradient", label: "Gradyan"),
    ]
}

struct HeaderLayoutOption: Identifiable, Sendable {
    let id: String
    let label: String

    static let all: [HeaderLayoutOption] = [
        HeaderLayoutOption(id: "classic", label: "Klasik"),
        HeaderLayoutOption(id: "hero", label: "Hero"),
    ]
}

struct TitleSizeOption: Identifiable, Sendable {
    let id: String
    let label: String

    static let all: [TitleSizeOption] = [
        TitleSizeOption(id: "small", label: "Küçük"),
        TitleSizeOption(id: "large", label: "Büyük"),
    ]
}

// Social platform definitions
struct SocialPlatform: Identifiable, Sendable {
    let id: String
    let name: String
    let icon: String         // SF Symbol fallback
    let simpleIcon: String   // Simple Icons slug for CDN
    let color: String
    let placeholder: String
    let urlPrefix: String

    /// Simple Icons CDN URL with custom color
    var iconURL: URL? {
        let hex = color.replacingOccurrences(of: "#", with: "")
        // Use white for very dark colors (dark theme visibility)
        let displayHex = (hex == "000000" || hex == "181717") ? "ffffff" : hex
        return URL(string: "https://cdn.simpleicons.org/\(simpleIcon)/\(displayHex)")
    }

    static let all: [SocialPlatform] = [
        SocialPlatform(id: "instagram", name: "Instagram", icon: "camera", simpleIcon: "instagram", color: "#E4405F", placeholder: "kullaniciadi", urlPrefix: "https://instagram.com/"),
        SocialPlatform(id: "tiktok", name: "TikTok", icon: "music.note", simpleIcon: "tiktok", color: "#000000", placeholder: "@kullaniciadi", urlPrefix: "https://tiktok.com/@"),
        SocialPlatform(id: "x", name: "X (Twitter)", icon: "at", simpleIcon: "x", color: "#1DA1F2", placeholder: "kullaniciadi", urlPrefix: "https://x.com/"),
        SocialPlatform(id: "youtube", name: "YouTube", icon: "play.rectangle", simpleIcon: "youtube", color: "#FF0000", placeholder: "@kanal", urlPrefix: "https://youtube.com/@"),
        SocialPlatform(id: "spotify", name: "Spotify", icon: "music.note.list", simpleIcon: "spotify", color: "#1DB954", placeholder: "artist/playlist ID", urlPrefix: "https://open.spotify.com/"),
        SocialPlatform(id: "linkedin", name: "LinkedIn", icon: "briefcase", simpleIcon: "linkedin", color: "#0A66C2", placeholder: "kullaniciadi", urlPrefix: "https://linkedin.com/in/"),
        SocialPlatform(id: "github", name: "GitHub", icon: "chevron.left.forwardslash.chevron.right", simpleIcon: "github", color: "#181717", placeholder: "kullaniciadi", urlPrefix: "https://github.com/"),
        SocialPlatform(id: "discord", name: "Discord", icon: "bubble.left.and.bubble.right", simpleIcon: "discord", color: "#5865F2", placeholder: "sunucu daveti", urlPrefix: "https://discord.gg/"),
        SocialPlatform(id: "twitch", name: "Twitch", icon: "tv", simpleIcon: "twitch", color: "#9146FF", placeholder: "kullaniciadi", urlPrefix: "https://twitch.tv/"),
        SocialPlatform(id: "pinterest", name: "Pinterest", icon: "pin", simpleIcon: "pinterest", color: "#E60023", placeholder: "kullaniciadi", urlPrefix: "https://pinterest.com/"),
        SocialPlatform(id: "snapchat", name: "Snapchat", icon: "camera.viewfinder", simpleIcon: "snapchat", color: "#FFFC00", placeholder: "kullaniciadi", urlPrefix: "https://snapchat.com/add/"),
        SocialPlatform(id: "telegram", name: "Telegram", icon: "paperplane", simpleIcon: "telegram", color: "#26A5E4", placeholder: "kullaniciadi", urlPrefix: "https://t.me/"),
        SocialPlatform(id: "whatsapp", name: "WhatsApp", icon: "phone", simpleIcon: "whatsapp", color: "#25D366", placeholder: "telefon numarası", urlPrefix: "https://wa.me/"),
        SocialPlatform(id: "facebook", name: "Facebook", icon: "person.2", simpleIcon: "facebook", color: "#1877F2", placeholder: "kullaniciadi", urlPrefix: "https://facebook.com/"),
        SocialPlatform(id: "threads", name: "Threads", icon: "at", simpleIcon: "threads", color: "#000000", placeholder: "@kullaniciadi", urlPrefix: "https://threads.net/@"),
        SocialPlatform(id: "behance", name: "Behance", icon: "paintbrush", simpleIcon: "behance", color: "#1769FF", placeholder: "kullaniciadi", urlPrefix: "https://behance.net/"),
        SocialPlatform(id: "dribbble", name: "Dribbble", icon: "circle.fill", simpleIcon: "dribbble", color: "#EA4C89", placeholder: "kullaniciadi", urlPrefix: "https://dribbble.com/"),
        SocialPlatform(id: "medium", name: "Medium", icon: "text.book.closed", simpleIcon: "medium", color: "#000000", placeholder: "@kullaniciadi", urlPrefix: "https://medium.com/@"),
        SocialPlatform(id: "email", name: "E-posta", icon: "envelope", simpleIcon: "", color: "#EA4335", placeholder: "email@ornek.com", urlPrefix: "mailto:"),
        SocialPlatform(id: "website", name: "Web Sitesi", icon: "globe", simpleIcon: "", color: "#4A90D9", placeholder: "https://ornek.com", urlPrefix: ""),
    ]

    static func find(_ id: String) -> SocialPlatform? {
        // Support legacy "twitter" id mapping to "x"
        let normalizedId = (id == "twitter") ? "x" : id
        return all.first { $0.id == normalizedId }
    }
}
