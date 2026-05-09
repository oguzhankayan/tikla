import SwiftUI

struct EmptyStateView: View {
    let icon: String
    let title: String
    var message: String?
    var actionTitle: String?
    var action: (() -> Void)?

    var body: some View {
        VStack(spacing: Spacing.md) {
            Image(systemName: icon)
                .font(.iconHeroLarge)
                .foregroundStyle(Color.textTertiary)
                .accessibilityHidden(true)

            Text(title)
                .font(.titleSmall)
                .foregroundStyle(Color.textPrimary)

            if let message {
                Text(message)
                    .font(.bodyMedium)
                    .foregroundStyle(Color.textTertiary)
                    .multilineTextAlignment(.center)
            }

            if let actionTitle, let action {
                TiklaButton(title: actionTitle, size: .sm, action: action)
                    .fixedSize()
            }
        }
        .padding(Spacing.xxl)
        .frame(maxWidth: .infinity)
    }
}
