import SwiftUI

/// iOS 26+ glass sheet background, falls back to solid color
private struct GlassSheetBackground: ViewModifier {
    func body(content: Content) -> some View {
        if #available(iOS 26, *) {
            content.presentationBackground(.ultraThinMaterial)
        } else {
            content.presentationBackground(Color.bgSecondary)
        }
    }
}

struct TiklaSheet<Content: View>: View {
    let title: String
    var subtitle: String?
    @ViewBuilder let content: () -> Content

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            // Header
            VStack(alignment: .leading, spacing: Spacing.xs) {
                Text(title)
                    .font(.titleSmall)
                    .foregroundStyle(Color.textPrimary)

                if let subtitle {
                    Text(subtitle)
                        .font(.bodySmall)
                        .foregroundStyle(Color.textTertiary)
                }
            }
            .padding(.horizontal, Spacing.xl)
            .padding(.vertical, Spacing.lg)

            Divider()
                .overlay(Color.bgTertiary)

            // Content
            VStack(alignment: .leading, spacing: Spacing.lg) {
                content()
            }
            .padding(Spacing.xl)
        }
        .background {
            if #unavailable(iOS 26) {
                Color.bgSecondary
            }
        }
        .presentationDetents([.medium, .large])
        .presentationDragIndicator(.visible)
        .modifier(GlassSheetBackground())
    }
}
