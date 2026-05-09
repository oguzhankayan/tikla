import SwiftUI

@MainActor
@Observable
final class AIProfileViewModel {
    var description: String = ""
    var socialLinks: String = ""
    var isGenerating = false
    var generatedBio: String?
    var generatedDisplayName: String?
    var generatedTheme: String?
    var generatedLinks: [[String: String]] = []
    var generatedSocialIcons: [[String: String]] = []
    var error: String?
    var hasResult = false

    private(set) var loadingPhaseIndex: Int = 0

    static let loadingPhases = [
        "Düşünüyor...",
        "Profilin analiz ediliyor...",
        "Bio yazılıyor...",
        "Linkler düzenleniyor...",
        "Tema seçiliyor...",
        "Optimize ediliyor...",
        "Son rötuşlar yapılıyor...",
    ]

    func generate() async {
        guard !description.isEmpty else { return }
        isGenerating = true
        loadingPhaseIndex = 0
        error = nil

        struct GenerateBody: Encodable {
            let prompt: String
            let socialLinks: [String]?
        }

        struct GenerateResponse: Decodable {
            struct Profile: Decodable {
                struct ThemeResult: Decodable {
                    let themeId: String
                }
                let bio: String?
                let displayName: String?
                let theme: ThemeResult?
                let links: [[String: String]]?
                let socialIcons: [[String: String]]?
            }
            let profile: Profile
        }

        let socialLinkArray = socialLinks
            .split(separator: "\n", omittingEmptySubsequences: true)
            .map { $0.trimmingCharacters(in: .whitespaces) }
            .filter { !$0.isEmpty }

        // Run API call and minimum wait in parallel
        let body = GenerateBody(
            prompt: description,
            socialLinks: socialLinkArray.isEmpty ? nil : socialLinkArray
        )

        async let apiResult: Result<GenerateResponse, Error> = withCheckedContinuation { continuation in
            Task {
                do {
                    let r: GenerateResponse = try await APIClient.shared.post(.generateProfile, body: body)
                    continuation.resume(returning: .success(r))
                } catch {
                    continuation.resume(returning: .failure(error))
                }
            }
        }

        async let minimumWait: Void = withCheckedContinuation { continuation in
            Task {
                try? await Task.sleep(for: .seconds(7.5))
                continuation.resume()
            }
        }

        let (result, _) = await (apiResult, minimumWait)

        switch result {
        case .success(let response):
            generatedBio = response.profile.bio
            generatedDisplayName = response.profile.displayName
            generatedTheme = response.profile.theme?.themeId
            generatedLinks = response.profile.links ?? []
            generatedSocialIcons = response.profile.socialIcons ?? []
            hasResult = true
        case .failure(let err):
            if let apiError = err as? APIError {
                error = apiError.errorDescription
            } else {
                error = "Profil oluşturulamadı. Tekrar deneyin."
            }
        }

        isGenerating = false
    }

    func advanceLoadingPhase() {
        let phases = Self.loadingPhases
        loadingPhaseIndex = (loadingPhaseIndex + 1) % phases.count
    }
}

struct AIProfileView: View {
    @Environment(\.dismiss) private var dismiss
    @Environment(AppState.self) private var appState
    @State private var viewModel = AIProfileViewModel()
    var page: Page?
    var onApply: ((Page) -> Void)?
    @State private var applyBio = true
    @State private var applyName = true
    @State private var applyTheme = true
    @State private var applyLinks = true
    @State private var isSaving = false
    @State private var showRegenConfirm = false
    @State private var showWipeConfirm = false
    @State private var toast: Toast?
    @State private var phaseTask: Task<Void, Never>?

    private var remainingGenerations: Int {
        guard let user = appState.currentUser else { return 0 }
        if user.effectivePlan != .free { return 999 }
        return max(0, 1 - (user.aiProfileGenerations ?? 0))
    }

    /// Page has existing content that would be overwritten
    private var pageHasContent: Bool {
        guard let p = page else { return false }
        let hasBio = !(p.bio ?? "").isEmpty
        let hasName = !(p.displayName ?? "").isEmpty
        return hasBio || hasName
    }

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: Spacing.xl) {
                    if !viewModel.hasResult {
                        inputView
                    } else {
                        resultView
                    }
                }
                .padding(Spacing.xl)
            }
            .background(Color.bgPrimary)
            .navigationTitle("AI Profil Oluştur")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("Kapat") { dismiss() }
                }
            }
            .scrollDismissesKeyboard(.interactively)
            .toast($toast)
            .alert("Mevcut İçerik Silinecek", isPresented: $showWipeConfirm) {
                Button("Devam Et", role: .destructive) {
                    Task { await applyResults(wipe: true) }
                }
                Button("İptal", role: .cancel) {}
            } message: {
                Text("Sayfanızdaki mevcut içerikler (bio, görünen isim, linkler) silinerek AI önerileriyle değiştirilecek. Onaylıyor musunuz?")
            }
        }
    }

    // MARK: - Input

    private var inputView: some View {
        VStack(alignment: .leading, spacing: Spacing.lg) {
            HStack(spacing: Spacing.md) {
                Image(systemName: "sparkles")
                    .foregroundStyle(Color.brand)
                    .font(.titleLarge)
                    .frame(width: 40, height: 40)
                    .background(Color.brand.opacity(0.15))
                    .clipShape(Circle())

                VStack(alignment: .leading, spacing: 2) {
                    Text("AI ile Profil Oluştur")
                        .font(.titleSmall)
                        .foregroundStyle(Color.textPrimary)
                    Text("Kendini anlat, gerisini bize bırak")
                        .font(.bodySmall)
                        .foregroundStyle(Color.textTertiary)
                }
            }

            if remainingGenerations <= 0 && appState.currentUser?.effectivePlan == .free {
                ProUpgradeBanner(message: "Sınırsız AI profil için planını yükselt")
            }

            VStack(alignment: .leading, spacing: 6) {
                Text("Kendini anlat")
                    .font(.titleSmall)
                    .foregroundStyle(Color.textPrimary)

                TextEditor(text: $viewModel.description)
                    .font(.bodyMedium)
                    .foregroundStyle(Color.textPrimary)
                    .frame(minHeight: 120)
                    .scrollContentBackground(.hidden)
                    .padding(Spacing.md)
                    .background(Color.bgTertiary.opacity(0.5))
                    .clipShape(RoundedRectangle(cornerRadius: Radius.md))
                    .overlay(alignment: .topLeading) {
                        if viewModel.description.isEmpty {
                            Text("Moda içerik üreticisiyim, Instagram ve TikTok'ta paylaşım yapıyorum, e-ticaret affiliate linkleri paylaşıyorum...")
                                .font(.bodyMedium)
                                .foregroundStyle(Color.textTertiary.opacity(0.5))
                                .padding(Spacing.md)
                                .padding(.top, Spacing.md)
                                .allowsHitTesting(false)
                        }
                    }

                Text("\(viewModel.description.count)/500 karakter")
                    .font(.bodySmall)
                    .foregroundStyle(viewModel.description.count > 500 ? Color.error : Color.textTertiary)
            }

            VStack(alignment: .leading, spacing: 6) {
                HStack(spacing: 4) {
                    Text("Sosyal medya linklerin")
                        .font(.titleSmall)
                        .foregroundStyle(Color.textPrimary)
                    Text("(opsiyonel)")
                        .font(.bodySmall)
                        .foregroundStyle(Color.textTertiary)
                }
                TextEditor(text: $viewModel.socialLinks)
                    .font(.bodyMedium)
                    .foregroundStyle(Color.textPrimary)
                    .frame(minHeight: 80)
                    .scrollContentBackground(.hidden)
                    .padding(Spacing.md)
                    .background(Color.bgTertiary.opacity(0.5))
                    .clipShape(RoundedRectangle(cornerRadius: Radius.md))
                    .overlay(alignment: .topLeading) {
                        if viewModel.socialLinks.isEmpty {
                            Text("https://instagram.com/kullaniciadi\nhttps://tiktok.com/@kullaniciadi")
                                .font(.bodyMedium)
                                .foregroundStyle(Color.textTertiary.opacity(0.5))
                                .padding(Spacing.md)
                                .padding(.top, Spacing.md)
                                .allowsHitTesting(false)
                        }
                    }

                Text("Her satıra bir link yapıştır")
                    .font(.bodySmall)
                    .foregroundStyle(Color.textTertiary)
            }

            if let error = viewModel.error {
                Text(error)
                    .font(.bodySmall)
                    .foregroundStyle(Color.error)
            }

            if viewModel.isGenerating {
                generatingButton
            } else {
                TiklaButton(title: "Oluştur", icon: "sparkles") {
                    startGenerate()
                }
                .disabled(viewModel.description.isEmpty || viewModel.description.count > 500 || remainingGenerations <= 0)
            }

            Group {
                if appState.currentUser?.effectivePlan == .free {
                    Text("\(remainingGenerations) kullanım hakkı kaldı")
                        .foregroundStyle(remainingGenerations > 0 ? Color.textTertiary : Color.warning)
                } else {
                    Text("Sınırsız kullanım")
                        .foregroundStyle(Color.textTertiary)
                }
            }
            .font(.bodySmall)
            .frame(maxWidth: .infinity, alignment: .center)
        }
    }

    // MARK: - Generating Button

    private var generatingButton: some View {
        HStack(spacing: Spacing.md) {
            ProgressView()
                .progressViewStyle(.circular)
                .tint(.white)
                .scaleEffect(0.85)

            Text(AIProfileViewModel.loadingPhases[viewModel.loadingPhaseIndex])
                .font(.bodyMedium.weight(.semibold))
                .foregroundStyle(.white)
                .contentTransition(.numericText())
                .animation(.easeInOut(duration: 0.4), value: viewModel.loadingPhaseIndex)
        }
        .frame(maxWidth: .infinity)
        .padding(.vertical, 16)
        .background(Color.brand)
        .clipShape(RoundedRectangle(cornerRadius: Radius.lg))
    }

    private func startGenerate() {
        phaseTask?.cancel()
        phaseTask = Task {
            while !Task.isCancelled {
                try? await Task.sleep(for: .seconds(1.1))
                guard !Task.isCancelled else { break }
                viewModel.advanceLoadingPhase()
            }
        }
        Task {
            await viewModel.generate()
            phaseTask?.cancel()
            phaseTask = nil
            if viewModel.hasResult {
                Haptics.success()
                toast = Toast(message: "Profil önerileri hazır!", type: .success)
            } else if viewModel.error != nil {
                Haptics.error()
                toast = Toast(message: viewModel.error ?? "Profil oluşturulamadı", type: .error)
            }
        }
    }

    // MARK: - Result

    private var resultView: some View {
        VStack(alignment: .leading, spacing: Spacing.lg) {
            Text("AI Önerileri")
                .font(.titleMedium)
                .foregroundStyle(Color.textPrimary)

            if let name = viewModel.generatedDisplayName {
                toggleRow(icon: "person", title: "Görünen İsim", value: name, isOn: $applyName)
            }

            if let bio = viewModel.generatedBio {
                toggleRow(icon: "text.alignleft", title: "Biyografi", value: bio, isOn: $applyBio)
            }

            if let themeId = viewModel.generatedTheme, let theme = ThemePreset.find(themeId) {
                toggleRow(icon: "paintbrush", title: "Tema", value: theme.name, isOn: $applyTheme)
            }

            if !viewModel.generatedLinks.isEmpty {
                VStack(alignment: .leading, spacing: Spacing.sm) {
                    Toggle(isOn: $applyLinks) {
                        Label("Önerilen Linkler (\(viewModel.generatedLinks.count))", systemImage: "link")
                            .font(.titleSmall)
                            .foregroundStyle(Color.textPrimary)
                    }

                    ForEach(Array(viewModel.generatedLinks.enumerated()), id: \.element.description) { _, link in
                        HStack {
                            Text(link["title"] ?? "")
                                .font(.bodySmall)
                                .foregroundStyle(Color.textSecondary)
                            Spacer()
                            Text(link["url"]?.prefix(30) ?? "")
                                .font(.bodySmall)
                                .foregroundStyle(Color.textTertiary)
                        }
                    }
                }
                .padding(Spacing.md)
                .background(Color.bgSecondary)
                .clipShape(RoundedRectangle(cornerRadius: Radius.md))
            }

            TiklaButton(
                title: isSaving ? "Uygulanıyor..." : "Seçilenleri Uygula",
                icon: "checkmark"
            ) {
                if pageHasContent {
                    showWipeConfirm = true
                } else {
                    Task { await applyResults(wipe: false) }
                }
            }
            .disabled(isSaving)

            Button("Tekrar Oluştur") {
                showRegenConfirm = true
            }
            .font(.bodyMedium)
            .foregroundStyle(Color.textTertiary)
            .alert("Tekrar Oluştur", isPresented: $showRegenConfirm) {
                Button("Oluştur", role: .destructive) {
                    viewModel.hasResult = false
                    viewModel.generatedBio = nil
                    viewModel.generatedDisplayName = nil
                    viewModel.generatedTheme = nil
                    viewModel.generatedLinks = []
                }
                Button("İptal", role: .cancel) {}
            } message: {
                Text("Mevcut sonuçlar silinecek. Devam etmek istiyor musun?")
            }
            .frame(maxWidth: .infinity)
        }
    }

    private func toggleRow(icon: String, title: String, value: String, isOn: Binding<Bool>) -> some View {
        VStack(alignment: .leading, spacing: Spacing.sm) {
            Toggle(isOn: isOn) {
                Label(title, systemImage: icon)
                    .font(.titleSmall)
                    .foregroundStyle(Color.textPrimary)
            }
            Text(value)
                .font(.bodySmall)
                .foregroundStyle(Color.textTertiary)
        }
        .padding(Spacing.md)
        .background(Color.bgSecondary)
        .clipShape(RoundedRectangle(cornerRadius: Radius.md))
    }

    // MARK: - Apply

    private func applyResults(wipe: Bool) async {
        isSaving = true
        defer { isSaving = false }

        guard let targetPage = page ?? appState.mainPage else {
            toast = Toast(message: "Sayfa bulunamadı. Tekrar deneyin.", type: .error)
            return
        }

        // Wipe existing links first
        if wipe {
            let existingLinks: [TiklaLink] = (try? await APIClient.shared.get(.getPageLinks(pageId: targetPage.id))) ?? []
            for link in existingLinks {
                try? await APIClient.shared.delete(.deleteLink(id: link.id))
            }
        }

        // Apply bio + display name
        var updateFields: [String: Any] = [:]
        if applyName, let name = viewModel.generatedDisplayName { updateFields["displayName"] = name }
        if applyBio, let bio = viewModel.generatedBio { updateFields["bio"] = bio }

        var updatedPage: Page = targetPage
        if !updateFields.isEmpty {
            do {
                let data = try JSONSerialization.data(withJSONObject: updateFields)
                updatedPage = try await APIClient.shared.patchRaw(.updatePage(id: targetPage.id), data: data)
            } catch {
                #if DEBUG
                print("[AIProfile] Failed to update page fields: \(error)")
                #endif
                toast = Toast(message: "Profil güncellenemedi. Tekrar deneyin.", type: .error)
                return
            }
        }

        // Apply theme
        if applyTheme, let themeId = viewModel.generatedTheme, let theme = ThemePreset.find(themeId) {
            struct ThemeBody: Encodable {
                let themeId: String
                let backgroundColor: String
                let buttonColor: String
                let buttonTextColor: String
                let textColor: String
                let titleColor: String
                let fontFamily: String
                let buttonStyle: String
                let buttonShape: String
            }
            struct AppearanceResponse: Decodable { let profile: Profile }
            do {
                let _: AppearanceResponse = try await APIClient.shared.patch(
                    .updateAppearance,
                    body: ThemeBody(
                        themeId: theme.id,
                        backgroundColor: theme.bg,
                        buttonColor: theme.buttonColor,
                        buttonTextColor: theme.buttonTextColor,
                        textColor: theme.textColor,
                        titleColor: theme.titleColor,
                        fontFamily: theme.fontFamily,
                        buttonStyle: theme.buttonStyle,
                        buttonShape: theme.buttonShape
                    )
                )
            } catch {
                #if DEBUG
                print("[AIProfile] Failed to apply theme: \(error)")
                #endif
            }
        }

        // Create new links
        if applyLinks {
            for link in viewModel.generatedLinks {
                struct LinkBody: Encodable {
                    let pageId: String
                    let title: String
                    let url: String
                    let type: String
                    let isActive: Bool
                }
                do {
                    let _: TiklaLink = try await APIClient.shared.post(
                        .createLink,
                        body: LinkBody(
                            pageId: targetPage.id,
                            title: link["title"] ?? "",
                            url: link["url"] ?? "",
                            type: "link",
                            isActive: true
                        )
                    )
                } catch {
                    #if DEBUG
                    print("[AIProfile] Failed to create link '\(link["title"] ?? "")': \(error)")
                    #endif
                }
            }
        }

        onApply?(updatedPage)

        Haptics.success()
        toast = Toast(message: "Profil AI ile oluşturuldu! ✨ Harika görünüyor!", type: .success)
        try? await Task.sleep(for: .seconds(0.6))
        dismiss()
    }
}
