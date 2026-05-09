import SwiftUI

struct TiklaButton: View {
    let title: String
    var icon: String?
    var variant: Variant = .primary
    var size: Size = .md
    var isFullWidth: Bool = true
    var isLoading: Bool = false
    var isDisabled: Bool = false
    let action: () -> Void

    enum Variant {
        case primary, secondary, ghost, destructive
    }

    enum Size {
        case sm, md, lg
    }

    var body: some View {
        Button(action: action) {
            HStack(spacing: Spacing.xs) {
                if isLoading {
                    ProgressView()
                        .tint(foregroundColor)
                        .scaleEffect(0.8)
                } else if let icon {
                    Image(systemName: icon)
                        .font(iconFont)
                }
                Text(title)
                    .font(textFont)
            }
            .frame(maxWidth: isFullWidth ? .infinity : nil)
            .padding(.horizontal, horizontalPadding)
            .padding(.vertical, verticalPadding)
            .foregroundStyle(foregroundColor)
            .background(backgroundColor)
            .overlay {
                if variant == .secondary {
                    RoundedRectangle(cornerRadius: cornerRadius)
                        .stroke(Color.borderDefault, lineWidth: 1)
                }
            }
            .clipShape(RoundedRectangle(cornerRadius: cornerRadius))
            .frame(minHeight: TouchTarget.minimum)
            .contentShape(Rectangle())
        }
        .buttonStyle(TiklaButtonPressStyle())
        .disabled(isDisabled || isLoading)
        .opacity(isDisabled ? 0.5 : 1)
        .accessibilityLabel(title)
        .accessibilityAddTraits(.isButton)
    }

    // MARK: - Style Calculations

    private var backgroundColor: Color {
        switch variant {
        case .primary: .brand
        case .secondary: .white.opacity(0.06)
        case .ghost: .clear
        case .destructive: .error
        }
    }

    private var foregroundColor: Color {
        switch variant {
        case .primary, .destructive: .white
        case .secondary: .brand
        case .ghost: .textSecondary
        }
    }

    private var cornerRadius: CGFloat {
        switch size {
        case .sm: Radius.sm
        case .md: Radius.md
        case .lg: Radius.md
        }
    }

    private var horizontalPadding: CGFloat {
        switch size {
        case .sm: 12
        case .md: 20
        case .lg: 32
        }
    }

    private var verticalPadding: CGFloat {
        switch size {
        case .sm: 14  // 14+13+14 = 41pt + contentShape ensures 44pt
        case .md: 14  // 14+14+14 = 42pt + contentShape ensures 44pt
        case .lg: 14  // 14+16+14 = 44pt
        }
    }

    private var textFont: Font {
        let weight: Font.Weight = (variant == .primary || variant == .destructive) ? .semibold : .medium
        switch size {
        case .sm: return .system(.footnote, weight: weight)       // ~13pt, scales with Dynamic Type
        case .md: return .system(.subheadline, weight: weight)    // ~14pt, scales with Dynamic Type
        case .lg: return .system(.body, weight: weight)           // ~16pt, scales with Dynamic Type
        }
    }

    private var iconFont: Font {
        // Icons use fixed sizes — should NOT scale with Dynamic Type
        switch size {
        case .sm: return .iconSmall
        case .md: return .iconMedium
        case .lg: return .iconLarge
        }
    }
}

// MARK: - Press Style

struct TiklaButtonPressStyle: ButtonStyle {
    func makeBody(configuration: ButtonStyleConfiguration) -> some View {
        configuration.label
            .scaleEffect(configuration.isPressed ? 0.97 : 1)
            .opacity(configuration.isPressed ? 0.85 : 1)
            .animation(.easeOut(duration: 0.15), value: configuration.isPressed)
    }
}
