import SwiftUI
import UserNotifications

/// Post-onboarding step: Request push notification permission with a styled pre-permission screen.
struct PushPermissionView: View {
    let onContinue: () -> Void

    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var appeared = false
    @State private var isRequesting = false

    // MARK: - Background Gradient

    private var backgroundGradient: some View {
        let primary = Color(hex: "f59e0b")
        let secondary = Color(hex: "fb923c")
        return ZStack {
            Color.bgPrimary
            RadialGradient(colors: [primary.opacity(0.22), .clear], center: .top, startRadius: 0, endRadius: 520)
            RadialGradient(colors: [primary.opacity(0.18), .clear], center: .topLeading, startRadius: 0, endRadius: 300)
            RadialGradient(colors: [secondary.opacity(0.14), .clear], center: .bottomTrailing, startRadius: 0, endRadius: 360)
            RadialGradient(colors: [.clear, Color.bgPrimary.opacity(0.40)], center: .center, startRadius: 140, endRadius: 420)
        }
        .ignoresSafeArea()
    }

    var body: some View {
        ZStack {
            backgroundGradient
        VStack(spacing: 0) {
            // Skip
            HStack {
                Spacer()
                Button("Atla") {
                    Haptics.tap()
                    onContinue()
                }
                .font(.bodyMedium)
                .foregroundStyle(Color.textTertiary)
                .padding(.horizontal, Spacing.lg)
                .padding(.top, Spacing.sm)
            }
            .onboardEntry(appeared: appeared, index: 0, reduceMotion: reduceMotion)

            Spacer()

            // Mock notifications
            VStack(spacing: Spacing.md) {
                notificationBubble(
                    icon: "chart.line.uptrend.xyaxis",
                    title: "Haftalık rapor hazır",
                    body: "Bu hafta 128 tıklama aldın! Detayları gör.",
                    index: 1
                )

                notificationBubble(
                    icon: "flame.fill",
                    title: "Linkin popüler!",
                    body: "Yeni eklediğin link 50 tıklama aldı.",
                    index: 2
                )

                notificationBubble(
                    icon: "sparkles",
                    title: "Yeni özellik",
                    body: "Instagram postlarını tıklanabilir yap.",
                    index: 3
                )
            }
            .padding(.horizontal, Spacing.xl)

            Spacer()

            // Title & subtitle
            VStack(spacing: Spacing.sm) {
                Text("Güncellemelerden haberdar ol")
                    .font(.titleMedium)
                    .foregroundStyle(Color.textPrimary)
                    .multilineTextAlignment(.center)

                Text("Tıklama raporları, yeni özellikler ve ipuçları için bildirimleri aç.")
                    .font(.bodyMedium)
                    .foregroundStyle(Color.textSecondary)
                    .multilineTextAlignment(.center)
            }
            .padding(.horizontal, Spacing.xl)
            .onboardEntry(appeared: appeared, index: 4, reduceMotion: reduceMotion)

            Spacer()

            // CTAs
            VStack(spacing: Spacing.sm) {
                TiklaButton(
                    title: "Bildirimleri Aç",
                    icon: "bell.badge",
                    isLoading: isRequesting
                ) {
                    Task { await requestPermission() }
                }
                .disabled(isRequesting)

                Button("Şimdi Değil") {
                    Haptics.tap()
                    onContinue()
                }
                .font(.bodyMedium)
                .foregroundStyle(Color.textTertiary)
                .padding(.vertical, Spacing.sm)
            }
            .padding(.horizontal, Spacing.lg)
            .padding(.bottom, Spacing.xl)
            .onboardEntry(appeared: appeared, index: 5, reduceMotion: reduceMotion)
        }
        }
        .onAppear {
            withAnimation(.spring(duration: 0.5, bounce: 0.05)) {
                appeared = true
            }
        }
    }

    // MARK: - Notification Bubble

    private func notificationBubble(icon: String, title: String, body: String, index: Int) -> some View {
        HStack(spacing: Spacing.md) {
            // App icon
            Image(systemName: "sparkle")
                .font(.bodyMedium.weight(.bold))
                .foregroundStyle(.white)
                .frame(width: 36, height: 36)
                .background(Color.brand)
                .clipShape(RoundedRectangle(cornerRadius: 8))

            VStack(alignment: .leading, spacing: 2) {
                HStack {
                    Text("tikla.to")
                        .font(.caption.weight(.semibold))
                        .foregroundStyle(Color.textPrimary)
                    Spacer()
                    Text("şimdi")
                        .font(.caption)
                        .foregroundStyle(Color.textTertiary)
                }

                Text(title)
                    .font(.bodySmall.weight(.semibold))
                    .foregroundStyle(Color.textPrimary)

                Text(body)
                    .font(.bodySmall)
                    .foregroundStyle(Color.textSecondary)
                    .lineLimit(2)
            }
        }
        .padding(Spacing.md)
        .background(Color.bgSecondary)
        .clipShape(RoundedRectangle(cornerRadius: Radius.lg))
        .overlay {
            RoundedRectangle(cornerRadius: Radius.lg)
                .stroke(Color.borderDefault, lineWidth: 0.5)
        }
        .onboardEntry(appeared: appeared, index: index, reduceMotion: reduceMotion)
    }

    // MARK: - Permission

    private func requestPermission() async {
        isRequesting = true
        defer { isRequesting = false }

        do {
            let granted = try await UNUserNotificationCenter.current()
                .requestAuthorization(options: [.alert, .badge, .sound])

            if granted {
                await MainActor.run {
                    UIApplication.shared.registerForRemoteNotifications()
                }
                Haptics.success()
            }
        } catch {
            #if DEBUG
            print("[PushPermission] Authorization error: \(error)")
            #endif
        }

        onContinue()
    }
}

// MARK: - Stagger Entry Modifier

private struct OnboardEntryModifier: ViewModifier {
    let appeared: Bool
    let index: Int
    let reduceMotion: Bool
    let fromY: CGFloat

    private var delay: Double { Double(index) * 0.08 }

    func body(content: Content) -> some View {
        content
            .opacity(reduceMotion ? 1 : (appeared ? 1 : 0))
            .offset(y: reduceMotion ? 0 : (appeared ? 0 : fromY))
            .animation(
                reduceMotion ? nil : .spring(duration: 0.5, bounce: 0.05).delay(delay),
                value: appeared
            )
    }
}

private extension View {
    func onboardEntry(appeared: Bool, index: Int, reduceMotion: Bool, fromY: CGFloat = 10) -> some View {
        modifier(OnboardEntryModifier(appeared: appeared, index: index, reduceMotion: reduceMotion, fromY: fromY))
    }
}
