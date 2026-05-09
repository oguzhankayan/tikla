import SwiftUI

struct MoreMenuView: View {
    @Environment(AuthManager.self) private var authManager
    @Environment(AppState.self) private var appState
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    @State private var showDeleteAccount = false
    @State private var showSignOutConfirm = false
    @State private var isSigningOut = false
    @State private var deleteConfirmText = ""
    @State private var isDeletingAccount = false
    @State private var toast: Toast?
    @State private var showBranding = true
    @State private var brandingLoaded = false
    @State private var appeared = false
    @State private var glowPulse = false

    var body: some View {
        List {
                // Content & Tools
                Section {
                    menuRow(icon: "envelope", title: "Mesajlar", hint: "Gelen mesajları görüntüle") {
                        MessagesView()
                    }
                    menuRow(icon: "at", title: "E-posta Aboneleri", hint: "Abone listesini yönet") {
                        SubscribersView()
                    }

                    if let mainPage = appState.mainPage {
                        menuRow(icon: "qrcode", title: "QR Kod", hint: "Sayfanın QR kodunu oluştur") {
                            QRCodeView(slug: mainPage.slug)
                        }
                    } else {
                        HStack {
                            Label {
                                Text("QR Kod")
                                    .foregroundStyle(Color.textTertiary)
                            } icon: {
                                menuIcon("qrcode", color: .textTertiary)
                            }
                            Spacer()
                            Text("Önce sayfa oluştur")
                                .font(.caption)
                                .foregroundStyle(Color.textTertiary)
                        }
                        .accessibilityLabel("QR Kod")
                        .accessibilityHint("QR kod oluşturmak için önce bir sayfa oluşturun")
                    }
                } header: {
                    sectionHeader("İçerik & Araçlar")
                }
                .listRowBackground(Color.bgSecondary)

                // Settings
                Section {
                    menuRow(icon: "arrow.up.forward.app", title: "Deep Link Ayarları", subtitle: "Sosyal medya linklerin doğrudan uygulamalarda açılsın", hint: "Deep link oluştur ve yönet") {
                        DeepLinkSettingsView()
                    }
                    menuRow(icon: "bell", title: "Bildirim Ayarları", hint: "Push ve e-posta bildirimlerini yönet") {
                        NotificationSettingsView()
                    }

                    HStack {
                        Label {
                            Text("\"Powered by Tıkla\" Göster")
                                .foregroundStyle(Color.textPrimary)
                        } icon: {
                            menuIcon("tag", color: .brand)
                        }
                        Spacer()
                        Toggle("", isOn: $showBranding)
                            .labelsHidden()
                            .disabled(appState.currentUser?.effectivePlan.removeBranding != true)
                            .onChange(of: showBranding) { _, newValue in
                                guard brandingLoaded else { return }
                                Task { await saveBranding(newValue) }
                            }
                    }
                    .accessibilityLabel("Powered by Tıkla göster")
                    .accessibilityHint(appState.currentUser?.effectivePlan.removeBranding == true
                        ? "Profil sayfasındaki markayı gizle veya göster"
                        : "Pro plana yükselterek markayı kaldırabilirsiniz")

                    if appState.currentUser?.effectivePlan.removeBranding != true {
                        ProUpgradeBanner(message: "Markayı kaldırmak için planını yükselt")
                    }
                } header: {
                    sectionHeader("Ayarlar")
                }
                .listRowBackground(Color.bgSecondary)

                // Account & Team
                Section {
                    if let user = appState.currentUser {
                        VStack(alignment: .leading, spacing: Spacing.xs) {
                            Text("E-posta")
                                .font(.bodySmall)
                                .foregroundStyle(Color.textTertiary)
                            Text(user.email)
                                .font(.mono)
                                .foregroundStyle(Color.textPrimary)
                                .lineLimit(1)
                        }
                        .padding(.vertical, Spacing.xs)
                        .accessibilityLabel("E-posta: \(user.email)")

                        NavigationLink {
                            BillingView()
                        } label: {
                            HStack {
                                Text("Plan")
                                    .foregroundStyle(Color.textSecondary)
                                Spacer()
                                PlanBadge(plan: user.effectivePlan)
                            }
                        }
                        .accessibilityHint("Abonelik detaylarını görüntüle")

                        if let domain = user.customDomain, !domain.isEmpty {
                            HStack {
                                Text("Alan Adı")
                                    .foregroundStyle(Color.textSecondary)
                                Spacer()
                                Text(domain)
                                    .font(.mono)
                                    .foregroundStyle(Color.textTertiary)
                            }
                        }
                    }

                    menuRow(icon: "person.2", title: "Ajans / Takım", subtitle: "Takım üyelerini ekle ve birlikte yönet", hint: "Takım üyelerini yönet") {
                        AgencyView()
                    }
                    menuRow(icon: "gift", title: "Davet Programı", subtitle: "Arkadaşlarını davet et, birlikte kazanın", hint: "Arkadaşlarını davet et") {
                        ReferralView()
                    }
                } header: {
                    sectionHeader("Hesap & Takım")
                }
                .listRowBackground(Color.bgSecondary)

                // Support
                Section {
                    menuRow(icon: "questionmark.circle", title: "Yardım & Destek", hint: "Destek talebi oluştur") {
                        SupportListView()
                    }
                } header: {
                    sectionHeader("Destek")
                }
                .listRowBackground(Color.bgSecondary)

                // Danger zone
                Section {
                    Button {
                        showSignOutConfirm = true
                    } label: {
                        HStack {
                            Label {
                                Text("Çıkış Yap")
                                    .foregroundStyle(Color.error)
                            } icon: {
                                Image(systemName: "rectangle.portrait.and.arrow.right")
                                    .font(.iconMedium)
                                    .foregroundStyle(Color.error)
                            }
                            Spacer()
                            if isSigningOut {
                                ProgressView()
                                    .scaleEffect(0.7)
                            }
                        }
                    }
                    .disabled(isSigningOut)
                    .accessibilityHint("Hesabınızdan çıkış yapar")

                    Button {
                        showDeleteAccount = true
                    } label: {
                        Label {
                            Text("Hesabımı Sil")
                                .foregroundStyle(Color.error)
                        } icon: {
                            Image(systemName: "trash")
                                .font(.iconMedium)
                                .foregroundStyle(Color.error)
                        }
                    }
                    .accessibilityHint("Hesabınızı kalıcı olarak siler")
                }
                .listRowBackground(Color.error.opacity(0.05))

                // App version
                Section {
                    HStack {
                        Spacer()
                        Text("Tıkla v\(appVersion)")
                            .font(.caption)
                            .foregroundStyle(Color.textTertiary)
                        Spacer()
                    }
                }
                .listRowBackground(Color.clear)
            }
            .scrollContentBackground(.hidden)
        .ambientGlow(pulse: glowPulse)
        .navigationTitle("Hesap")
        .navigationBarTitleDisplayMode(.inline)
        .alert("Çıkış Yap", isPresented: $showSignOutConfirm) {
            Button("Çıkış Yap", role: .destructive) {
                isSigningOut = true
                Task {
                    await authManager.signOut()
                    isSigningOut = false
                }
            }
            Button("İptal", role: .cancel) {}
        } message: {
            Text("Hesabınızdan çıkış yapmak istediğinize emin misiniz?")
        }
        .sheet(isPresented: $showDeleteAccount) {
            deleteAccountSheet
        }
        .toast($toast)
        .onAppear {
            showBranding = appState.mainPage?.showBranding ?? true
            brandingLoaded = true
            appeared = true
            guard !reduceMotion else { return }
            withAnimation(.easeInOut(duration: 2.5).repeatForever(autoreverses: true)) {
                glowPulse = true
            }
        }
    }

    // MARK: - Components

    private func sectionHeader(_ title: String) -> some View {
        Text(title)
            .font(.sectionHeader)
            .foregroundStyle(Color.textTertiary)
            .textCase(.uppercase)
            .tracking(0.5)
    }

    private func menuIcon(_ systemName: String, color: Color) -> some View {
        Image(systemName: systemName)
            .font(.iconMedium)
            .foregroundStyle(color)
            .frame(width: 28, height: 28)
            .background(color.opacity(0.1))
            .clipShape(RoundedRectangle(cornerRadius: 6))
    }

    private func menuRow<Destination: View>(
        icon: String,
        title: String,
        subtitle: String? = nil,
        hint: String,
        @ViewBuilder destination: () -> Destination
    ) -> some View {
        NavigationLink {
            destination()
        } label: {
            Label {
                VStack(alignment: .leading, spacing: 2) {
                    Text(title)
                        .foregroundStyle(Color.textPrimary)
                    if let subtitle {
                        Text(subtitle)
                            .font(.caption)
                            .foregroundStyle(Color.textTertiary)
                    }
                }
            } icon: {
                menuIcon(icon, color: .brand)
            }
        }
        .accessibilityLabel(title)
        .accessibilityHint(hint)
    }

    // MARK: - App Version

    private var appVersion: String {
        let version = Bundle.main.infoDictionary?["CFBundleShortVersionString"] as? String ?? "1.0"
        let build = Bundle.main.infoDictionary?["CFBundleVersion"] as? String ?? "1"
        return "\(version) (\(build))"
    }

    // MARK: - API

    private func saveBranding(_ show: Bool) async {
        struct BrandingBody: Encodable { let showBranding: Bool }
        do {
            let _: Profile = try await APIClient.shared.patch(.updateAppearance, body: BrandingBody(showBranding: show))
            Haptics.success()
            toast = Toast(message: show ? "Marka gösteriliyor" : "Marka gizlendi", type: .success)
        } catch {
            Haptics.error()
            toast = Toast(message: "Ayar kaydedilemedi", type: .error)
        }
    }

    private var deleteAccountSheet: some View {
        NavigationStack {
            VStack(spacing: Spacing.xl) {
                // Warning icon
                Image(systemName: "exclamationmark.triangle.fill")
                    .font(.system(size: 48))
                    .foregroundStyle(Color.error)

                VStack(spacing: Spacing.sm) {
                    Text("Bu işlem geri alınamaz")
                        .font(.titleMedium)
                        .foregroundStyle(Color.textPrimary)
                    Text("Tüm sayfalarınız, linkleriniz ve verileriniz kalıcı olarak silinecek.")
                        .font(.bodyMedium)
                        .foregroundStyle(Color.textSecondary)
                        .multilineTextAlignment(.center)
                }

                VStack(alignment: .leading, spacing: Spacing.sm) {
                    Text("Onaylamak için **hesabımı sil** yazın")
                        .font(.bodyMedium)
                        .foregroundStyle(Color.textSecondary)

                    TextField("hesabımı sil", text: $deleteConfirmText)
                        .font(.bodyMedium)
                        .textInputAutocapitalization(.never)
                        .autocorrectionDisabled()
                        .padding(Spacing.md)
                        .background(Color.bgTertiary.opacity(0.5))
                        .clipShape(RoundedRectangle(cornerRadius: Radius.md))
                        .overlay {
                            RoundedRectangle(cornerRadius: Radius.md)
                                .stroke(
                                    deleteConfirmText == "hesabımı sil" ? Color.error.opacity(0.5) : Color.borderDefault,
                                    lineWidth: 1
                                )
                        }
                }

                VStack(spacing: Spacing.md) {
                    TiklaButton(
                        title: "Hesabı Sil",
                        variant: .destructive,
                        isLoading: isDeletingAccount,
                        isDisabled: deleteConfirmText != "hesabımı sil"
                    ) {
                        Task { await deleteAccount() }
                    }

                    Button("İptal") {
                        deleteConfirmText = ""
                        showDeleteAccount = false
                    }
                    .font(.bodyMedium)
                    .foregroundStyle(Color.textTertiary)
                }
            }
            .padding(Spacing.xl)
            .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .top)
            .background(Color.bgPrimary)
            .navigationTitle("Hesabını Sil")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("İptal") {
                        deleteConfirmText = ""
                        showDeleteAccount = false
                    }
                }
            }
        }
        .presentationDetents([.medium])
    }

    private func deleteAccount() async {
        isDeletingAccount = true
        defer { isDeletingAccount = false }
        do {
            try await APIClient.shared.delete(.updateSettings)
            deleteConfirmText = ""
            showDeleteAccount = false
            await authManager.signOut()
        } catch let apiError as APIError {
            Haptics.error()
            toast = Toast(message: apiError.errorDescription ?? "Hesap silinemedi.", type: .error)
        } catch {
            Haptics.error()
            toast = Toast(message: "Hesap silinemedi. Lütfen tekrar deneyin.", type: .error)
        }
    }
}
