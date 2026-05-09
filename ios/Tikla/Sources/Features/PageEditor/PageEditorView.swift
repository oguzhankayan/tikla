import SwiftUI
import NukeUI

/// Page-level editor — the main editing screen when user taps a page card.
/// Contains profile editing, links management, and appearance customization
/// all scoped to a single page (matching web's /{slug} editor).
struct PageEditorView: View {
    @Environment(\.dismiss) private var dismiss
    @Environment(AppState.self) private var appState

    let page: Page
    var onUpdate: ((Page) -> Void)?

    // Profile fields
    @State private var displayName: String = ""
    @State private var bio: String = ""
    @State private var title: String = ""
    @State private var avatarUrl: String?
    @State private var profileVideoUrl: String?
    @State private var socialIcons: [SocialIcon] = []

    // Links
    @State private var links: [TiklaLink] = []
    @State private var isLoadingLinks = true

    // Sheets — consolidated into single enum
    @State private var activeSheet: PageSheet?
    @State private var showDeleteConfirm = false

    private enum PageSheet: Identifiable {
        case avatarPicker
        case videoPicker
        case socialEditor
        case appearance
        case addLink(defaultType: LinkType)
        case editLink(TiklaLink)
        case aiProfile
        case slugEditor
        case preview

        var id: String {
            switch self {
            case .avatarPicker: "avatar"
            case .videoPicker: "video"
            case .socialEditor: "social"
            case .appearance: "appearance"
            case .addLink: "addLink"
            case .editLink(let link): "editLink-\(link.id)"
            case .aiProfile: "ai"
            case .slugEditor: "slug"
            case .preview: "preview"
            }
        }
    }

    // State
    @State private var isLoaded = false
    @State private var isSaving = false
    @State private var toast: Toast?
    @State private var pendingDeleteTask: Task<Void, Never>?
    @State private var pendingDeleteId: String?
    @State private var linkToDelete: TiklaLink?
    @State private var showPaywall = false
    @State private var autoSaveTask: Task<Void, Never>?

    @State private var completionDismissed = false

    /// Bottom padding to clear the FAB
    private let fabClearance: CGFloat = 80

    private var isPaid: Bool {
        appState.currentUser?.effectivePlan != .free
    }

    var body: some View {
        ZStack(alignment: .bottomTrailing) {
        ScrollView {
            VStack(spacing: 0) {
                // MARK: - Page Completion Tracker
                if !completionDismissed && !isLoadingLinks {
                    let steps = pageCompletionSteps
                    let done = steps.lazy.filter(\.done).count
                    if done < steps.count {
                        pageCompletionCard(steps: steps, done: done, total: steps.count)
                            .padding(.bottom, Spacing.lg)
                    }
                }

                // MARK: - Profile Section
                profileSection
                    .padding(.bottom, Spacing.lg)

                // MARK: - Links Section
                linksSection
            }
            .padding()
            .padding(.bottom, fabClearance)
        }

        // Floating Action Buttons
        VStack(spacing: Spacing.md) {
            // Tasarım FAB — secondary
            Button {
                activeSheet = .appearance
            } label: {
                Image(systemName: "paintbrush.fill")
                    .font(.bodyLarge)
                    .foregroundStyle(Color.brand)
                    .frame(width: 44, height: 44)
                    .background(Color.bgSecondary)
                    .clipShape(Circle())
                    .overlay {
                        Circle().stroke(Color.brand.opacity(0.3), lineWidth: 1)
                    }
                    .shadow(color: Color.brand.opacity(0.15), radius: 6, y: 3)
            }
            .accessibilityLabel("Tasarım")

            // Link Ekle FAB — primary
            Button {
                activeSheet = .addLink(defaultType: .link)
            } label: {
                Image(systemName: "plus")
                    .font(.titleLarge)
                    .foregroundStyle(.white)
                    .frame(width: 60, height: 60)
                    .background {
                        if #available(iOS 26, *) {
                            Circle().fill(.clear).glassEffect(.regular.tint(Color.brand), in: Circle())
                        } else {
                            Circle().fill(Color.brand)
                        }
                    }
                    .clipShape(Circle())
                    .shadow(color: Color.brand.opacity(0.25), radius: 8, y: 4)
            }
            .accessibilityLabel("Link ekle")
        }
        .padding(.trailing, Spacing.xl)
        .padding(.bottom, Spacing.xl)

        } // ZStack
        .background(Color.bgPrimary)
        .navigationTitle(page.displayName ?? page.title)
        .navigationBarTitleDisplayMode(.inline)
        .toolbar {
            ToolbarItem(placement: .topBarTrailing) {
                HStack(spacing: Spacing.md) {
                    // Quick preview
                    Button {
                        activeSheet = .preview
                    } label: {
                        Image(systemName: "eye")
                            .foregroundStyle(Color.success)
                    }
                    .accessibilityLabel("Önizleme")

                    // Quick copy link
                    Button {
                        UIPasteboard.general.string = "https://tikla.to/\(page.slug)"
                        Haptics.success()
                        toast = Toast(message: ["Link kopyalandı, hadi paylaş!", "Kopyalandı! Şimdi yapıştır 🚀", "Link hazır, dünya seni bekliyor!"].randomElement()!, type: .success)
                    } label: {
                        Image(systemName: "doc.on.doc")
                            .foregroundStyle(Color.brand)
                    }
                    .accessibilityLabel("Linki kopyala")

                    // More menu
                    Menu {
                        Button {
                            activeSheet = .aiProfile
                        } label: {
                            Label("AI ile Profil Oluştur", systemImage: "sparkles")
                        }

                        Button {
                            if let slug = page.slug.addingPercentEncoding(withAllowedCharacters: .urlPathAllowed),
                               let url = URL(string: "https://tikla.to/\(slug)") {
                                UIApplication.shared.open(url)
                            }
                        } label: {
                            Label("Tarayıcıda Aç", systemImage: "safari")
                        }

                        if !page.isMain {
                            Divider()

                            Button {
                                activeSheet = .slugEditor
                            } label: {
                                Label("URL Değiştir", systemImage: "link")
                            }

                            Button(role: .destructive) {
                                showDeleteConfirm = true
                            } label: {
                                Label("Sayfayı Sil", systemImage: "trash")
                            }
                        }
                    } label: {
                        Image(systemName: "ellipsis.circle")
                            .accessibilityLabel("Daha fazla")
                    }
                }
            }
        }
        .toast($toast)
        .task {
            await loadPageData()
            await loadLinks()
        }
        .onDisappear {
            autoSaveTask?.cancel()
            autoSaveTask = nil
            pendingDeleteTask?.cancel()
            pendingDeleteTask = nil
        }
        .sheet(item: $activeSheet) { sheet in
            switch sheet {
            case .avatarPicker:
                MediaPickerView(type: .avatar) { url in
                    avatarUrl = url
                    scheduleAutoSave()
                }
            case .videoPicker:
                MediaPickerView(type: .video) { url in
                    profileVideoUrl = url
                    scheduleAutoSave()
                }
            case .socialEditor:
                SocialLinksEditorView(currentIcons: socialIcons) { updated in
                    socialIcons = updated
                    scheduleAutoSave()
                }
            case .appearance:
                AppearanceEditorView(page: page) {
                    Task { await loadPageData() }
                }
            case .addLink(let defaultType):
                LinkEditorView(pageId: page.id, defaultType: defaultType) { newLink in
                    links.insert(newLink, at: 0)
                }
            case .editLink(let link):
                LinkEditorView(link: link, pageId: page.id) { updated in
                    if let idx = links.firstIndex(where: { $0.id == updated.id }) {
                        links[idx] = updated
                    }
                }
            case .aiProfile:
                AIProfileView(page: page) { freshPage in
                    displayName = freshPage.displayName ?? freshPage.title
                    bio = freshPage.bio ?? ""
                    title = freshPage.title
                    Task { await loadLinks() }
                }
            case .slugEditor:
                ChangeSlugSheet(page: page) { newSlug in
                    toast = Toast(message: "URL güncellendi: tikla.to/\(newSlug)", type: .success)
                }
            case .preview:
                ProfilePreviewView()
            }
        }
        .alert("Sayfayı Sil", isPresented: $showDeleteConfirm) {
            Button("Sil", role: .destructive) {
                Task { await deletePage() }
            }
            Button("İptal", role: .cancel) {}
        } message: {
            Text("\"\(page.displayName ?? page.title)\" sayfası kalıcı olarak silinecek. Bu işlem geri alınamaz.")
        }
        .alert("Bağlantıyı Sil", isPresented: Binding(get: { linkToDelete != nil }, set: { if !$0 { linkToDelete = nil } })) {
            Button("Sil", role: .destructive) {
                if let link = linkToDelete {
                    deleteLink(link)
                }
            }
            Button("İptal", role: .cancel) { linkToDelete = nil }
        } message: {
            if let link = linkToDelete {
                Text("\"\(link.title)\" bağlantısı silinecek.")
            }
        }
        .sheet(isPresented: $showPaywall) {
            PaywallView()
        }
    }

    private func deletePage() async {
        do {
            try await APIClient.shared.delete(.deletePage(id: page.id))
            appState.pages.removeAll { $0.id == page.id }
            dismiss()
        } catch {
            toast = Toast(message: "Sayfa silinemedi. Tekrar deneyin.", type: .error)
        }
    }

    // MARK: - Profile Section

    private var profileSection: some View {
        VStack(spacing: Spacing.lg) {
            // Avatar + Video
            Menu {
                Button {
                    activeSheet = .avatarPicker
                } label: {
                    Label("Fotoğraf Değiştir", systemImage: "photo")
                }

                if profileVideoUrl != nil {
                    Button(role: .destructive) {
                        profileVideoUrl = nil
                        scheduleAutoSave()
                    } label: {
                        Label("Videoyu Kaldır", systemImage: "trash")
                    }
                } else if isPaid {
                    Button {
                        activeSheet = .videoPicker
                    } label: {
                        Label("Video Profil Ekle", systemImage: "video")
                    }
                } else {
                    Button {
                        showPaywall = true
                    } label: {
                        Label("Video Profil Ekle ✦", systemImage: "video")
                    }
                }
            } label: {
                avatarView
            }
            .buttonStyle(.plain)

            // Display name & bio
            VStack(spacing: Spacing.sm) {
                TextField("Görünen İsim", text: $displayName)
                    .font(.titleMedium)
                    .multilineTextAlignment(.center)
                    .foregroundStyle(Color.textPrimary)
                    .onChange(of: displayName) { _, _ in
                        scheduleAutoSave()
                    }

                TextField("Kendinden bahset", text: $bio, axis: .vertical)
                    .font(.bodyMedium)
                    .multilineTextAlignment(.center)
                    .foregroundStyle(Color.textSecondary)
                    .lineLimit(3...5)
                    .onChange(of: bio) { _, _ in
                        scheduleAutoSave()
                    }

                HStack(spacing: Spacing.xs) {
                    Text("tikla.to/\(page.slug)")
                        .font(.mono)
                        .foregroundStyle(Color.textTertiary)

                    if isSaving {
                        ProgressView()
                            .scaleEffect(0.6)
                            .tint(Color.textTertiary)
                    }
                }
            }

            // Social icons row
            socialIconsRow
        }
        .padding(Spacing.lg)
        .background {
            ZStack {
                RoundedRectangle(cornerRadius: Radius.xl)
                    .fill(Color.bgSecondary)
                LinearGradient(
                    colors: [Color.brand.opacity(0.20), Color.accent.opacity(0.10), .clear],
                    startPoint: .topLeading,
                    endPoint: .bottomTrailing
                )
                .clipShape(RoundedRectangle(cornerRadius: Radius.xl))
            }
        }
        .clipShape(RoundedRectangle(cornerRadius: Radius.xl))
    }

    @ViewBuilder
    private var avatarView: some View {
        Group {
            if let avatarUrl, let url = ImageURL.variant(avatarUrl, .lg) {
                LazyImage(url: url) { state in
                    if let image = state.image {
                        image.resizable().aspectRatio(contentMode: .fill)
                    } else {
                        avatarPlaceholder
                    }
                }
            } else {
                avatarPlaceholder
            }
        }
        .frame(width: 80, height: 80)
        .clipShape(Circle())
        .overlay {
            Circle()
                .stroke(Color.brand.opacity(0.2), lineWidth: 2)
        }
        .overlay(alignment: .bottomTrailing) {
            Image(systemName: "camera.circle.fill")
                .font(.iconXL)
                .foregroundStyle(Color.brand)
                .background(Color.bgSecondary, in: Circle())
        }
        .accessibilityLabel("Profil fotoğrafını değiştir")
    }

    private var avatarPlaceholder: some View {
        Color.bgTertiary.overlay {
            Image(systemName: "person.fill")
                .font(.titleLarge)
                .foregroundStyle(Color.textTertiary)
        }
    }

    private var socialIconsRow: some View {
        Button {
            activeSheet = .socialEditor
        } label: {
            if socialIcons.isEmpty {
                HStack(spacing: 6) {
                    Image(systemName: "plus.circle")
                        .font(.bodySmall)
                    Text("Sosyal Hesap Ekle")
                        .font(.bodySmall)
                }
                .foregroundStyle(Color.brand)
            } else {
                HStack(spacing: Spacing.sm) {
                    ForEach(socialIcons.prefix(6)) { icon in
                        if let platform = SocialPlatform.find(icon.platform) {
                            SocialIconImage(platform: platform, size: 18)
                        }
                    }
                    if socialIcons.count > 6 {
                        Text("+\(socialIcons.count - 6)")
                            .font(.caption)
                            .foregroundStyle(Color.textTertiary)
                    }
                    Image(systemName: "pencil")
                        .font(.caption)
                        .foregroundStyle(Color.textTertiary)
                }
            }
        }
        .buttonStyle(.plain)
        .accessibilityLabel("Sosyal hesapları düzenle")
    }

    // MARK: - Platform Detection

    private func platformForLink(_ link: TiklaLink) -> SocialPlatform? {
        guard let urlStr = link.url, !urlStr.isEmpty else { return nil }
        let lower = urlStr.lowercased()

        // Extra domain aliases not covered by urlPrefix
        let aliases: [(String, String)] = [
            ("twitter.com", "x"),
            ("youtu.be", "youtube"),
            ("fb.com", "facebook"),
            ("fb.me", "facebook"),
            ("whatsapp.com", "whatsapp"),
            ("telegram.org", "telegram"),
            ("open.spotify.com", "spotify"),
            ("music.apple.com", "spotify"),
            ("soundcloud.com", "spotify"),
        ]
        for (domain, platformId) in aliases {
            if lower.contains(domain) { return SocialPlatform.find(platformId) }
        }

        for platform in SocialPlatform.all {
            guard !platform.urlPrefix.isEmpty else { continue }
            let stripped = platform.urlPrefix
                .replacingOccurrences(of: "https://", with: "")
                .replacingOccurrences(of: "http://", with: "")
            let domain = stripped.components(separatedBy: "/").first ?? ""
            guard !domain.isEmpty else { continue }
            if lower.contains(domain) { return platform }
        }
        return nil
    }

    // MARK: - Links Section

    private var regularLinks: [TiklaLink] {
        links.filter { $0.type != .shopProduct && $0.id != pendingDeleteId }
    }

    private var shopProducts: [TiklaLink] {
        links.filter { $0.type == .shopProduct && $0.id != pendingDeleteId }
    }

    private var activeRegularLinksCount: Int {
        links.lazy.filter { $0.type != .shopProduct && $0.isActive }.count
    }

    private var linksSection: some View {
        VStack(alignment: .leading, spacing: Spacing.xl) {
            // Regular links
            VStack(alignment: .leading, spacing: Spacing.md) {
                HStack {
                    Text("Bağlantılar")
                        .font(.sectionHeader)
                        .foregroundStyle(Color.textTertiary)
                        .textCase(.uppercase)
                        .tracking(0.5)

                    Spacer()

                    Text("\(activeRegularLinksCount)/\(regularLinks.count) aktif")
                        .font(.bodySmall)
                        .foregroundStyle(Color.textTertiary)
                }

                if isLoadingLinks {
                    ProgressView()
                        .frame(maxWidth: .infinity, minHeight: 100)
                } else if regularLinks.isEmpty && shopProducts.isEmpty {
                    emptyLinksView
                } else if regularLinks.isEmpty {
                    Text("Henüz link eklenmemiş")
                        .font(.bodySmall)
                        .foregroundStyle(Color.textTertiary)
                        .frame(maxWidth: .infinity)
                        .padding(.vertical, Spacing.lg)
                } else {
                    reorderableLinksView
                }
            }

            // Shop products — only shown when user has products
            if !shopProducts.isEmpty {
                VStack(alignment: .leading, spacing: Spacing.md) {
                    HStack {
                        Text("Mağaza")
                            .font(.sectionHeader)
                            .foregroundStyle(Color.textTertiary)
                            .textCase(.uppercase)
                            .tracking(0.5)

                        Spacer()

                        Text("\(shopProducts.count) ürün")
                            .font(.bodySmall)
                            .foregroundStyle(Color.textTertiary)
                    }

                    LazyVStack(spacing: 0) {
                        ForEach(shopProducts) { product in
                            shopProductRow(product)
                        }
                    }
                }
            }
        }
    }

    private func shopProductRow(_ link: TiklaLink) -> some View {
        HStack(spacing: 0) {
            Button {
                activeSheet = .editLink(link)
            } label: {
                HStack(spacing: Spacing.md) {
                    // Thumbnail — same 32x32 frame as linkRow icon
                    if let thumb = link.thumbnailUrl, let url = ImageURL.variant(thumb, .sm) {
                        AsyncImage(url: url) { image in
                            image.resizable().aspectRatio(contentMode: .fill)
                        } placeholder: {
                            Color.bgTertiary
                        }
                        .frame(width: 32, height: 32)
                        .clipShape(RoundedRectangle(cornerRadius: 8))
                        .accessibilityHidden(true)
                    } else {
                        Image(systemName: "bag")
                            .font(.bodyMedium)
                            .foregroundStyle(Color.brand)
                            .frame(width: 32, height: 32)
                            .background(Color.brand.opacity(0.1))
                            .clipShape(RoundedRectangle(cornerRadius: 8))
                    }

                    VStack(alignment: .leading, spacing: 2) {
                        Text(link.title)
                            .font(.titleSmall)
                            .foregroundStyle(link.isActive ? Color.textPrimary : Color.textTertiary)
                            .lineLimit(1)

                        if let meta = link.metadata, let price = meta.price {
                            HStack(spacing: 4) {
                                Text(formatPrice(price, currency: meta.currency ?? "TRY"))
                                    .font(.bodySmall.weight(.semibold))
                                    .foregroundStyle(Color.brand)

                                if let orig = meta.originalPrice {
                                    Text(formatPrice(orig, currency: meta.currency ?? "TRY"))
                                        .font(.bodySmall)
                                        .foregroundStyle(Color.textTertiary)
                                        .strikethrough()
                                }
                            }
                        }
                    }

                    Spacer()
                }
            }
            .buttonStyle(.plain)

            // Inline active toggle — matches linkRow
            Toggle(isOn: Binding(
                get: { link.isActive },
                set: { _ in toggleLinkActive(link) }
            )) {
                EmptyView()
            }
            .toggleStyle(.switch)
            .tint(Color.brand)
            .labelsHidden()
            .scaleEffect(0.8)
            .accessibilityLabel(link.isActive ? "Pasife al" : "Aktif et")
        }
        .padding(.horizontal, Spacing.md)
        .padding(.vertical, Spacing.md)
        .background(Color.bgSecondary.opacity(0.8))
        .clipShape(RoundedRectangle(cornerRadius: Radius.md))
    }

    private func formatPrice(_ amount: Double, currency: String) -> String {
        Formatters.formatPrice(amount, currency: currency)
    }

    private var emptyLinksView: some View {
        VStack(spacing: Spacing.md) {
            Image(systemName: "link.badge.plus")
                .font(.iconHero)
                .foregroundStyle(Color.brand)

            Text("İlk linkini ekle, sahne senin!")
                .font(.bodyMedium.weight(.medium))
                .foregroundStyle(Color.textSecondary)

            Button {
                activeSheet = .addLink(defaultType: .link)
            } label: {
                Text("Link Ekle")
                    .font(.bodyMedium.weight(.medium))
                    .foregroundStyle(.white)
                    .padding(.horizontal, 20)
                    .padding(.vertical, 10)
                    .background(Color.brand)
                    .clipShape(RoundedRectangle(cornerRadius: Radius.sm))
            }
        }
        .frame(maxWidth: .infinity)
        .padding(.vertical, Spacing.xxl)
    }

    private func linkRow(_ link: TiklaLink) -> some View {
        HStack(spacing: 0) {
            // Edit tap area
            Button {
                activeSheet = .editLink(link)
            } label: {
                HStack(spacing: Spacing.md) {
                    Group {
                        if let thumb = link.thumbnailUrl, let thumbUrl = ImageURL.variant(thumb, .sm), !thumb.isEmpty {
                            ZStack {
                                AsyncImage(url: thumbUrl) { image in
                                    image.resizable().aspectRatio(contentMode: .fill)
                                } placeholder: {
                                    Color.bgTertiary
                                }
                                .frame(width: 32, height: 32)
                                .clipShape(RoundedRectangle(cornerRadius: 8))

                                if link.type == .youtube {
                                    Image(systemName: "play.fill")
                                        .font(.system(size: 10))
                                        .foregroundStyle(.white)
                                        .shadow(color: .black.opacity(0.3), radius: 1)
                                }
                            }
                            .opacity(link.isActive ? 1 : 0.5)
                        } else if let platform = platformForLink(link) {
                            SocialIconImage(platform: platform, size: 32)
                                .frame(width: 32, height: 32)
                                .background(link.isActive ? Color(hex: platform.color).opacity(0.15) : Color.bgTertiary)
                                .clipShape(RoundedRectangle(cornerRadius: 8))
                                .opacity(link.isActive ? 1 : 0.5)
                        } else {
                            Image(systemName: link.type.systemIcon)
                                .font(.bodyMedium)
                                .foregroundStyle(link.isActive ? Color.brand : Color.textTertiary)
                                .frame(width: 32, height: 32)
                                .background(link.isActive ? Color.brand.opacity(0.1) : Color.bgTertiary)
                                .clipShape(RoundedRectangle(cornerRadius: 8))
                        }
                    }

                    VStack(alignment: .leading, spacing: 2) {
                        Text(link.title)
                            .font(.titleSmall)
                            .foregroundStyle(link.isActive ? Color.textPrimary : Color.textTertiary)
                            .lineLimit(1)

                        if let url = link.url, url != "#" {
                            Text(url.replacingOccurrences(of: "https://", with: "").prefix(40))
                                .font(.bodySmall)
                                .foregroundStyle(Color.textTertiary)
                                .lineLimit(1)
                        }
                    }

                    Spacer()
                }
            }
            .buttonStyle(.plain)

            // Inline active toggle
            Toggle(isOn: Binding(
                get: { link.isActive },
                set: { _ in toggleLinkActive(link) }
            )) {
                EmptyView()
            }
            .toggleStyle(.switch)
            .tint(Color.brand)
            .labelsHidden()
            .scaleEffect(0.8)
            .accessibilityLabel(link.isActive ? "Pasife al" : "Aktif et")
        }
        .padding(.horizontal, Spacing.md)
        .padding(.vertical, Spacing.md)
        .accessibilityHint("Düzenlemek için dokunun, silmek için sola kaydırın")
    }

    // MARK: - Reorderable Links (List-based for .onMove support)

    private var reorderableLinksView: some View {
        List {
            ForEach(regularLinks) { link in
                linkRow(link)
                    .listRowInsets(EdgeInsets(top: Spacing.xs, leading: 0, bottom: Spacing.xs, trailing: 0))
                    .listRowBackground(
                        Color.bgSecondary.opacity(0.8)
                            .clipShape(RoundedRectangle(cornerRadius: Radius.md))
                            .padding(.vertical, 2)
                    )
                    .listRowSeparator(.hidden)
                    .contextMenu {
                        Button {
                            activeSheet = .editLink(link)
                        } label: {
                            Label("Düzenle", systemImage: "pencil")
                        }

                        Button {
                            toggleLinkActive(link)
                        } label: {
                            Label(
                                link.isActive ? "Pasife Al" : "Aktif Et",
                                systemImage: link.isActive ? "eye.slash" : "eye"
                            )
                        }

                        Divider()

                        Button(role: .destructive) {
                            linkToDelete = link
                        } label: {
                            Label("Sil", systemImage: "trash")
                        }
                    }
            }
            .onMove { from, to in
                moveLinks(from: from, to: to)
            }
        }
        .listStyle(.plain)
        .scrollContentBackground(.hidden)
        .scrollDisabled(true)
        .environment(\.editMode, .constant(.active))
        .frame(minHeight: CGFloat(regularLinks.count) * 80)
    }

    // MARK: - Link Reorder

    private func moveLinks(from source: IndexSet, to destination: Int) {
        // Get indices within regularLinks, map back to links array
        var reordered = regularLinks
        reordered.move(fromOffsets: source, toOffset: destination)

        // Update links array: replace regular links portion with reordered, keep shop products
        let shops = links.filter { $0.type == .shopProduct }
        links = reordered + shops

        // Sync with backend
        Task {
            struct ReorderItem: Encodable {
                let id: String
                let position: Int
            }
            struct ReorderBody: Encodable {
                let pageId: String?
                let items: [ReorderItem]
            }
            let items = reordered.enumerated().map { (index, link) in
                ReorderItem(id: link.id, position: index)
            }
            #if DEBUG
            do {
                let jsonData = try JSONEncoder().encode(ReorderBody(pageId: page.id, items: items))
                if let jsonStr = String(data: jsonData, encoding: .utf8) {
                    print("[PageEditor] Reorder payload: \(jsonStr)")
                }
            } catch {
                print("[PageEditor] Failed to encode reorder payload: \(error)")
            }
            #endif
            do {
                try await APIClient.shared.put(.reorderLinks, body: ReorderBody(pageId: page.id, items: items))
                Haptics.success()
                toast = Toast(message: "Sıralama tamam!", type: .success)
            } catch {
                Haptics.error()
                toast = Toast(message: "Sıralama kaydedilemedi. Tekrar deneyin.", type: .error)
                #if DEBUG
                print("[PageEditor] Reorder failed: \(error)")
                #endif
            }
        }
    }

    // MARK: - Link Toggle Active

    private func toggleLinkActive(_ link: TiklaLink) {
        guard let idx = links.firstIndex(where: { $0.id == link.id }) else { return }
        links[idx].isActive.toggle()
        Haptics.tap()

        Task {
            struct ToggleBody: Encodable { let isActive: Bool }
            struct LinkResponse: Decodable { let link: TiklaLink }
            do {
                let response: LinkResponse = try await APIClient.shared.patch(
                    .updateLink(id: link.id),
                    body: ToggleBody(isActive: links[idx].isActive)
                )
                if let updatedIdx = links.firstIndex(where: { $0.id == response.link.id }) {
                    links[updatedIdx] = response.link
                }
            } catch {
                // Revert on failure
                if let revertIdx = links.firstIndex(where: { $0.id == link.id }) {
                    links[revertIdx].isActive.toggle()
                }
                toast = Toast(message: "Link güncellenemedi. Tekrar deneyin.", type: .error)
            }
        }
    }

    // MARK: - Link Delete with Undo

    private func deleteLink(_ link: TiklaLink) {
        // Save snapshot for undo
        let snapshot = links

        // Optimistic remove
        withAnimation(.spring(duration: 0.25)) {
            links.removeAll { $0.id == link.id }
        }
        Haptics.tap()

        // Cancel any previous pending delete
        pendingDeleteTask?.cancel()

        pendingDeleteId = link.id

        // Schedule actual API delete after 5 seconds
        pendingDeleteTask = Task {
            try? await Task.sleep(for: .seconds(5))
            guard !Task.isCancelled, pendingDeleteId == link.id else { return }
            pendingDeleteId = nil
            do {
                try await APIClient.shared.delete(.deleteLink(id: link.id))
            } catch {
                // Restore on failure
                await MainActor.run {
                    links = snapshot
                    Haptics.error()
                    toast = Toast(message: "Link silinemedi. Tekrar deneyin.", type: .error)
                }
            }
        }

        // Show undo toast
        toast = Toast(
            message: "\(link.title) silindi",
            type: .info,
            action: .init(label: "Geri Al") {
                pendingDeleteTask?.cancel()
                pendingDeleteTask = nil
                pendingDeleteId = nil
                withAnimation(.spring(duration: 0.25)) {
                    links = snapshot
                }
                Haptics.tap()
            }
        )
    }

    // MARK: - Data

    private func loadPageData() async {
        displayName = page.displayName ?? page.title
        bio = page.bio ?? ""
        title = page.title
        avatarUrl = page.avatarUrl
        profileVideoUrl = page.profileVideoUrl
        socialIcons = page.socialIcons ?? []
        // Brief yield to prevent onChange firing during initial state setup
        try? await Task.sleep(for: .milliseconds(50))
        isLoaded = true
    }

    private func loadLinks() async {
        isLoadingLinks = true
        defer { isLoadingLinks = false }
        do {
            links = try await APIClient.shared.get(
                .getPageLinks(pageId: page.id)
            )
        } catch {
            #if DEBUG
            print("[PageEditor] Failed to load links: \(error)")
            #endif
        }
    }

    /// Schedule an auto-save after 1.5 seconds of inactivity.
    private func scheduleAutoSave() {
        guard isLoaded else { return }
        autoSaveTask?.cancel()
        autoSaveTask = Task {
            try? await Task.sleep(for: .seconds(1.5))
            guard !Task.isCancelled else { return }
            await saveProfile()
        }
    }

    private func saveProfile() async {
        isSaving = true
        defer { isSaving = false }

        struct UpdateBody: Encodable {
            let title: String
            let displayName: String
            let bio: String
            let avatarUrl: String?
            let profileVideoUrl: String?
            let socialIcons: [SocialIcon]
        }

        do {
            let updated: Page = try await APIClient.shared.patch(
                .updatePage(id: page.id),
                body: UpdateBody(
                    title: title,
                    displayName: displayName,
                    bio: bio,
                    avatarUrl: avatarUrl,
                    profileVideoUrl: profileVideoUrl,
                    socialIcons: socialIcons
                )
            )
            onUpdate?(updated)
        } catch {
            toast = Toast(message: "Profil kaydedilemedi. Tekrar deneyin.", type: .error)
        }
    }

    // MARK: - Page Completion

    private struct CompletionStep {
        let label: String
        let icon: String
        let done: Bool
    }

    private var pageCompletionSteps: [CompletionStep] {
        [
            CompletionStep(label: "Profil fotoğrafı ekle", icon: "camera", done: avatarUrl != nil && !(avatarUrl?.isEmpty ?? true)),
            CompletionStep(label: "Kendini tanıt", icon: "text.alignleft", done: !bio.isEmpty),
            CompletionStep(label: "İlk linkini ekle", icon: "link", done: !links.isEmpty),
            CompletionStep(label: "Sosyal hesaplarını bağla", icon: "person.2", done: !socialIcons.isEmpty),
            CompletionStep(label: "Bir tema seç", icon: "paintbrush", done: page.themeId != nil),
        ]
    }

    private func pageCompletionCard(steps: [CompletionStep], done: Int, total: Int) -> some View {
        VStack(alignment: .leading, spacing: Spacing.md) {
            HStack {
                Image(systemName: "sparkles")
                    .foregroundStyle(Color.brand)
                Text("Sayfanı Tamamla")
                    .font(.titleSmall)
                    .foregroundStyle(Color.textPrimary)

                Spacer()

                Text("\(done)/\(total)")
                    .font(.monoSmall)
                    .foregroundStyle(Color.brand)

                Button {
                    withAnimation { completionDismissed = true }
                } label: {
                    Image(systemName: "xmark")
                        .font(.iconSmall)
                        .foregroundStyle(Color.textTertiary)
                        .minTouchTarget()
                }
                .accessibilityLabel("Kapat")
            }

            ZStack(alignment: .leading) {
                RoundedRectangle(cornerRadius: 3).fill(Color.bgTertiary).frame(height: 6)
                RoundedRectangle(cornerRadius: 3).fill(Color.brand)
                    .frame(height: 6)
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .scaleEffect(x: Double(done) / Double(total), anchor: .leading)
            }
            .frame(height: 6)

            ForEach(Array(steps.enumerated()), id: \.offset) { _, step in
                HStack(spacing: Spacing.sm) {
                    Image(systemName: step.done ? "checkmark.circle.fill" : "circle")
                        .foregroundStyle(step.done ? Color.success : Color.textTertiary)
                        .font(.bodyLarge)
                    Text(step.label)
                        .font(.bodySmall)
                        .foregroundStyle(step.done ? Color.textTertiary : Color.textPrimary)
                        .strikethrough(step.done)
                }
            }
        }
        .padding(Spacing.lg)
        .background(Color.bgSecondary)
        .overlay {
            RoundedRectangle(cornerRadius: Radius.lg)
                .stroke(Color.brand.opacity(0.15), lineWidth: 1)
        }
        .clipShape(RoundedRectangle(cornerRadius: Radius.lg))
    }
}

// MARK: - Change Slug Sheet

struct ChangeSlugSheet: View {
    @Environment(\.dismiss) private var dismiss
    let page: Page
    var onUpdate: (String) -> Void

    @State private var newSlug: String = ""
    @State private var isChecking = false
    @State private var isSaving = false
    @State private var isAvailable: Bool?
    @State private var error: String?
    @State private var checkTask: Task<Void, Never>?

    var body: some View {
        NavigationStack {
            VStack(alignment: .leading, spacing: Spacing.lg) {
                Text("Sayfa URL'sini değiştir")
                    .font(.titleSmall)
                    .foregroundStyle(Color.textPrimary)

                VStack(alignment: .leading, spacing: 6) {
                    HStack(spacing: 0) {
                        Text("tikla.to/")
                            .font(.mono)
                            .foregroundStyle(Color.textTertiary)

                        TextField("yeni-url", text: $newSlug)
                            .font(.mono)
                            .textInputAutocapitalization(.never)
                            .autocorrectionDisabled()
                            .onChange(of: newSlug) { _, _ in
                                isAvailable = nil
                                error = nil
                                scheduleCheck()
                            }
                    }
                    .padding(Spacing.md)
                    .background(Color.bgTertiary.opacity(0.5))
                    .clipShape(RoundedRectangle(cornerRadius: Radius.md))

                    // Status
                    if isChecking {
                        HStack(spacing: 6) {
                            ProgressView().scaleEffect(0.7)
                            Text("Kontrol ediliyor...")
                                .font(.bodySmall)
                                .foregroundStyle(Color.textTertiary)
                        }
                    } else if let available = isAvailable {
                        HStack(spacing: 6) {
                            Image(systemName: available ? "checkmark.circle.fill" : "xmark.circle.fill")
                                .foregroundStyle(available ? Color.success : Color.error)
                            Text(available ? "Bu URL kullanılabilir" : (error ?? "Bu URL zaten alınmış"))
                                .font(.bodySmall)
                                .foregroundStyle(available ? Color.success : Color.error)
                        }
                    }

                    if let error {
                        Text(error)
                            .font(.bodySmall)
                            .foregroundStyle(Color.error)
                    }
                }

                Text("Mevcut: tikla.to/\(page.slug)")
                    .font(.bodySmall)
                    .foregroundStyle(Color.textTertiary)

                Spacer()

                TiklaButton(title: isSaving ? "Kaydediliyor..." : "Kaydet", size: .md) {
                    Task { await saveSlug() }
                }
                .disabled(newSlug.isEmpty || isAvailable != true || isSaving)
            }
            .padding()
            .background(Color.bgPrimary)
            .navigationTitle("URL Değiştir")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("İptal") { dismiss() }
                }
            }
            .onAppear { newSlug = page.slug }
        }
    }

    /// Auto-check availability after 0.6s of no typing
    private func scheduleCheck() {
        checkTask?.cancel()
        guard !newSlug.isEmpty, newSlug != page.slug else { return }
        checkTask = Task {
            try? await Task.sleep(for: .seconds(0.6))
            guard !Task.isCancelled else { return }
            await checkAvailability()
        }
    }

    private func checkAvailability() async {
        isChecking = true
        defer { isChecking = false }

        do {
            struct CheckResponse: Decodable {
                let available: Bool
                let error: String?
            }
            let response: CheckResponse = try await APIClient.shared.get(
                .onboardingCheckUsername,
                query: ["username": newSlug, "mode": "slug", "pageId": page.id]
            )
            isAvailable = response.available
            if !response.available, let reason = response.error {
                self.error = reason
            }
        } catch {
            self.error = "Bağlantı hatası. Tekrar deneyin."
        }
    }

    private func saveSlug() async {
        isSaving = true
        defer { isSaving = false }

        struct SlugBody: Encodable { let slug: String }
        do {
            let _: Page = try await APIClient.shared.patch(
                .updatePage(id: page.id),
                body: SlugBody(slug: newSlug)
            )
            onUpdate(newSlug)
            dismiss()
        } catch let apiError as APIError {
            error = apiError.errorDescription
        } catch {
            self.error = "URL kaydedilemedi. Tekrar deneyin."
        }
    }
}
