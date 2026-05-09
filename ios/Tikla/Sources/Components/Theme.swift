import SwiftUI

// MARK: - Colors

extension Color {
    /// Brand violet — matches web brand-500/600
    static let brand = Color(hex: "7c5cff")
    static let brand400 = Color(hex: "8a6fff")
    static let brand700 = Color(hex: "5a35e6")

    /// Secondary accent — electric coral for energy, milestones, upgrades
    static let accent = Color(hex: "FF6B6B")
    static let accent400 = Color(hex: "FF8A8A")

    /// Backgrounds — violet-tinted zinc for brand cohesion
    static let bgPrimary = Color(hex: "0a090e")   // zinc-950 + violet tint
    static let bgSecondary = Color(hex: "19181f")  // zinc-900 + violet tint
    static let bgTertiary = Color(hex: "28272e")   // zinc-800 + violet tint

    /// Text
    static let textPrimary = Color(hex: "f4f4f5")  // zinc-100, softer than pure white
    static let textSecondary = Color(hex: "a1a1aa") // zinc-400
    static let textTertiary = Color(hex: "919199")  // ~zinc-450, 4.76:1 on bgTertiary, 6.36:1 on bgPrimary

    /// Borders — brand-tinted instead of pure white
    static let borderDefault = Color(hex: "7c5cff").opacity(0.08)
    static let borderHover = Color(hex: "7c5cff").opacity(0.15)

    /// Semantic
    static let success = Color(hex: "10b981")  // emerald-500
    static let warning = Color(hex: "f59e0b")  // amber-500
    static let error = Color(hex: "ef4444")    // rose-500

    init(hex: String) {
        let cleaned = hex.trimmingCharacters(in: CharacterSet(charactersIn: "#"))
        let scanner = Scanner(string: cleaned)
        var rgbValue: UInt64 = 0

        guard cleaned.count >= 3, cleaned.count <= 8,
              scanner.scanHexInt64(&rgbValue) else {
            self.init(red: 0, green: 0, blue: 0)
            return
        }

        if cleaned.count == 3 {
            let r = (rgbValue & 0xF00) >> 8
            let g = (rgbValue & 0x0F0) >> 4
            let b = rgbValue & 0x00F
            rgbValue = (r << 20) | (r << 16) | (g << 12) | (g << 8) | (b << 4) | b
        }

        let r = Double((rgbValue & 0xFF0000) >> 16) / 255.0
        let g = Double((rgbValue & 0x00FF00) >> 8) / 255.0
        let b = Double(rgbValue & 0x0000FF) / 255.0
        self.init(red: r, green: g, blue: b)
    }
}

// MARK: - Typography (Dynamic Type aware)
//
// All text tokens now map to iOS text styles so they scale with the
// user's Dynamic Type setting.  Icon tokens remain fixed — icons should
// not grow with Dynamic Type.

extension Font {
    // Titles — bold weight contrast for "Cesur" brand
    static let titleLarge  = Font.system(.title2, weight: .bold)           // ~24pt base
    static let titleMedium = Font.system(.headline, weight: .bold)          // ~18pt base, bold for stronger hierarchy
    static let titleSmall  = Font.system(.subheadline, weight: .bold)       // ~15pt base, bold for clear contrast with body

    // Body
    static let bodyLarge  = Font.system(.body)                              // ~16pt base
    static let bodyMedium = Font.system(.subheadline)                       // ~14pt base
    static let bodySmall  = Font.system(.footnote)                          // ~12pt base
    static let caption    = Font.system(.caption2, weight: .medium)         // ~11pt base

    // Mono
    static let mono      = Font.system(.footnote, design: .monospaced)      // ~13pt base
    static let monoSmall = Font.system(.caption, design: .monospaced).weight(.medium) // ~12pt base

    // Section headers
    static let sectionHeader = Font.system(.caption2, weight: .semibold)    // ~11pt base

    // Stat values (rounded design)
    static let statValue      = Font.system(.title2, design: .rounded).weight(.bold)  // ~24pt base
    static let statValueLarge = Font.system(.largeTitle, design: .rounded).weight(.bold) // ~36pt base

    // Icons — fixed size, should NOT scale with Dynamic Type
    static let iconSmall  = Font.system(size: 12)
    static let iconMedium = Font.system(size: 14)
    static let iconLarge  = Font.system(size: 16)
    static let iconXL     = Font.system(size: 20)
    static let iconHero      = Font.system(size: 32)
    static let iconHeroLarge = Font.system(size: 40)
}

// MARK: - Spacing & Radius

enum Spacing {
    static let xs: CGFloat = 4
    static let sm: CGFloat = 8
    static let md: CGFloat = 12
    static let lg: CGFloat = 16
    static let xl: CGFloat = 24
    static let xxl: CGFloat = 32
    static let xxxl: CGFloat = 48  // section separation for breathing room
}

enum Radius {
    static let sm: CGFloat = 8
    static let md: CGFloat = 12
    static let lg: CGFloat = 16
    static let xl: CGFloat = 20
    static let full: CGFloat = 999
}

// MARK: - Minimum Touch Target

enum TouchTarget {
    static let minimum: CGFloat = 44
}

// MARK: - Dark Form/List Style

extension View {
    func tiklaDarkList() -> some View {
        self
            .scrollContentBackground(.hidden)
            .background(Color.bgPrimary)
    }

    /// Ensure minimum 44pt touch target
    func minTouchTarget() -> some View {
        self.frame(minWidth: TouchTarget.minimum, minHeight: TouchTarget.minimum)
    }
}

// MARK: - Liquid Glass (iOS 26+)

extension View {
    /// Applies `.glassEffect()` on iOS 26+, falls back to the given color on earlier versions.
    @ViewBuilder
    func liquidGlass(fallback: Color = Color.bgSecondary, in shape: some InsettableShape = RoundedRectangle(cornerRadius: Radius.lg)) -> some View {
        if #available(iOS 26, *) {
            self
                .background(.clear)
                .glassEffect(.regular.tint(Color.bgSecondary.opacity(0.3)), in: shape)
        } else {
            self.background(fallback, in: shape)
        }
    }

    /// Clear variant — no tint, pure transparency. Best over photos/videos.
    @ViewBuilder
    func liquidGlassClear(fallback: Color = Color.bgSecondary.opacity(0.8), in shape: some InsettableShape = RoundedRectangle(cornerRadius: Radius.lg)) -> some View {
        if #available(iOS 26, *) {
            self
                .background(.clear)
                .glassEffect(.regular, in: shape)
        } else {
            self.background(fallback, in: shape)
        }
    }
}

// MARK: - Ambient Background

struct AmbientGlowModifier: ViewModifier {
    let glowPulse: Bool

    func body(content: Content) -> some View {
        content.background {
            ZStack {
                Color.bgPrimary.ignoresSafeArea()
                // Primary brand glow — visible, not whisper-level
                RadialGradient(
                    colors: [Color.brand.opacity(glowPulse ? 0.25 : 0.12), .clear],
                    center: .init(x: 0.2, y: -0.1),
                    startRadius: 20,
                    endRadius: 400
                )
                // Coral warmth — secondary energy
                RadialGradient(
                    colors: [Color.accent.opacity(glowPulse ? 0.10 : 0.05), .clear],
                    center: .init(x: 0.85, y: 0.3),
                    startRadius: 10,
                    endRadius: 250
                )
            }
            .ignoresSafeArea()
        }
    }
}

extension View {
    func ambientGlow(pulse: Bool) -> some View {
        modifier(AmbientGlowModifier(glowPulse: pulse))
    }
}

// MARK: - Cached Formatters

enum Formatters {
    @MainActor
    private static var priceFormatters: [String: NumberFormatter] = [:]

    @MainActor
    static func formatPrice(_ amount: Double, currency: String) -> String {
        let formatter: NumberFormatter
        if let cached = priceFormatters[currency] {
            formatter = cached
        } else {
            let new = NumberFormatter()
            new.numberStyle = .currency
            new.currencyCode = currency
            priceFormatters[currency] = new
            formatter = new
        }
        return formatter.string(from: NSNumber(value: amount)) ?? "\(amount)"
    }
}
