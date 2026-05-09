import SwiftUI

struct DeepLinkSettingsView: View {
    @Environment(AppState.self) private var appState
    @State private var deeplinks: [Deeplink] = []
    @State private var isLoading = true
    @State private var bannerEnabled = false
    @State private var showCreate = false
    @State private var error: String?
    @State private var toast: Toast?

    var body: some View {
        ScrollView {
            VStack(spacing: 0) {
                // Deep links list
                Group {
                    if isLoading {
                        ProgressView()
                            .frame(maxWidth: .infinity, minHeight: 100)
                    } else if deeplinks.isEmpty {
                        emptyState
                    } else {
                        deeplinksList
                    }
                }

                // Create button
                createSection
                    .padding(.top, Spacing.lg)

                // Banner setting
                bannerSection
                    .padding(.top, Spacing.xxl)

                // Info
                infoSection
                    .padding(.top, Spacing.xxl)
            }
            .padding(.horizontal, Spacing.lg)
            .padding(.top, Spacing.md)
            .padding(.bottom, Spacing.xl)
        }
        .background(Color.bgPrimary)
        .navigationTitle("Deep Links")
        .navigationBarTitleDisplayMode(.inline)
        .toast($toast)
        .task {
            if let page = appState.mainPage {
                bannerEnabled = page.deeplinkBannerEnabled ?? false
            }
            await loadDeeplinks()
        }
        .sheet(isPresented: $showCreate) {
            CreateDeeplinkSheet { newLink in
                deeplinks.insert(newLink, at: 0)
            }
        }
    }

    // MARK: - Create Section

    private var createSection: some View {
        Button {
            showCreate = true
        } label: {
            HStack(spacing: Spacing.sm) {
                Image(systemName: "plus")
                    .font(.bodyMedium.weight(.semibold))
                Text("Yeni Deep Link")
                    .font(.bodyMedium.weight(.semibold))
            }
            .foregroundStyle(Color.brand)
            .frame(maxWidth: .infinity)
            .padding(.vertical, Spacing.md)
            .background(Color.brand.opacity(0.1))
            .clipShape(RoundedRectangle(cornerRadius: Radius.md))
            .overlay {
                RoundedRectangle(cornerRadius: Radius.md)
                    .stroke(Color.brand.opacity(0.2), lineWidth: 1)
            }
        }
    }

    // MARK: - Empty State

    private var emptyState: some View {
        VStack(spacing: Spacing.md) {
            Image(systemName: "bolt.slash")
                .font(.iconHero)
                .foregroundStyle(Color.textTertiary)
            Text("Henüz deep link oluşturmadın")
                .font(.bodyMedium)
                .foregroundStyle(Color.textTertiary)
            Text("Herhangi bir URL'i kısaltıp deep link'li hale getir")
                .font(.bodySmall)
                .foregroundStyle(Color.textTertiary)
        }
        .frame(maxWidth: .infinity)
        .padding(.vertical, Spacing.xxl)
    }

    // MARK: - Links List

    private var deeplinksList: some View {
        VStack(alignment: .leading, spacing: Spacing.md) {
            HStack {
                Text("Deep Linklerim")
                    .font(.sectionHeader)
                    .foregroundStyle(Color.textTertiary)
                    .textCase(.uppercase)
                    .tracking(0.5)
                Spacer()
                Text("\(deeplinks.count) link")
                    .font(.bodySmall)
                    .foregroundStyle(Color.textTertiary)
            }

            ForEach(deeplinks) { link in
                deeplinkRow(link)
            }
        }
    }

    private func deeplinkRow(_ link: Deeplink) -> some View {
        VStack(alignment: .leading, spacing: 0) {
            // Content
            HStack(spacing: Spacing.md) {
                Image(systemName: platformIcon(link.platform))
                    .font(.bodyMedium)
                    .foregroundStyle(Color.brand)
                    .frame(width: 36, height: 36)
                    .background(Color.brand.opacity(0.1))
                    .clipShape(RoundedRectangle(cornerRadius: Radius.sm))

                VStack(alignment: .leading, spacing: 3) {
                    Text(link.title ?? link.originalUrl)
                        .font(.titleSmall)
                        .foregroundStyle(Color.textPrimary)
                        .lineLimit(1)

                    Text(link.shortUrl)
                        .font(.mono)
                        .foregroundStyle(Color.brand)
                        .lineLimit(1)

                    Text(link.originalUrl)
                        .font(.caption)
                        .foregroundStyle(Color.textTertiary)
                        .lineLimit(1)
                }

                Spacer()

                if let clicks = link.clickCount, clicks > 0 {
                    VStack(spacing: 2) {
                        Text("\(clicks)")
                            .font(.system(.body, design: .rounded).weight(.bold))
                            .foregroundStyle(Color.textPrimary)
                        Text("tıklama")
                            .font(.caption)
                            .foregroundStyle(Color.textTertiary)
                    }
                }
            }
            .padding(Spacing.lg)

            // Divider
            Rectangle()
                .fill(Color.borderDefault)
                .frame(height: 0.5)
                .padding(.horizontal, Spacing.lg)

            // Actions
            HStack {
                Button {
                    UIPasteboard.general.string = "https://\(link.shortUrl)"
                    Haptics.success()
                    toast = Toast(message: "Link kopyalandı", type: .success)
                } label: {
                    Label("Kopyala", systemImage: "doc.on.doc")
                        .font(.bodySmall)
                        .foregroundStyle(Color.brand)
                }

                Spacer()

                Button {
                    Task { await deleteDeeplink(link) }
                } label: {
                    Label("Sil", systemImage: "trash")
                        .font(.bodySmall)
                        .foregroundStyle(Color.error)
                }
            }
            .padding(.horizontal, Spacing.lg)
            .padding(.vertical, Spacing.md)
        }
        .liquidGlass(fallback: Color.bgSecondary, in: RoundedRectangle(cornerRadius: Radius.lg))
        .clipShape(RoundedRectangle(cornerRadius: Radius.lg))
    }

    // MARK: - Banner Section

    private var bannerSection: some View {
        VStack(alignment: .leading, spacing: Spacing.md) {
            Text("Ayarlar")
                .font(.sectionHeader)
                .foregroundStyle(Color.textTertiary)
                .textCase(.uppercase)
                .tracking(0.5)

            HStack(spacing: Spacing.md) {
                Image(systemName: "arrow.up.forward.app")
                    .foregroundStyle(Color.brand)
                    .font(.titleMedium)

                VStack(alignment: .leading, spacing: 2) {
                    Text("Deep Link Banner")
                        .font(.titleSmall)
                        .foregroundStyle(Color.textPrimary)
                    Text("Ziyaretçilere uygulamada açmayı öneren banner")
                        .font(.bodySmall)
                        .foregroundStyle(Color.textTertiary)
                }

                Spacer()

                Toggle("", isOn: $bannerEnabled)
                    .labelsHidden()
                    .onChange(of: bannerEnabled) { _, newValue in
                        Task { await saveBannerSetting(newValue) }
                    }
            }
            .padding(Spacing.lg)
            .liquidGlass(fallback: Color.bgSecondary, in: RoundedRectangle(cornerRadius: Radius.lg))
            .clipShape(RoundedRectangle(cornerRadius: Radius.lg))
        }
    }

    // MARK: - Info Section

    private var infoSection: some View {
        VStack(alignment: .leading, spacing: Spacing.md) {
            Text("Nasıl Çalışır?")
                .font(.sectionHeader)
                .foregroundStyle(Color.textTertiary)
                .textCase(.uppercase)
                .tracking(0.5)

            VStack(alignment: .leading, spacing: Spacing.md) {
                infoRow(icon: "link.badge.plus", text: "Herhangi bir URL'den deep link oluştur")
                infoRow(icon: "iphone", text: "Instagram, TikTok, YouTube gibi uygulamalarda doğrudan açılır")
                infoRow(icon: "chart.bar", text: "Tıklama istatistikleri takip edilir")
                infoRow(icon: "arrow.triangle.branch", text: "Uygulama bulunamazsa web'de açar")
            }
            .padding(Spacing.lg)
            .liquidGlass(fallback: Color.bgSecondary, in: RoundedRectangle(cornerRadius: Radius.lg))
            .clipShape(RoundedRectangle(cornerRadius: Radius.lg))
        }
    }

    private func infoRow(icon: String, text: String) -> some View {
        HStack(alignment: .top, spacing: Spacing.sm) {
            Image(systemName: icon)
                .foregroundStyle(Color.textTertiary)
                .frame(width: 20)
            Text(text)
                .font(.bodySmall)
                .foregroundStyle(Color.textSecondary)
        }
    }

    private func platformIcon(_ platform: String?) -> String {
        switch platform {
        case "instagram": return "camera"
        case "tiktok": return "music.note"
        case "youtube": return "play.rectangle"
        case "twitter", "x": return "at"
        case "spotify": return "music.note.list"
        case "facebook": return "person.2"
        default: return "link"
        }
    }

    // MARK: - API

    private func loadDeeplinks() async {
        isLoading = true
        defer { isLoading = false }

        do {
            let response: DeeplinksResponse = try await APIClient.shared.get(.listDeepLinks)
            deeplinks = response.deeplinks
        } catch {
            #if DEBUG
            print("[DeepLinks] Failed to load: \(error)")
            #endif
        }
    }

    private func deleteDeeplink(_ link: Deeplink) async {
        do {
            try await APIClient.shared.delete(.deleteDeepLink(id: link.id))
            deeplinks.removeAll { $0.id == link.id }
            toast = Toast(message: "Deep link silindi", type: .success)
        } catch {
            toast = Toast(message: "Silinemedi", type: .error)
        }
    }

    private func saveBannerSetting(_ enabled: Bool) async {
        struct BannerBody: Encodable { let deeplinkBannerEnabled: Bool }
        do {
            let _: Profile = try await APIClient.shared.patch(.updateAppearance, body: BannerBody(deeplinkBannerEnabled: enabled))
            toast = Toast(message: enabled ? "Banner etkinleştirildi" : "Banner devre dışı", type: .success)
        } catch {
            self.error = "Ayar kaydedilemedi."
        }
    }
}

// MARK: - Create Deep Link Sheet

struct CreateDeeplinkSheet: View {
    @Environment(\.dismiss) private var dismiss
    @State private var url: String = ""
    @State private var title: String = ""
    @State private var isCreating = false
    @State private var error: String?
    var onCreate: (Deeplink) -> Void

    var body: some View {
        NavigationStack {
            VStack(alignment: .leading, spacing: Spacing.lg) {
                // URL input
                VStack(alignment: .leading, spacing: Spacing.sm) {
                    Text("URL")
                        .font(.titleSmall)
                        .foregroundStyle(Color.textPrimary)

                    TextField("https://instagram.com/kullaniciadi", text: $url)
                        .font(.bodyMedium)
                        .textInputAutocapitalization(.never)
                        .keyboardType(.URL)
                        .autocorrectionDisabled()
                        .padding(Spacing.md)
                        .background(Color.bgTertiary.opacity(0.5))
                        .clipShape(RoundedRectangle(cornerRadius: Radius.md))
                }

                // Title input (optional)
                VStack(alignment: .leading, spacing: Spacing.sm) {
                    HStack(spacing: Spacing.xs) {
                        Text("Başlık")
                            .font(.titleSmall)
                            .foregroundStyle(Color.textPrimary)
                        Text("(opsiyonel)")
                            .font(.bodySmall)
                            .foregroundStyle(Color.textTertiary)
                    }

                    TextField("Instagram Profilim", text: $title)
                        .font(.bodyMedium)
                        .padding(Spacing.md)
                        .background(Color.bgTertiary.opacity(0.5))
                        .clipShape(RoundedRectangle(cornerRadius: Radius.md))
                }

                // Info
                Text("Platform otomatik algılanır. Oluşturulan link tikla.to/dl/... formatında olacak.")
                    .font(.bodySmall)
                    .foregroundStyle(Color.textTertiary)

                if let error {
                    Text(error)
                        .font(.bodySmall)
                        .foregroundStyle(Color.error)
                }

                Spacer()

                TiklaButton(
                    title: isCreating ? "Oluşturuluyor..." : "Deep Link Oluştur",
                    icon: "bolt.fill"
                ) {
                    Task { await create() }
                }
                .disabled(url.isEmpty || isCreating)
            }
            .padding()
            .background(Color.bgPrimary)
            .navigationTitle("Deep Link Oluştur")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button {
                        dismiss()
                    } label: {
                        Text("İptal")
                            .foregroundStyle(Color.textSecondary)
                    }
                }
            }
            .scrollDismissesKeyboard(.interactively)
        }
    }

    private func create() async {
        isCreating = true
        defer { isCreating = false }
        error = nil

        // Ensure URL has scheme
        var finalUrl = url.trimmingCharacters(in: .whitespacesAndNewlines)
        if !finalUrl.hasPrefix("http://") && !finalUrl.hasPrefix("https://") {
            finalUrl = "https://\(finalUrl)"
        }

        struct CreateBody: Encodable {
            let originalUrl: String
            let title: String?
        }

        struct CreateResponse: Decodable {
            let deeplink: Deeplink
        }

        do {
            let response: CreateResponse = try await APIClient.shared.post(
                .createDeepLink,
                body: CreateBody(
                    originalUrl: finalUrl,
                    title: title.isEmpty ? nil : title
                )
            )
            onCreate(response.deeplink)
            dismiss()
        } catch let apiError as APIError {
            error = apiError.errorDescription
        } catch {
            self.error = "Deep link oluşturulamadı."
        }
    }
}
