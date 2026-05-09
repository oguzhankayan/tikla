import SwiftUI
import NukeUI

/// Post-onboarding step: Choose a theme for your page with a live preview.
struct OnboardingThemeStepView: View {
    let page: Page?
    let isLoadingPages: Bool
    let onContinue: () -> Void

    @Environment(AuthManager.self) private var authManager
    @Environment(AppState.self) private var appState
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    @State private var selectedTheme: ThemePreset?
    @State private var appeared = false
    @State private var isSaving = false
    @State private var lockedMessage: String?

    private let columns = [
        GridItem(.flexible(), spacing: Spacing.sm),
        GridItem(.flexible(), spacing: Spacing.sm)
    ]

    // MARK: - Background Gradient

    private var backgroundGradient: some View {
        let primary = Color(hex: "8B5CF6")
        let secondary = Color(hex: "d946ef")
        return ZStack {
            Color.bgPrimary
            RadialGradient(colors: [primary.opacity(0.22), .clear], center: .top, startRadius: 0, endRadius: 520)
            RadialGradient(colors: [primary.opacity(0.20), .clear], center: .topLeading, startRadius: 0, endRadius: 300)
            RadialGradient(colors: [secondary.opacity(0.16), .clear], center: .bottomTrailing, startRadius: 0, endRadius: 360)
            RadialGradient(colors: [.clear, Color.bgPrimary.opacity(0.45)], center: .center, startRadius: 140, endRadius: 420)
        }
        .ignoresSafeArea()
    }

    var body: some View {
        ZStack {
            backgroundGradient
        VStack(spacing: 0) {
            // Skip button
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

            ScrollView {
                VStack(spacing: Spacing.xl) {
                    // Live preview
                    livePreview
                        .onboardEntry(appeared: appeared, index: 1, reduceMotion: reduceMotion)

                    // Section: Choose appearance
                    VStack(alignment: .leading, spacing: Spacing.md) {
                        Text("Görünümünü Seç")
                            .font(.titleMedium)
                            .foregroundStyle(Color.textPrimary)
                            .onboardEntry(appeared: appeared, index: 2, reduceMotion: reduceMotion)

                        // Theme grid
                        LazyVGrid(columns: columns, spacing: Spacing.sm) {
                            ForEach(ThemePreset.all) { theme in
                                themeCard(theme)
                            }
                        }
                        .onboardEntry(appeared: appeared, index: 3, reduceMotion: reduceMotion)

                        // Locked theme hint
                        if let lockedMessage {
                            Text(lockedMessage)
                                .font(.bodySmall)
                                .foregroundStyle(Color.warning)
                                .frame(maxWidth: .infinity, alignment: .center)
                                .transition(.opacity)
                        }
                    }
                    .padding(.horizontal, Spacing.lg)
                }
                .padding(.bottom, 100) // Space for sticky button
            }

            // Sticky CTA
            VStack(spacing: Spacing.sm) {
                TiklaButton(
                    title: isSaving ? "Uygulanıyor..." : "Hadi Devam!",
                    icon: "arrow.right",
                    isLoading: isSaving
                ) {
                    Task { await applyAndContinue() }
                }
                .disabled(isSaving)
                .padding(.horizontal, Spacing.lg)
            }
            .padding(.vertical, Spacing.md)
            .background(Color.bgPrimary.opacity(0.95))
        }
        }
        .onAppear {
            if reduceMotion {
                appeared = true
            } else {
                withAnimation(.spring(duration: 0.5, bounce: 0.05)) {
                    appeared = true
                }
            }
        }
    }

    // MARK: - Live Preview

    private var livePreview: some View {
        let theme = selectedTheme ?? ThemePreset.all.first(where: { $0.id == "dark-classic" })

        return VStack(spacing: Spacing.sm) {
            Text("Profilin böyle görünecek")
                .font(.caption)
                .foregroundStyle(Color.textTertiary)

            VStack(spacing: Spacing.md) {
                // Avatar
                if let avatarUrl = authManager.currentUser?.avatarUrl,
                   let url = ImageURL.variant(avatarUrl, .md) {
                    LazyImage(url: url) { state in
                        if let image = state.image {
                            image.resizable().aspectRatio(contentMode: .fill)
                        } else {
                            previewAvatarPlaceholder
                        }
                    }
                    .frame(width: 56, height: 56)
                    .clipShape(Circle())
                } else {
                    previewAvatarPlaceholder
                }

                // Name + slug
                VStack(spacing: 4) {
                    Text(authManager.currentUser?.displayName ?? authManager.currentUser?.username ?? "")
                        .font(.titleSmall)
                        .foregroundStyle(Color(hex: theme?.titleColor ?? "ffffff"))

                    if let username = authManager.currentUser?.username {
                        Text("tikla.to/\(username)")
                            .font(.caption)
                            .foregroundStyle(Color(hex: theme?.textColor ?? "a1a1aa").opacity(0.7))
                    }
                }

                // Mock buttons (3 stacked)
                VStack(spacing: 6) {
                    ForEach(0..<3, id: \.self) { i in
                        RoundedRectangle(cornerRadius: buttonRadius(theme))
                            .fill(Color(hex: theme?.buttonColor ?? "7c5cff"))
                            .opacity(1.0 - Double(i) * 0.2)
                            .frame(height: 36)
                            .overlay {
                                if i == 0 {
                                    Text("Link Örneği")
                                        .font(.bodySmall.weight(.medium))
                                        .foregroundStyle(Color(hex: theme?.buttonTextColor ?? "ffffff"))
                                }
                            }
                    }
                }
                .padding(.horizontal, Spacing.lg)
            }
            .padding(Spacing.xl)
            .frame(maxWidth: .infinity)
            .background(
                LinearGradient(
                    colors: [
                        Color(hex: theme?.gradientStart ?? theme?.bg ?? "09090b"),
                        Color(hex: theme?.gradientEnd ?? theme?.bg ?? "09090b")
                    ],
                    startPoint: .top,
                    endPoint: .bottom
                )
            )
            .clipShape(RoundedRectangle(cornerRadius: Radius.xl))
            .shadow(color: Color.black.opacity(0.3), radius: 12, y: 6)
        }
        .padding(.horizontal, Spacing.xl)
        .animation(.spring(duration: 0.4, bounce: 0.1), value: selectedTheme?.id)
    }

    private func buttonRadius(_ theme: ThemePreset?) -> CGFloat {
        switch theme?.buttonShape {
        case "pill": return 999
        case "square": return 4
        default: return 8
        }
    }

    private var previewAvatarPlaceholder: some View {
        Circle()
            .fill(Color.bgTertiary)
            .frame(width: 56, height: 56)
            .overlay {
                Image(systemName: "person.fill")
                    .font(.titleSmall)
                    .foregroundStyle(Color.textTertiary)
            }
    }

    // MARK: - Theme Card

    private func themeCard(_ theme: ThemePreset) -> some View {
        let isSelected = selectedTheme?.id == theme.id
        let isPaid = appState.currentUser?.effectivePlan != .free
        let isLocked = !theme.isFree && !isPaid

        return Button {
            if isLocked {
                withAnimation(.spring(duration: 0.25)) {
                    lockedMessage = "Pro planla kullanılabilir"
                }
                Haptics.tap()
                // Auto-dismiss after 2s
                Task {
                    try? await Task.sleep(for: .seconds(2))
                    withAnimation { lockedMessage = nil }
                }
            } else {
                selectedTheme = theme
                lockedMessage = nil
                Haptics.tap()
            }
        } label: {
            VStack(spacing: 0) {
                // Color preview
                VStack(spacing: 6) {
                    ForEach(0..<3, id: \.self) { i in
                        RoundedRectangle(cornerRadius: 4)
                            .fill(Color(hex: theme.buttonColor).opacity(1.0 - Double(i) * 0.3))
                            .frame(height: 24)
                    }
                }
                .padding(Spacing.md)
                .background(
                    LinearGradient(
                        colors: [
                            Color(hex: theme.gradientStart ?? theme.bg),
                            Color(hex: theme.gradientEnd ?? theme.bg)
                        ],
                        startPoint: .top,
                        endPoint: .bottom
                    )
                )

                // Label
                HStack {
                    Text(theme.name)
                        .font(.bodySmall)
                        .foregroundStyle(Color.textPrimary)
                    Spacer()
                    if isLocked {
                        Image(systemName: "lock.fill")
                            .font(.caption)
                            .foregroundStyle(Color.warning)
                    }
                    if isSelected {
                        Image(systemName: "checkmark.circle.fill")
                            .font(.bodyMedium)
                            .foregroundStyle(Color.brand)
                    }
                }
                .padding(.horizontal, Spacing.sm)
                .padding(.vertical, 6)
                .background(Color.bgSecondary)
            }
            .clipShape(RoundedRectangle(cornerRadius: Radius.md))
            .overlay {
                RoundedRectangle(cornerRadius: Radius.md)
                    .stroke(
                        isSelected ? Color.brand : Color.borderDefault,
                        lineWidth: isSelected ? 2 : 1
                    )
            }
        }
        .buttonStyle(.plain)
        .opacity(isLocked ? 0.6 : 1)
    }

    // MARK: - Apply Theme

    private func applyAndContinue() async {
        guard let theme = selectedTheme, let page else {
            onContinue()
            return
        }

        isSaving = true
        defer { isSaving = false }

        struct ThemeBody: Encodable {
            let themeId: String
            let backgroundColor: String
            let buttonColor: String
            let buttonTextColor: String
            let textColor: String
            let titleColor: String
            let fontFamily: String
            let wallpaperStyle: String
            let gradientStartColor: String?
            let gradientEndColor: String?
            let buttonStyle: String
            let buttonShape: String
        }

        do {
            let _: Page = try await APIClient.shared.patch(
                .updatePage(id: page.id),
                body: ThemeBody(
                    themeId: theme.id,
                    backgroundColor: theme.bg,
                    buttonColor: theme.buttonColor,
                    buttonTextColor: theme.buttonTextColor,
                    textColor: theme.textColor,
                    titleColor: theme.titleColor,
                    fontFamily: theme.fontFamily,
                    wallpaperStyle: theme.wallpaperStyle,
                    gradientStartColor: theme.gradientStart,
                    gradientEndColor: theme.gradientEnd,
                    buttonStyle: theme.buttonStyle,
                    buttonShape: theme.buttonShape
                )
            )
            Haptics.success()
        } catch {
            #if DEBUG
            print("[OnboardingTheme] Failed to apply theme: \(error)")
            #endif
        }

        onContinue()
    }
}

// MARK: - Stagger Entry Modifier (shared with OnboardingView)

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
