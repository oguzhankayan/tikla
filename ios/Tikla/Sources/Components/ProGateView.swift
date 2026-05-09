import SwiftUI

/// Reusable upgrade prompt shown when a free user hits a Pro/Business feature.
/// Presents feature description + PaywallView sheet.
struct ProGateView: View {
    let icon: String
    let title: String
    var message: String?
    var requiredPlan: String = "Pro"

    @State private var showPaywall = false

    var body: some View {
        VStack(spacing: Spacing.xl) {
            Spacer()

            // Icon (decorative — title text below conveys the feature)
            Image(systemName: icon)
                .font(.system(size: 48))
                .foregroundStyle(.white)
                .frame(width: 80, height: 80)
                .background(
                    LinearGradient(colors: [.brand, .brand700], startPoint: .topLeading, endPoint: .bottomTrailing)
                )
                .clipShape(Circle())
                .shadow(color: .brand.opacity(0.3), radius: 16, y: 6)
                .accessibilityHidden(true)

            // Text
            VStack(spacing: Spacing.sm) {
                Text(title)
                    .font(.titleLarge)
                    .foregroundStyle(Color.textPrimary)

                if let message {
                    Text(message)
                        .font(.bodyMedium)
                        .foregroundStyle(Color.textTertiary)
                        .multilineTextAlignment(.center)
                }
            }

            // Feature pills
            HStack(spacing: Spacing.sm) {
                featurePill("Sınırsız tema")
                featurePill("Zamanlama")
                featurePill("Analitik")
            }

            Spacer()

            // CTA
            VStack(spacing: Spacing.md) {
                TiklaButton(title: "\(requiredPlan)'ya Geç", icon: "crown") {
                    showPaywall = true
                }

                Text("7 gün ücretsiz dene")
                    .font(.bodySmall)
                    .foregroundStyle(Color.textTertiary)
            }
            .padding(.bottom, Spacing.xxl)
        }
        .padding(Spacing.xl)
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .background(Color.bgPrimary)
        .sheet(isPresented: $showPaywall) {
            PaywallView()
        }
    }

    private func featurePill(_ text: String) -> some View {
        Text(text)
            .font(.caption)
            .foregroundStyle(Color.brand)
            .padding(.horizontal, Spacing.md)
            .padding(.vertical, Spacing.sm)
            .background(Color.brand.opacity(0.1))
            .clipShape(Capsule())
    }
}

/// Inline upgrade banner — smaller, for embedding inside existing views.
struct ProUpgradeBanner: View {
    var message: String = "Bu özellik için planını yükselt"
    @State private var showPaywall = false

    var body: some View {
        Button {
            showPaywall = true
        } label: {
            HStack(spacing: Spacing.md) {
                Image(systemName: "crown.fill")
                    .font(.iconMedium)
                    .foregroundStyle(Color.warning)

                Text(message)
                    .font(.bodySmall)
                    .foregroundStyle(Color.textSecondary)

                Spacer()

                Text("Yükselt")
                    .font(.bodySmall.weight(.semibold))
                    .foregroundStyle(Color.brand)
            }
            .padding(Spacing.md)
            .liquidGlass(fallback: Color.brand.opacity(0.05), in: RoundedRectangle(cornerRadius: Radius.md))
            .clipShape(RoundedRectangle(cornerRadius: Radius.md))
            .overlay {
                RoundedRectangle(cornerRadius: Radius.md)
                    .stroke(Color.brand.opacity(0.15), lineWidth: 1)
            }
        }
        .buttonStyle(.plain)
        .sheet(isPresented: $showPaywall) {
            PaywallView()
        }
        .accessibilityLabel(message)
        .accessibilityHint("Planını yükseltme ekranını açar")
    }
}
