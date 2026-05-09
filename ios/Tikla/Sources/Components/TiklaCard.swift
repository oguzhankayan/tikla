import SwiftUI

struct TiklaCard<Content: View>: View {
    var padding: CGFloat = Spacing.lg
    var style: Style = .standard
    @ViewBuilder let content: () -> Content

    enum Style {
        case standard
        case elevated
        case subtle
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            content()
        }
        .padding(padding)
        .background { cardBackground }
        .overlay {
            RoundedRectangle(cornerRadius: cornerRadius)
                .stroke(borderColor, lineWidth: borderWidth)
        }
        .clipShape(RoundedRectangle(cornerRadius: cornerRadius))
        .accessibilityElement(children: .contain)
    }

    @ViewBuilder
    private var cardBackground: some View {
        if #available(iOS 26, *) {
            Color.clear.glassEffect(.regular.tint(glassTint), in: RoundedRectangle(cornerRadius: cornerRadius))
        } else {
            fallbackColor
        }
    }

    @available(iOS 26, *)
    private var glassTint: Color {
        switch style {
        case .standard: Color.bgSecondary.opacity(0.3)
        case .elevated: Color.bgSecondary.opacity(0.5)
        case .subtle: Color.bgSecondary.opacity(0.15)
        }
    }

    private var fallbackColor: Color {
        switch style {
        case .standard: Color.bgSecondary.opacity(0.8)
        case .elevated: Color.bgSecondary
        case .subtle: Color.bgSecondary.opacity(0.4)
        }
    }

    private var borderColor: Color {
        switch style {
        case .standard: Color.borderDefault
        case .elevated: Color.brand.opacity(0.30)
        case .subtle: Color.borderDefault
        }
    }

    private var borderWidth: CGFloat {
        switch style {
        case .elevated: 1.5
        default: 1
        }
    }

    private var cornerRadius: CGFloat {
        switch style {
        case .elevated: Radius.xl
        default: Radius.lg
        }
    }
}
