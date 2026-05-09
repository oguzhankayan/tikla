import SwiftUI

struct WelcomeIntroView: View {
    @AppStorage("hasSeenIntro") private var hasSeenIntro = false
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    @State private var currentPage = 0
    @State private var appearedPages: Set<Int> = [0]
    @State private var showConfetti = false

    // Counter animation (screen 5)
    @State private var counterValue = 0
    @State private var counterDone = false
    @State private var counterTask: Task<Void, Never>?

    // Floating effects
    @State private var isFloating = false
    @State private var glowPulse = false

    // Delight states
    @State private var orb1Phase = false
    @State private var orb2Phase = false
    @State private var logoRing = false
    @State private var shimmerPhase: CGFloat = -1
    @State private var swipeHintPulse = false

    private let totalPages = 5

    var body: some View {
        ZStack {
            backgroundGradient

            TabView(selection: $currentPage) {
                welcomePage.tag(0)
                valuePage.tag(1)
                deepLinksPage.tag(2)
                featuresPage.tag(3)
                ctaPage.tag(4)
            }
            .tabViewStyle(.page(indexDisplayMode: .never))
            .ignoresSafeArea(edges: .bottom)

            // Skip + indicator overlay
            VStack {
                // Skip button
                if currentPage < totalPages - 1 {
                    HStack {
                        Spacer()
                        Button {
                            Haptics.tap()
                            hasSeenIntro = true
                        } label: {
                            Text("Atla")
                                .font(.bodySmall.weight(.semibold))
                                .foregroundStyle(Color.textSecondary)
                                .padding(.horizontal, Spacing.md)
                                .padding(.vertical, Spacing.sm)
                        }
                        .accessibilityLabel("Tanıtımı atla")
                        .accessibilityHint("Giriş ekranına gider")
                    }
                    .padding(.horizontal, Spacing.sm)
                    .padding(.top, Spacing.xs)
                } else {
                    Spacer().frame(height: 40)
                }

                Spacer()

                // Swipe hint — only on first page, fades out after swipe
                if currentPage == 0 && !reduceMotion {
                    HStack(spacing: Spacing.xs) {
                        Text("kaydır")
                            .font(.bodySmall.weight(.medium))
                            .foregroundStyle(Color.textSecondary.opacity(0.7))
                        Image(systemName: "chevron.right")
                            .font(.bodySmall.weight(.semibold))
                            .foregroundStyle(Color.brand.opacity(swipeHintPulse ? 1.0 : 0.45))
                            .offset(x: swipeHintPulse ? 4 : 0)
                    }
                    .transition(.opacity.animation(.easeOut(duration: 0.4)))
                    .accessibilityHidden(true)
                    .padding(.bottom, Spacing.sm)
                }

                // Page indicator
                AnimatedPageIndicator(current: currentPage, total: totalPages)
                    .padding(.bottom, Spacing.xxl)
            }
        }
        .onChange(of: currentPage) { old, new in
            appearedPages.insert(new)
            if old != new { Haptics.tap() }
            if new == 4 && !counterDone { startCounter() }
        }
        .onAppear {
            guard !reduceMotion else { return }
            withAnimation(.easeInOut(duration: 3).repeatForever(autoreverses: true)) {
                isFloating = true
            }
            withAnimation(.easeInOut(duration: 2).repeatForever(autoreverses: true)) {
                glowPulse = true
            }
            withAnimation(.easeInOut(duration: 5.5).repeatForever(autoreverses: true)) {
                orb1Phase = true
            }
            withAnimation(.easeInOut(duration: 8).repeatForever(autoreverses: true)) {
                orb2Phase = true
            }
            withAnimation(.easeOut(duration: 2.2).repeatForever(autoreverses: false)) {
                logoRing = true
            }
            withAnimation(.linear(duration: 2.8).repeatForever(autoreverses: false)) {
                shimmerPhase = 1
            }
            withAnimation(.easeInOut(duration: 1.4).repeatForever(autoreverses: true)) {
                swipeHintPulse = true
            }
        }
        .onDisappear {
            withAnimation(nil) {
                isFloating = false
                glowPulse = false
                orb1Phase = false
                orb2Phase = false
                logoRing = false
                swipeHintPulse = false
                shimmerPhase = -1
            }
            counterTask?.cancel()
        }
    }

    // MARK: - Per-Page Accent Colors

    private var pageAccentColors: (primary: Color, secondary: Color) {
        switch currentPage {
        case 0: return (.brand, Color(hex: "a78bfa"))
        case 1: return (Color(hex: "3b82f6"), Color(hex: "818cf8"))
        case 2: return (.success, Color(hex: "34d399"))
        case 3: return (Color(hex: "8B5CF6"), Color(hex: "d946ef"))
        default: return (Color(hex: "f59e0b"), Color(hex: "fb923c"))
        }
    }

    // MARK: - Background Gradient

    private var backgroundGradient: some View {
        let (primary, secondary) = pageAccentColors
        return ZStack {
            Color.bgPrimary

            // Primary bloom — top, shifts per page
            RadialGradient(
                colors: [primary.opacity(glowPulse ? 0.32 : 0.22), .clear],
                center: .top,
                startRadius: 0,
                endRadius: 520
            )

            // Top-leading corner punch
            RadialGradient(
                colors: [primary.opacity(0.20), .clear],
                center: .topLeading,
                startRadius: 0,
                endRadius: 300
            )

            // Bottom-trailing complementary glow
            RadialGradient(
                colors: [secondary.opacity(0.16), .clear],
                center: .bottomTrailing,
                startRadius: 0,
                endRadius: 360
            )

            // Center vignette — keeps text area readable
            RadialGradient(
                colors: [.clear, Color.bgPrimary.opacity(0.45)],
                center: .center,
                startRadius: 140,
                endRadius: 420
            )

            // Floating orb 1 — drifts upper-left area
            Ellipse()
                .fill(primary.opacity(0.14))
                .frame(width: 300, height: 280)
                .blur(radius: 35)
                .offset(x: orb1Phase ? -60 : 40, y: orb1Phase ? -100 : -40)
                .animation(.easeInOut(duration: 5.5).repeatForever(autoreverses: true), value: orb1Phase)
                .allowsHitTesting(false)
                .accessibilityHidden(true)

            // Floating orb 2 — drifts lower-right
            Ellipse()
                .fill(secondary.opacity(0.11))
                .frame(width: 250, height: 250)
                .blur(radius: 30)
                .offset(x: orb2Phase ? 80 : 20, y: orb2Phase ? 280 : 380)
                .animation(.easeInOut(duration: 8).repeatForever(autoreverses: true), value: orb2Phase)
                .allowsHitTesting(false)
                .accessibilityHidden(true)
        }
        .ignoresSafeArea()
        .animation(.easeInOut(duration: 0.85), value: currentPage)
    }

    // MARK: - Screen 1: Welcome

    private var welcomePage: some View {
        VStack(spacing: 0) {
            Spacer()

            // Logo cluster — tight spacing
            VStack(spacing: Spacing.md) {
                ZStack {
                    // Outer pulse ring — fixed frame prevents layout shift
                    if !reduceMotion {
                        Circle()
                            .stroke(Color.brand.opacity(logoRing ? 0 : 0.45), lineWidth: 1.5)
                            .frame(width: logoRing ? 148 : 100, height: logoRing ? 148 : 100)
                            .animation(.easeOut(duration: 2.2).repeatForever(autoreverses: false), value: logoRing)
                            .allowsHitTesting(false)
                            .accessibilityHidden(true)

                        // Inner pulse ring — offset phase
                        Circle()
                            .stroke(Color.brand.opacity(logoRing ? 0 : 0.25), lineWidth: 1)
                            .frame(width: logoRing ? 120 : 96, height: logoRing ? 120 : 96)
                            .animation(.easeOut(duration: 2.2).delay(0.9).repeatForever(autoreverses: false), value: logoRing)
                            .allowsHitTesting(false)
                            .accessibilityHidden(true)
                    }

                    AppLogo(size: 88)
                        .shadow(color: .brand.opacity(0.4), radius: 16, y: 6)
                        .offset(y: reduceMotion ? 0 : (isFloating ? -3 : 3))
                        .staggerEntry(page: 0, appearedPages: appearedPages, index: 0, reduceMotion: reduceMotion)
                }
                .frame(width: 148, height: 148)

                Text("Tıkla")
                    .font(.system(.largeTitle, weight: .bold))
                    .foregroundStyle(Color.textPrimary)
                    .staggerEntry(page: 0, appearedPages: appearedPages, index: 1, reduceMotion: reduceMotion)
            }

            Spacer().frame(height: Spacing.xxl)

            // Value prop — transformation-focused
            VStack(spacing: Spacing.sm) {
                Text("Seni farklı yapan her şey,\ntek linkte")
                    .font(.titleLarge)
                    .foregroundStyle(Color.textPrimary)
                    .staggerEntry(page: 0, appearedPages: appearedPages, index: 2, reduceMotion: reduceMotion)

                Text("Türkiye'nin içerik üreticileri için link-in-bio.")
                    .font(.bodyLarge)
                    .foregroundStyle(Color.textTertiary)
                    .staggerEntry(page: 0, appearedPages: appearedPages, index: 3, reduceMotion: reduceMotion)
            }
            .multilineTextAlignment(.center)

            Spacer().frame(height: Spacing.xxl)

            // Quick feature pills
            HStack(spacing: Spacing.sm) {
                featurePill(icon: "link", text: "Linkler")
                featurePill(icon: "chart.bar.fill", text: "Analitik")
                featurePill(icon: "paintpalette.fill", text: "Temalar")
            }
            .staggerEntry(page: 0, appearedPages: appearedPages, index: 4, reduceMotion: reduceMotion)

            Spacer()
        }
        .padding(.horizontal, Spacing.xl)
    }

    private func featurePill(icon: String, text: String) -> some View {
        HStack(spacing: Spacing.xs) {
            Image(systemName: icon)
                .font(.iconSmall)
            Text(text)
                .font(.caption)
        }
        .foregroundStyle(Color.textSecondary)
        .padding(.horizontal, Spacing.md)
        .padding(.vertical, Spacing.sm)
        .liquidGlass(fallback: Color.bgSecondary, in: Capsule())
        .clipShape(Capsule())
        .overlay {
            Capsule().stroke(Color.borderDefault, lineWidth: 0.5)
        }
    }

    // MARK: - Screen 2: Core Value

    private var valuePage: some View {
        VStack(spacing: 0) {
            Spacer().frame(height: Spacing.xxxl)

            // Header
            VStack(spacing: Spacing.lg) {
                Image(systemName: "link")
                    .font(.iconHero)
                    .foregroundStyle(.white)
                    .frame(width: 64, height: 64)
                    .background(LinearGradient(colors: [.brand, .brand700], startPoint: .topLeading, endPoint: .bottomTrailing))
                    .clipShape(Circle())
                    .shadow(color: .brand.opacity(0.3), radius: 16, y: 4)
                    .symbolEffect(.bounce, value: appearedPages.contains(1))
                    .staggerEntry(page: 1, appearedPages: appearedPages, index: 0, reduceMotion: reduceMotion)

                VStack(spacing: Spacing.sm) {
                    Text("Takipçin seni her yerde bulsun")
                        .font(.titleLarge)
                        .foregroundStyle(Color.textPrimary)

                    Text("Instagram, TikTok, YouTube, mağaza...\nTek link ile hepsine ulaşsın.")
                        .font(.bodyMedium)
                        .foregroundStyle(Color.textTertiary)
                }
                .multilineTextAlignment(.center)
                .staggerEntry(page: 1, appearedPages: appearedPages, index: 1, reduceMotion: reduceMotion)
            }

            Spacer().frame(height: Spacing.xxl)

            // Phone mockup — realistic iPhone frame with colorful profile
            PhoneMockupView()
                .staggerEntry(page: 1, appearedPages: appearedPages, index: 2, reduceMotion: reduceMotion, fromY: 50)

            Spacer(minLength: Spacing.xxxl + Spacing.xl)
        }
        .padding(.horizontal, Spacing.xl)
    }

    // MARK: - Screen 3: Deep Links

    private var deepLinksPage: some View {
        VStack(spacing: 0) {
            Spacer().frame(height: Spacing.xxxl)

            // Header
            VStack(spacing: Spacing.lg) {
                Image(systemName: "arrow.up.forward.app")
                    .font(.iconHero)
                    .foregroundStyle(.white)
                    .frame(width: 64, height: 64)
                    .background(LinearGradient(colors: [.success, Color(hex: "059669")], startPoint: .topLeading, endPoint: .bottomTrailing))
                    .clipShape(Circle())
                    .shadow(color: .success.opacity(0.3), radius: 16, y: 4)
                    .symbolEffect(.bounce, value: appearedPages.contains(2))
                    .staggerEntry(page: 2, appearedPages: appearedPages, index: 0, reduceMotion: reduceMotion)

                VStack(spacing: Spacing.sm) {
                    Text("Kullanıcı kaybına elveda")
                        .font(.titleLarge)
                        .foregroundStyle(Color.textPrimary)

                    Text("Linkler direkt uygulamada açılır.\nTarayıcıda takılma yok, takipçi kaybı yok.")
                        .font(.bodyMedium)
                        .foregroundStyle(Color.textTertiary)
                }
                .multilineTextAlignment(.center)
                .staggerEntry(page: 2, appearedPages: appearedPages, index: 1, reduceMotion: reduceMotion)
            }

            Spacer().frame(height: Spacing.xxl)

            // Comparison card
            VStack(spacing: Spacing.xl) {
                // Stat pill
                Text("%40 daha fazla tıklama")
                    .font(.bodyMedium.weight(.bold))
                    .foregroundStyle(.white)
                    .padding(.horizontal, Spacing.xl)
                    .padding(.vertical, Spacing.md)
                    .background(
                        Capsule()
                            .fill(LinearGradient(colors: [.brand, .brand400], startPoint: .leading, endPoint: .trailing))
                    )
                    .overlay {
                        if !reduceMotion {
                            GeometryReader { geo in
                                LinearGradient(
                                    stops: [
                                        .init(color: .clear, location: 0),
                                        .init(color: .white.opacity(0.35), location: 0.5),
                                        .init(color: .clear, location: 1),
                                    ],
                                    startPoint: .leading,
                                    endPoint: .trailing
                                )
                                .frame(width: geo.size.width * 0.5)
                                .offset(x: shimmerPhase * (geo.size.width + geo.size.width * 0.5) - geo.size.width * 0.25)
                            }
                            .clipShape(Capsule())
                        }
                    }
                    .shadow(color: .brand.opacity(reduceMotion ? 0 : 0.3), radius: reduceMotion ? 0 : 16)
                    .staggerEntry(page: 2, appearedPages: appearedPages, index: 2, reduceMotion: reduceMotion, useScale: true)

                // Before / After
                HStack(spacing: 0) {
                    // Before
                    VStack(spacing: Spacing.sm) {
                        ZStack {
                            Circle()
                                .fill(Color.error.opacity(0.1))
                                .frame(width: 48, height: 48)
                            Image(systemName: "xmark")
                                .font(.iconLarge)
                                .foregroundStyle(Color.error)
                        }
                        Text("Eski yöntem")
                            .font(.bodySmall.weight(.medium))
                            .foregroundStyle(Color.textTertiary)
                        Text("Tarayıcıda açılır")
                            .font(.caption)
                            .foregroundStyle(Color.textTertiary.opacity(0.6))
                    }
                    .frame(maxWidth: .infinity)
                    .staggerEntry(page: 2, appearedPages: appearedPages, index: 3, reduceMotion: reduceMotion, fromX: -20)

                    // Arrow
                    Image(systemName: "chevron.right.2")
                        .font(.bodyLarge.weight(.semibold))
                        .foregroundStyle(Color.brand)
                        .staggerEntry(page: 2, appearedPages: appearedPages, index: 4, reduceMotion: reduceMotion)

                    // After
                    VStack(spacing: Spacing.sm) {
                        ZStack {
                            Circle()
                                .fill(Color.success.opacity(0.1))
                                .frame(width: 48, height: 48)
                            Image(systemName: "checkmark")
                                .font(.iconLarge)
                                .foregroundStyle(Color.success)
                        }
                        Text("Tıkla ile")
                            .font(.bodySmall.weight(.medium))
                            .foregroundStyle(Color.success)
                        Text("Direkt uygulamada")
                            .font(.caption)
                            .foregroundStyle(Color.success.opacity(0.6))
                    }
                    .frame(maxWidth: .infinity)
                    .staggerEntry(page: 2, appearedPages: appearedPages, index: 3, reduceMotion: reduceMotion, fromX: 20)
                }
                .padding(.horizontal, Spacing.xl)
                .padding(.vertical, Spacing.lg)
                .liquidGlass(fallback: Color.bgSecondary, in: RoundedRectangle(cornerRadius: Radius.xl))
                .clipShape(RoundedRectangle(cornerRadius: Radius.xl))
                .overlay {
                    RoundedRectangle(cornerRadius: Radius.xl)
                        .stroke(Color.borderDefault, lineWidth: 1)
                }
            }

            Spacer(minLength: Spacing.xxxl + Spacing.xl)
        }
        .padding(.horizontal, Spacing.xl)
    }

    // MARK: - Screen 4: Analytics + Themes

    private var featuresPage: some View {
        VStack(spacing: 0) {
            Spacer().frame(height: Spacing.xxxl)

            // Section header
            VStack(spacing: Spacing.sm) {
                Text("Sadece sen değil,\nişin de büyüsün")
                    .font(.titleLarge)
                    .foregroundStyle(Color.textPrimary)
                    .multilineTextAlignment(.center)
                Text("Linklerini paylaş, sonuçlarını gör.")
                    .font(.bodyMedium)
                    .foregroundStyle(Color.textTertiary)
            }
            .staggerEntry(page: 3, appearedPages: appearedPages, index: 0, reduceMotion: reduceMotion)

            Spacer().frame(height: Spacing.xxl)

            // Feature cards
            VStack(spacing: Spacing.md) {
                FeatureCard(
                    icon: "chart.bar.fill",
                    title: "Hangi link ne kadar tıklanıyor?",
                    description: "Coğrafya, cihaz, saat bazında anlık veriler.",
                    accentColor: .brand,
                    appeared: appearedPages.contains(3),
                    reduceMotion: reduceMotion
                )
                .staggerEntry(page: 3, appearedPages: appearedPages, index: 1, reduceMotion: reduceMotion, fromX: -30)

                FeatureCard(
                    icon: "paintpalette.fill",
                    title: "Profesyonel sayfa, sıfır efor",
                    description: "21+ hazır tema. Seç, uygula, paylaş.",
                    accentColor: Color(hex: "8B5CF6"),
                    appeared: appearedPages.contains(3),
                    reduceMotion: reduceMotion
                )
                .staggerEntry(page: 3, appearedPages: appearedPages, index: 2, reduceMotion: reduceMotion, fromX: 30)

                FeatureCard(
                    icon: "qrcode",
                    title: "Kartvizitin artık dijital",
                    description: "QR kodunu paylaş, takipçin direkt sayfana gelsin.",
                    accentColor: .success,
                    appeared: appearedPages.contains(3),
                    reduceMotion: reduceMotion
                )
                .staggerEntry(page: 3, appearedPages: appearedPages, index: 3, reduceMotion: reduceMotion, fromX: -30)
            }

            Spacer(minLength: Spacing.xxxl + Spacing.xl)
        }
        .padding(.horizontal, Spacing.xl)
    }

    // MARK: - Screen 5: Social Proof + CTA

    private var ctaPage: some View {
        ZStack {
            ConfettiView(isActive: $showConfetti)

            VStack(spacing: 0) {
                Spacer()

                // Counter
                VStack(spacing: Spacing.sm) {
                    HStack(alignment: .firstTextBaseline, spacing: 0) {
                        Text("\(counterValue)")
                            .font(.statValueLarge)
                            .foregroundStyle(Color.brand)
                            .contentTransition(.numericText(value: Double(counterValue)))
                            .animation(.spring(duration: 0.15), value: counterValue)

                        if counterDone {
                            Text("+")
                                .font(.statValueLarge)
                                .foregroundStyle(Color.brand)
                                .transition(.scale.combined(with: .opacity))
                        }
                    }
                    .staggerEntry(page: 4, appearedPages: appearedPages, index: 0, reduceMotion: reduceMotion)

                    Text("içerik üreticisi zaten kullanıyor")
                        .font(.titleMedium)
                        .foregroundStyle(Color.textPrimary)
                        .staggerEntry(page: 4, appearedPages: appearedPages, index: 1, reduceMotion: reduceMotion)
                }

                Spacer().frame(height: Spacing.xxl)

                // Trust signals
                HStack(spacing: Spacing.xl) {
                    trustBadge(icon: "clock", text: "30 sn kurulum")
                    trustBadge(icon: "gift", text: "Ücretsiz")
                    trustBadge(icon: "lock.shield", text: "Güvenli")
                }
                .staggerEntry(page: 4, appearedPages: appearedPages, index: 2, reduceMotion: reduceMotion)

                Spacer()

                // CTA area
                VStack(spacing: Spacing.md) {
                    TiklaButton(
                        title: "Hemen Başla!",
                        icon: "arrow.right",
                        size: .lg
                    ) {
                        Haptics.success()
                        if !reduceMotion { showConfetti = true }
                        Task {
                            try? await Task.sleep(for: .seconds(0.7))
                            hasSeenIntro = true
                        }
                    }
                    .staggerEntry(page: 4, appearedPages: appearedPages, index: 3, reduceMotion: reduceMotion, fromY: 20)

                    Button {
                        hasSeenIntro = true
                    } label: {
                        Text("Zaten hesabın var mı? **Giriş Yap**")
                            .font(.bodySmall)
                            .foregroundStyle(Color.textTertiary)
                    }
                    .staggerEntry(page: 4, appearedPages: appearedPages, index: 4, reduceMotion: reduceMotion)
                }
                .padding(.bottom, Spacing.xxxl + Spacing.xl)
            }
            .padding(.horizontal, Spacing.xl)
        }
    }

    private func trustBadge(icon: String, text: String) -> some View {
        VStack(spacing: Spacing.xs) {
            Image(systemName: icon)
                .font(.bodyLarge)
                .foregroundStyle(Color.brand)
            Text(text)
                .font(.caption)
                .foregroundStyle(Color.textTertiary)
        }
    }

    // MARK: - Counter Animation

    private func startCounter() {
        guard counterValue == 0 else { return }
        counterTask?.cancel()
        counterTask = Task { @MainActor in
            let totalSteps = 60
            let totalDuration: Double = 1.8

            for step in 1...totalSteps {
                let delay = totalDuration * Double(step) / Double(totalSteps)
                let previousDelay = step > 1 ? totalDuration * Double(step - 1) / Double(totalSteps) : 0
                try? await Task.sleep(for: .seconds(delay - previousDelay))
                guard !Task.isCancelled else { return }

                let t = Double(step) / Double(totalSteps)
                counterValue = Int(500.0 * (1.0 - pow(1.0 - t, 3)))
                if step == totalSteps {
                    withAnimation(.spring(duration: 0.3)) { counterDone = true }
                }
            }
        }
    }
}

// MARK: - Stagger Entry Animation Modifier

private struct StaggerEntryModifier: ViewModifier {
    let page: Int
    let appearedPages: Set<Int>
    let index: Int
    let reduceMotion: Bool
    let fromX: CGFloat
    let fromY: CGFloat
    let useScale: Bool

    private var isVisible: Bool { appearedPages.contains(page) }
    private var delay: Double { Double(index) * 0.1 }

    func body(content: Content) -> some View {
        content
            .opacity(reduceMotion ? 1 : (isVisible ? 1 : 0))
            .offset(
                x: reduceMotion ? 0 : (isVisible ? 0 : fromX),
                y: reduceMotion ? 0 : (isVisible ? 0 : fromY)
            )
            .scaleEffect(useScale && !reduceMotion ? (isVisible ? 1 : 0.85) : 1)
            .animation(
                reduceMotion ? nil : .spring(duration: 0.5, bounce: 0.08).delay(delay),
                value: isVisible
            )
    }
}

private extension View {
    func staggerEntry(
        page: Int,
        appearedPages: Set<Int>,
        index: Int,
        reduceMotion: Bool,
        fromX: CGFloat = 0,
        fromY: CGFloat = 10,
        useScale: Bool = false
    ) -> some View {
        modifier(StaggerEntryModifier(
            page: page,
            appearedPages: appearedPages,
            index: index,
            reduceMotion: reduceMotion,
            fromX: fromX,
            fromY: fromY,
            useScale: useScale
        ))
    }
}

// MARK: - Animated Page Indicator

private struct AnimatedPageIndicator: View {
    let current: Int
    let total: Int

    var body: some View {
        HStack(spacing: 6) {
            ForEach(0..<total, id: \.self) { index in
                RoundedRectangle(cornerRadius: 3)
                    .fill(index == current ? Color.brand : Color.bgTertiary)
                    .frame(width: index == current ? 28 : 8, height: 6)
                    .shadow(color: index == current ? Color.brand.opacity(0.5) : .clear, radius: 6)
                    .animation(.spring(duration: 0.35), value: current)
            }
        }
        .accessibilityLabel("Sayfa \(current + 1) / \(total)")
    }
}

// MARK: - Phone Mockup

private struct PhoneMockupView: View {
    private let phoneWidth: CGFloat = 220
    private let cornerRadius: CGFloat = 32
    private let screenInset: CGFloat = 6
    private let screenRadius: CGFloat = 26

    private let mockLinks: [(icon: String, label: String, colors: [Color], style: LinkStyle)] = [
        ("play.fill", "Son Videom", [Color(hex: "F97316"), Color(hex: "EC4899")], .gradient),
        ("link", "Portfolyo", [Color(hex: "7c5cff"), Color(hex: "7c5cff")], .solid),
        ("book.fill", "Blog Yazılarım", [Color(hex: "18181b"), Color(hex: "18181b")], .outline),
        ("desktopcomputer", "Online Kurs", [Color(hex: "059669"), Color(hex: "059669")], .solid),
        ("bubble.left.fill", "Benimle İletişim Kur", [Color(hex: "F43F5E"), Color(hex: "F43F5E")], .pill),
    ]

    enum LinkStyle { case gradient, solid, outline, pill }

    var body: some View {
        // iPhone frame
        ZStack {
            // Phone body — dark bezel
            RoundedRectangle(cornerRadius: cornerRadius)
                .fill(Color(hex: "1a1a1a"))

            // Screen
            RoundedRectangle(cornerRadius: screenRadius)
                .fill(
                    LinearGradient(
                        colors: [Color(hex: "FFF1F2"), .white, Color(hex: "FFF7ED").opacity(0.3)],
                        startPoint: .top,
                        endPoint: .bottom
                    )
                )
                .padding(screenInset)

            // Screen content
            VStack(spacing: 0) {
                // Dynamic island
                Capsule()
                    .fill(Color(hex: "1a1a1a"))
                    .frame(width: 72, height: 20)
                    .padding(.top, screenInset + 8)

                // Profile content
                VStack(spacing: 0) {
                    // Avatar
                    Circle()
                        .fill(
                            LinearGradient(
                                colors: [Color(hex: "F97316"), Color(hex: "EC4899"), Color(hex: "7c5cff")],
                                startPoint: .topLeading,
                                endPoint: .bottomTrailing
                            )
                        )
                        .frame(width: 40, height: 40)
                        .overlay {
                            Circle().stroke(.white, lineWidth: 2)
                        }
                        .shadow(color: .black.opacity(0.1), radius: 4, y: 2)
                        .padding(.top, 10)

                    // Name
                    Text("Cem Aydın")
                        .font(.system(size: 11, weight: .bold))
                        .foregroundStyle(Color(hex: "18181b"))
                        .padding(.top, 6)

                    Text("@cemaydin")
                        .font(.system(size: 7.5, weight: .medium))
                        .foregroundStyle(Color(hex: "a1a1aa"))
                        .padding(.top, 1)

                    Text("Content Creator & Dijital Pazarlama")
                        .font(.system(size: 7.5))
                        .foregroundStyle(Color(hex: "71717a"))
                        .padding(.top, 2)

                    // Social icons
                    HStack(spacing: 6) {
                        socialIcon(colors: [Color(hex: "9333EA"), Color(hex: "EC4899"), Color(hex: "F97316")])
                        socialIcon(colors: [Color(hex: "DC2626"), Color(hex: "DC2626")])
                        socialIcon(colors: [Color(hex: "18181b"), Color(hex: "18181b")])
                        socialIcon(colors: [Color(hex: "27272a"), Color(hex: "27272a")])
                    }
                    .padding(.top, 8)

                    // Links
                    VStack(spacing: 5) {
                        ForEach(Array(mockLinks.enumerated()), id: \.offset) { _, link in
                            mockLinkCard(link)
                        }
                    }
                    .padding(.horizontal, 12)
                    .padding(.top, 10)

                    // Watermark
                    HStack(spacing: 2) {
                        Image(systemName: "link")
                            .font(.system(size: 5))
                        Text("tikla.to/cemaydin")
                            .font(.system(size: 6, weight: .medium))
                    }
                    .foregroundStyle(Color(hex: "a1a1aa").opacity(0.5))
                    .padding(.top, 10)

                    Spacer(minLength: 0)
                }
            }
            .padding(.horizontal, screenInset)
        }
        .frame(width: phoneWidth, height: phoneWidth * 2.04)
        .shadow(color: .brand.opacity(0.2), radius: 24, y: 12)
        .shadow(color: .black.opacity(0.5), radius: 20, y: 10)
    }

    private func socialIcon(colors: [Color]) -> some View {
        Circle()
            .fill(LinearGradient(colors: colors, startPoint: .topLeading, endPoint: .bottomTrailing))
            .frame(width: 18, height: 18)
            .shadow(color: .black.opacity(0.08), radius: 1, y: 1)
    }

    private func mockLinkCard(_ link: (icon: String, label: String, colors: [Color], style: LinkStyle)) -> some View {
        HStack(spacing: 6) {
            Image(systemName: link.icon)
                .font(.system(size: 8, weight: .semibold))
                .foregroundStyle(link.style == .outline ? Color(hex: "27272a") : .white.opacity(0.9))
                .frame(width: 12)

            Text(link.label)
                .font(.system(size: 8, weight: .semibold))
                .foregroundStyle(link.style == .outline ? Color(hex: "27272a") : .white)

            Spacer(minLength: 0)
        }
        .padding(.horizontal, 10)
        .padding(.vertical, 7)
        .background {
            Group {
                switch link.style {
                case .gradient:
                    LinearGradient(colors: link.colors, startPoint: .leading, endPoint: .trailing)
                case .solid, .pill:
                    link.colors[0]
                case .outline:
                    Color.white
                }
            }
        }
        .clipShape(RoundedRectangle(cornerRadius: link.style == .pill ? 20 : 8))
        .overlay {
            if link.style == .outline {
                RoundedRectangle(cornerRadius: 8)
                    .stroke(Color(hex: "27272a"), lineWidth: 1.5)
            }
        }
        .shadow(color: .black.opacity(0.06), radius: 2, y: 1)
    }
}

// MARK: - Feature Card

private struct FeatureCard: View {
    let icon: String
    let title: String
    let description: String
    let accentColor: Color
    let appeared: Bool
    let reduceMotion: Bool

    var body: some View {
        HStack(spacing: Spacing.lg) {
            Image(systemName: icon)
                .font(.iconXL)
                .foregroundStyle(.white)
                .frame(width: 44, height: 44)
                .background(
                    LinearGradient(
                        colors: [accentColor, accentColor.opacity(0.7)],
                        startPoint: .topLeading,
                        endPoint: .bottomTrailing
                    )
                )
                .clipShape(RoundedRectangle(cornerRadius: Radius.sm))
                .shadow(color: accentColor.opacity(0.25), radius: 8, y: 4)
                .symbolEffect(.bounce, value: appeared)

            VStack(alignment: .leading, spacing: Spacing.xs) {
                Text(title)
                    .font(.titleSmall)
                    .foregroundStyle(Color.textPrimary)
                Text(description)
                    .font(.bodySmall)
                    .foregroundStyle(Color.textTertiary)
                    .lineLimit(2)
            }

            Spacer(minLength: 0)
        }
        .padding(Spacing.lg)
        .liquidGlass(fallback: Color.bgSecondary, in: RoundedRectangle(cornerRadius: Radius.lg))
        .clipShape(RoundedRectangle(cornerRadius: Radius.lg))
        .overlay {
            RoundedRectangle(cornerRadius: Radius.lg)
                .stroke(Color.borderDefault, lineWidth: 1)
        }
    }
}
