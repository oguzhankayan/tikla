import SwiftUI

/// Reusable shimmer/skeleton loading placeholder.
/// Usage: `ShimmerView().frame(height: 16)` for a text line,
/// or use the `SkeletonCard` for full card placeholders.
struct ShimmerView: View {
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var phase: CGFloat = -1

    var body: some View {
        RoundedRectangle(cornerRadius: Radius.sm)
            .fill(Color.bgTertiary)
            .overlay {
                if !reduceMotion {
                    RoundedRectangle(cornerRadius: Radius.sm)
                        .fill(
                            LinearGradient(
                                colors: [.clear, Color.white.opacity(0.05), .clear],
                                startPoint: .leading,
                                endPoint: .trailing
                            )
                        )
                        .offset(x: phase * 200)
                }
            }
            .clipShape(RoundedRectangle(cornerRadius: Radius.sm))
            .onAppear {
                guard !reduceMotion else { return }
                withAnimation(.easeInOut(duration: 1.2).repeatForever(autoreverses: false)) {
                    phase = 1
                }
            }
            .onDisappear {
                withAnimation(nil) { phase = -1 }
            }
    }
}

/// Skeleton placeholder for a page card (used in HomeView).
struct SkeletonPageCard: View {
    var body: some View {
        TiklaCard {
            HStack(spacing: Spacing.lg) {
                // Avatar placeholder
                ShimmerView()
                    .frame(width: 56, height: 56)
                    .clipShape(Circle())

                VStack(alignment: .leading, spacing: Spacing.sm) {
                    ShimmerView().frame(minWidth: 80, idealWidth: 140, maxWidth: 140, minHeight: 16, maxHeight: 16)
                    ShimmerView().frame(minWidth: 60, idealWidth: 100, maxWidth: 100, minHeight: 12, maxHeight: 12)
                    ShimmerView().frame(minWidth: 50, idealWidth: 80, maxWidth: 80, minHeight: 12, maxHeight: 12)
                }

                Spacer()
            }
        }
    }
}

/// Skeleton placeholder for analytics summary.
struct SkeletonAnalytics: View {
    var body: some View {
        VStack(spacing: Spacing.lg) {
            // Summary cards
            HStack(spacing: Spacing.lg) {
                skeletonStat
                skeletonStat
            }

            // Chart placeholder
            ShimmerView()
                .frame(minHeight: 180, maxHeight: 300)
        }
        .padding(.horizontal)
    }

    private var skeletonStat: some View {
        TiklaCard {
            VStack(spacing: Spacing.sm) {
                ShimmerView().frame(width: 60, height: 12)
                ShimmerView().frame(width: 80, height: 28)
            }
            .frame(maxWidth: .infinity)
        }
    }
}

/// Skeleton placeholder for link list items.
struct SkeletonLinkList: View {
    var body: some View {
        VStack(spacing: Spacing.sm) {
            ForEach(0..<4, id: \.self) { _ in
                HStack(spacing: Spacing.md) {
                    ShimmerView()
                        .frame(width: 36, height: 36)
                        .clipShape(RoundedRectangle(cornerRadius: Radius.sm))

                    VStack(alignment: .leading, spacing: Spacing.xs) {
                        ShimmerView().frame(minWidth: 80, idealWidth: 160, maxWidth: 160, minHeight: 14, maxHeight: 14)
                        ShimmerView().frame(minWidth: 60, idealWidth: 120, maxWidth: 120, minHeight: 11, maxHeight: 11)
                    }

                    Spacer()
                }
                .padding(Spacing.md)
            }
        }
    }
}
