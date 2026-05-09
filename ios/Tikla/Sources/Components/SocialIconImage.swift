import SwiftUI

/// Displays a social platform icon using Simple Icons assets from the asset catalog.
/// Falls back to SF Symbol if asset is not found.
struct SocialIconImage: View {
    let platform: SocialPlatform
    var size: CGFloat = 20

    private static var iconExistsCache: [String: Bool] = [:]

    private var hasAsset: Bool {
        let name = "social-\(platform.simpleIcon)"
        if let cached = Self.iconExistsCache[name] { return cached }
        let exists = !platform.simpleIcon.isEmpty && UIImage(named: name) != nil
        Self.iconExistsCache[name] = exists
        return exists
    }

    var body: some View {
        let assetName = "social-\(platform.simpleIcon)"
        let iconSize = size * 0.6

        Group {
            if hasAsset {
                Image(assetName)
                    .renderingMode(.template)
                    .resizable()
                    .aspectRatio(contentMode: .fit)
                    .frame(width: iconSize, height: iconSize)
                    .foregroundStyle(displayColor)
            } else {
                Image(systemName: platform.icon)
                    .font(.system(size: iconSize, weight: .semibold))
                    .foregroundStyle(displayColor)
            }
        }
        .accessibilityLabel(platform.name)
    }

    private var displayColor: Color {
        let hex = platform.color.replacingOccurrences(of: "#", with: "").lowercased()
        switch hex {
        case "000000", "181717": return .white
        case "fffc00": return Color(hex: "FFFC00")
        default: return Color(hex: platform.color)
        }
    }
}
