import SwiftUI
import NukeUI

struct HomeView: View {
    @Environment(AppState.self) private var appState
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    @State private var viewModel = HomeViewModel()
    @State private var toast: Toast?
    @State private var showCreatePage = false
    @State private var navigateToPage: Page?
    @State private var showPreview = false
    @AppStorage("welcomeBannerDismissed") private var welcomeBannerDismissed = false

    @State private var appeared = false
    @AppStorage("upgradePromptViews") private var upgradePromptViews = 0

    var body: some View {
        Group {
            if viewModel.isLoading && viewModel.pages.isEmpty {
                ScrollView {
                    VStack(spacing: Spacing.lg) {
                        SkeletonPageCard()
                        SkeletonPageCard()
                    }
                    .padding()
                }
                .frame(maxWidth: .infinity, maxHeight: .infinity)
            } else {
                content
            }
        }
        .navigationTitle("Benim Tıklam")
        .navigationBarTitleDisplayMode(.inline)
        .toast($toast)
        .task { await viewModel.load(appState: appState) }
        .refreshable { await viewModel.load(appState: appState) }
        .navigationDestination(item: $navigateToPage) { page in
            PageEditorView(page: page) { updated in
                if let idx = viewModel.pages.firstIndex(where: { $0.id == updated.id }) {
                    viewModel.pages[idx] = updated
                }
                Task { await viewModel.load(appState: appState) }
            }
        }
        .sheet(isPresented: $showPreview) {
            ProfilePreviewView()
        }
        .sheet(isPresented: $showCreatePage) {
            CreatePageView { newPage in
                viewModel.pages.append(newPage)
                appState.pages.append(newPage)
            }
        }
        .onAppear {
            appeared = true
        }
    }

    // MARK: - Content

    private var content: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 0) {
                // Greeting
                if let user = viewModel.user {
                    greetingView(user: user)
                        .homeEntry(appeared: appeared, index: 0, reduceMotion: reduceMotion)
                }

                // Welcome Banner
                if !welcomeBannerDismissed {
                    welcomeBanner
                        .padding(.top, Spacing.lg)
                        .homeEntry(appeared: appeared, index: 1, reduceMotion: reduceMotion)
                }

                // Hero — Main Page
                if let mainPage = viewModel.mainPage {
                    heroCard(page: mainPage)
                        .padding(.top, Spacing.lg)
                        .homeEntry(appeared: appeared, index: 2, reduceMotion: reduceMotion, fromY: 14)
                }

                // Quick Stats
                if viewModel.mainPage != nil {
                    quickStats
                        .padding(.top, Spacing.md)
                        .homeEntry(appeared: appeared, index: 3, reduceMotion: reduceMotion)
                }

                // Error
                if let error = viewModel.error {
                    errorView(error)
                        .padding(.top, Spacing.md)
                }

                // Secondary Pages
                if !viewModel.secondaryPages.isEmpty || viewModel.canCreateMore {
                    secondaryPagesSection
                        .padding(.top, Spacing.xxxl)
                        .homeEntry(appeared: appeared, index: 4, reduceMotion: reduceMotion)
                }

                // Upgrade prompt — shown for first 5 visits, then hidden
                if !viewModel.isPaid && upgradePromptViews < 5 {
                    upgradePrompt
                        .padding(.top, Spacing.xxxl)
                        .homeEntry(appeared: appeared, index: 5, reduceMotion: reduceMotion)
                        .onAppear { upgradePromptViews += 1 }
                }
            }
            .padding(.horizontal, Spacing.lg)
            .padding(.bottom, Spacing.xl)
        }
    }

    // MARK: - Greeting

    private func greetingView(user: User) -> some View {
        HStack(spacing: Spacing.md) {
            VStack(alignment: .leading, spacing: Spacing.xs) {
                Text(viewModel.greeting)
                    .font(.bodySmall)
                    .foregroundStyle(Color.textTertiary)
                Text(user.firstName)
                    .font(.system(.largeTitle, weight: .bold))
                    .foregroundStyle(Color.textPrimary)
            }
            .accessibilityElement(children: .combine)
            .accessibilityLabel("\(viewModel.greeting), \(user.firstName)")

            Spacer()
        }
    }

    // MARK: - Hero Card

    private func heroCard(page: Page) -> some View {
        Button {
            navigateToPage = page
        } label: {
            VStack(spacing: 0) {
                HStack(spacing: Spacing.lg) {
                    // Page avatar — larger with glow ring
                    pageAvatar(page: page)

                    VStack(alignment: .leading, spacing: Spacing.xs) {
                        Text(page.displayName ?? page.title)
                            .font(.titleMedium)
                            .foregroundStyle(Color.textPrimary)
                            .lineLimit(1)

                        (Text("tikla.to/")
                            .foregroundStyle(Color.textTertiary)
                        + Text(page.slug)
                            .foregroundStyle(Color.textSecondary))
                            .font(.mono)
                            .lineLimit(1)
                            .truncationMode(.tail)
                    }
                    .layoutPriority(0)

                    Spacer(minLength: Spacing.sm)

                    // Actions — fixed width, never compressed
                    HStack(spacing: Spacing.sm) {
                        // Preview
                        Button {
                            showPreview = true
                        } label: {
                            Image(systemName: "eye")
                                .font(.iconMedium)
                                .foregroundStyle(Color.success)
                                .frame(width: 36, height: 36)
                                .background(Color.success.opacity(0.12))
                                .clipShape(Circle())
                        }
                        .buttonStyle(.borderless)
                        .accessibilityLabel("Önizleme")
                        .accessibilityHint("Profilin nasıl göründüğünü önizle")

                        // Copy link
                        Button {
                            UIPasteboard.general.string = "https://tikla.to/\(page.slug)"
                            Haptics.success()
                            toast = Toast(message: "Link kopyalandı", type: .success)
                        } label: {
                            Image(systemName: "doc.on.doc")
                                .font(.iconMedium)
                                .foregroundStyle(Color.brand)
                                .frame(width: 36, height: 36)
                                .background(Color.brand.opacity(0.1))
                                .clipShape(Circle())
                        }
                        .buttonStyle(.borderless)
                        .accessibilityLabel("Linki kopyala")

                        Image(systemName: "chevron.right")
                            .font(.bodySmall)
                            .foregroundStyle(Color.textTertiary)
                    }
                    .layoutPriority(1)
                }
                .padding(Spacing.lg)
            }
            .background {
                RoundedRectangle(cornerRadius: Radius.xl)
                    .fill(Color.bgSecondary)
            }
            .overlay {
                RoundedRectangle(cornerRadius: Radius.xl)
                    .stroke(Color.brand.opacity(0.25), lineWidth: 1.5)
            }
            .clipShape(RoundedRectangle(cornerRadius: Radius.xl))
        }
        .buttonStyle(.plain)
        .contextMenu {
            Button {
                navigateToPage = page
            } label: {
                Label("Düzenle", systemImage: "pencil")
            }
            Button {
                showPreview = true
            } label: {
                Label("Önizle", systemImage: "eye")
            }
            Button {
                UIPasteboard.general.string = "https://tikla.to/\(page.slug)"
                Haptics.success()
                toast = Toast(message: "Link kopyalandı", type: .success)
            } label: {
                Label("Linki Kopyala", systemImage: "doc.on.doc")
            }
        }
        .accessibilityLabel("\(page.displayName ?? page.title), \(viewModel.linkCount(for: page.id)) bağlantı")
        .accessibilityHint("Sayfa düzenleyiciyi açar")
    }

    private func pageAvatar(page: Page) -> some View {
        Group {
            if let avatarUrl = viewModel.user?.avatarUrl, let url = ImageURL.variant(avatarUrl, .md) {
                LazyImage(url: url) { state in
                    if let image = state.image {
                        image.resizable().aspectRatio(contentMode: .fill)
                    } else {
                        Color.bgTertiary
                    }
                }
            } else {
                LinearGradient(colors: [.brand, .brand700], startPoint: .topLeading, endPoint: .bottomTrailing)
                    .overlay {
                        Image(systemName: "person.fill")
                            .font(.iconLarge)
                            .foregroundStyle(.white.opacity(0.7))
                    }
            }
        }
        .frame(width: 56, height: 56)
        .clipShape(Circle())
        .overlay {
            Circle()
                .stroke(Color.brand.opacity(0.2), lineWidth: 1.5)
        }
        .shadow(color: .brand.opacity(0.15), radius: 8, y: 2)
    }

    // MARK: - Quick Stats

    private var quickStats: some View {
        let mainId = viewModel.mainPage?.id ?? ""
        let total = viewModel.linkCount(for: mainId)
        let active = viewModel.activeLinkCount(for: mainId)

        return HStack(spacing: Spacing.md) {
            statPill(icon: "link", value: total == 0 ? "Henüz link yok" : "\(active) aktif", label: total > 0 ? "/\(total)" : nil)

            if viewModel.mainPage?.isActive == true {
                statPill(icon: "globe", value: "Yayında", label: nil, accent: .success)
            } else {
                statPill(icon: "moon.fill", value: "Pasif", label: nil, accent: .textTertiary)
            }
        }
    }

    private func statPill(icon: String, value: String, label: String?, accent: Color = .brand) -> some View {
        HStack(spacing: Spacing.xs) {
            Image(systemName: icon)
                .font(.iconSmall)
                .foregroundStyle(.white)

            Text(value)
                .font(.bodySmall.weight(.semibold))
                .foregroundStyle(.white)

            if let label {
                Text(label)
                    .font(.caption)
                    .foregroundStyle(.white.opacity(0.7))
            }
        }
        .padding(.horizontal, Spacing.md)
        .padding(.vertical, Spacing.sm)
        .background(accent.opacity(0.25))
        .clipShape(Capsule())
        .overlay {
            Capsule().stroke(accent.opacity(0.3), lineWidth: 1)
        }
    }

    // MARK: - Error

    private func errorView(_ error: String) -> some View {
        VStack(spacing: Spacing.md) {
            HStack(spacing: Spacing.sm) {
                Image(systemName: "exclamationmark.triangle.fill")
                    .foregroundStyle(Color.error)
                Text(error)
                    .font(.bodySmall)
                    .foregroundStyle(Color.error)
            }

            TiklaButton(
                title: "Tekrar Dene",
                icon: "arrow.clockwise",
                variant: .secondary,
                size: .sm,
                isFullWidth: false
            ) {
                Task { await viewModel.load(appState: appState) }
            }
        }
    }

    // MARK: - Secondary Pages

    private var secondaryPagesSection: some View {
        VStack(alignment: .leading, spacing: Spacing.md) {
            HStack {
                Text("Diğer Sayfalar")
                    .font(.sectionHeader)
                    .foregroundStyle(Color.textTertiary)
                    .textCase(.uppercase)
                    .tracking(0.5)

                Spacer()

                Text("\(viewModel.pages.count)/\(viewModel.maxPages)")
                    .font(.bodySmall.weight(.medium))
                    .foregroundStyle(Color.textTertiary)
                    .padding(.horizontal, Spacing.sm)
                    .padding(.vertical, Spacing.xs)
                    .background(Color.bgTertiary.opacity(0.5))
                    .clipShape(Capsule())
            }

            if viewModel.secondaryPages.isEmpty {
                Text("Farklı amaçlar için ek sayfalar oluşturabilirsin — portfolyo, etkinlik, mağaza gibi.")
                    .font(.bodyMedium)
                    .foregroundStyle(Color.textTertiary)
            }

            ForEach(viewModel.secondaryPages) { page in
                Button {
                    navigateToPage = page
                } label: {
                    secondaryPageCard(page: page)
                }
                .buttonStyle(.plain)
                .accessibilityLabel("\(page.displayName ?? page.title), tikla.to/\(page.slug)")
            }

            if viewModel.canCreateMore {
                Button {
                    showCreatePage = true
                } label: {
                    HStack(spacing: Spacing.sm) {
                        Image(systemName: "plus.circle.fill")
                            .foregroundStyle(Color.brand.opacity(0.6))
                        Text("Yeni Sayfa")
                            .font(.bodySmall.weight(.medium))
                            .foregroundStyle(Color.textSecondary)
                    }
                    .frame(maxWidth: .infinity)
                    .padding(.vertical, Spacing.xl)
                    .background(Color.bgSecondary.opacity(0.3))
                    .overlay {
                        RoundedRectangle(cornerRadius: Radius.lg)
                            .stroke(style: StrokeStyle(lineWidth: 1.5, dash: [8]))
                            .foregroundStyle(Color.borderDefault)
                    }
                    .clipShape(RoundedRectangle(cornerRadius: Radius.lg))
                }
                .accessibilityLabel("Yeni sayfa oluştur")
            }
        }
    }

    private func secondaryPageCard(page: Page) -> some View {
        HStack(spacing: Spacing.md) {
            // Color swatch (decorative — page title conveys identity)
            RoundedRectangle(cornerRadius: Radius.sm)
                .fill(Color(hex: page.backgroundColor ?? "18032b"))
                .frame(width: 40, height: 40)
                .overlay {
                    RoundedRectangle(cornerRadius: Radius.sm)
                        .stroke(Color.white.opacity(0.06), lineWidth: 1)
                }
                .accessibilityHidden(true)

            VStack(alignment: .leading, spacing: Spacing.xs) {
                Text(page.displayName ?? page.title)
                    .font(.titleSmall)
                    .foregroundStyle(Color.textPrimary)
                    .lineLimit(1)

                HStack(spacing: Spacing.sm) {
                    (Text("tikla.to/")
                        .foregroundStyle(Color.textTertiary)
                    + Text(page.slug)
                        .foregroundStyle(Color.textSecondary))
                        .font(.bodySmall)
                        .lineLimit(1)
                        .truncationMode(.tail)

                    if viewModel.linkCount(for: page.id) > 0 {
                        Text("· \(viewModel.linkCount(for: page.id)) link")
                            .font(.bodySmall)
                            .foregroundStyle(Color.textTertiary)
                    }
                }
            }

            Spacer()

            if !page.isActive {
                Text("Pasif")
                    .font(.caption)
                    .foregroundStyle(Color.textTertiary)
                    .padding(.horizontal, Spacing.sm)
                    .padding(.vertical, Spacing.xs)
                    .background(Color.bgTertiary)
                    .clipShape(Capsule())
            }

            Image(systemName: "chevron.right")
                .foregroundStyle(Color.textTertiary)
                .font(.bodySmall)
        }
        .padding(Spacing.md)
        .liquidGlass(fallback: Color.bgSecondary.opacity(0.8), in: RoundedRectangle(cornerRadius: Radius.md))
        .overlay {
            RoundedRectangle(cornerRadius: Radius.md)
                .stroke(Color.borderDefault, lineWidth: 1)
        }
        .clipShape(RoundedRectangle(cornerRadius: Radius.md))
    }

    // MARK: - Upgrade Prompt

    @State private var showPaywall = false

    private var upgradePrompt: some View {
        Button {
            showPaywall = true
        } label: {
            HStack(spacing: Spacing.md) {
                Image(systemName: "crown.fill")
                    .font(.bodyLarge)
                    .foregroundStyle(.white)
                    .frame(width: 36, height: 36)
                    .background(
                        LinearGradient(colors: [.accent, Color(hex: "e85d5d")], startPoint: .topLeading, endPoint: .bottomTrailing)
                    )
                    .clipShape(Circle())
                    .shadow(color: .accent.opacity(0.25), radius: 8, y: 2)

                VStack(alignment: .leading, spacing: 2) {
                    Text("Daha fazla sayfa oluştur")
                        .font(.titleSmall)
                        .foregroundStyle(Color.textPrimary)
                    Text("Planını yükselterek birden fazla sayfa ekle")
                        .font(.bodySmall)
                        .foregroundStyle(Color.textTertiary)
                }

                Spacer()

                Image(systemName: "chevron.right")
                    .font(.bodySmall)
                    .foregroundStyle(Color.textTertiary)
            }
            .padding(Spacing.lg)
            .background(
                LinearGradient(
                    colors: [Color.accent.opacity(0.25), Color(hex: "e85d5d").opacity(0.10)],
                    startPoint: .leading,
                    endPoint: .trailing
                )
                .clipShape(RoundedRectangle(cornerRadius: Radius.lg))
            )
            .overlay {
                RoundedRectangle(cornerRadius: Radius.lg)
                    .stroke(Color.accent.opacity(0.25), lineWidth: 1)
            }
        }
        .buttonStyle(.plain)
        .accessibilityLabel("Planını yükselt")
        .accessibilityHint("Birden fazla sayfa oluşturmak için ücretli plana geçin")
        .sheet(isPresented: $showPaywall) {
            PaywallView()
        }
    }

    // MARK: - Welcome Banner

    private var welcomeBanner: some View {
        VStack(spacing: Spacing.md) {
            HStack {
                Spacer()
                Button {
                    withAnimation(.spring(duration: 0.3)) { welcomeBannerDismissed = true }
                } label: {
                    Image(systemName: "xmark.circle.fill")
                        .font(.iconLarge)
                        .foregroundStyle(Color.textTertiary)
                        .minTouchTarget()
                }
                .accessibilityLabel("Kapat")
            }

            // Icon
            Image(systemName: "hand.wave.fill")
                .font(.iconHero)
                .foregroundStyle(.white)
                .frame(width: 56, height: 56)
                .background(
                    LinearGradient(colors: [.brand, .brand700], startPoint: .topLeading, endPoint: .bottomTrailing)
                )
                .clipShape(Circle())
                .shadow(color: .brand.opacity(0.25), radius: 10, y: 4)
                .accessibilityHidden(true)

            Text("Tıkla'ya Hoş Geldin!")
                .font(.titleMedium)
                .foregroundStyle(Color.textPrimary)

            Text("Profilini düzenle, linklerini ekle ve sayfanı paylaşmaya başla. Her şey hazır!")
                .font(.bodySmall)
                .foregroundStyle(Color.textTertiary)
                .multilineTextAlignment(.center)

            if let mainPage = viewModel.mainPage {
                TiklaButton(title: "Profilimi Düzenle", icon: "pencil", size: .md) {
                    navigateToPage = mainPage
                }
            }
        }
        .padding(Spacing.lg)
        .liquidGlass(
            fallback: Color.bgSecondary,
            in: RoundedRectangle(cornerRadius: Radius.xl)
        )
        .background {
            if #unavailable(iOS 26) {
                LinearGradient(
                    colors: [Color.brand.opacity(0.18), .clear],
                    startPoint: .top,
                    endPoint: .bottom
                )
                .clipShape(RoundedRectangle(cornerRadius: Radius.xl))
            }
        }
        .overlay {
            RoundedRectangle(cornerRadius: Radius.xl)
                .stroke(
                    LinearGradient(
                        colors: [Color.brand.opacity(0.35), Color.brand.opacity(0.15)],
                        startPoint: .topLeading,
                        endPoint: .bottomTrailing
                    ),
                    lineWidth: 1
                )
        }
        .clipShape(RoundedRectangle(cornerRadius: Radius.xl))
    }
}

// MARK: - Entry Animation

private struct HomeEntryModifier: ViewModifier {
    let appeared: Bool
    let index: Int
    let reduceMotion: Bool
    let fromY: CGFloat

    private var delay: Double { Double(index) * 0.06 }

    func body(content: Content) -> some View {
        content
            .opacity(reduceMotion ? 1 : (appeared ? 1 : 0))
            .offset(y: reduceMotion ? 0 : (appeared ? 0 : fromY))
            .animation(
                reduceMotion ? nil : .spring(duration: 0.45, bounce: 0.04).delay(delay),
                value: appeared
            )
    }
}

private extension View {
    func homeEntry(
        appeared: Bool,
        index: Int,
        reduceMotion: Bool,
        fromY: CGFloat = 8
    ) -> some View {
        modifier(HomeEntryModifier(
            appeared: appeared,
            index: index,
            reduceMotion: reduceMotion,
            fromY: fromY
        ))
    }
}
