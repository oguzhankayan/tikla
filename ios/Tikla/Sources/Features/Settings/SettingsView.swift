import SwiftUI

// MARK: - Billing View

struct BillingView: View {
    @Environment(AppState.self) private var appState
    @State private var storeKit = StoreKitManager.shared
    @State private var showPaywall = false
    @State private var isRestoring = false
    @State private var toast: Toast?

    private var hasServerSubscription: Bool {
        guard let user = appState.currentUser else { return false }
        return user.effectivePlan != .free
    }

    var body: some View {
        List {
            if storeKit.isInGracePeriod {
                Section {
                    Button {
                        if let url = URL(string: "https://apps.apple.com/account/subscriptions") {
                            UIApplication.shared.open(url)
                        }
                    } label: {
                        HStack(spacing: Spacing.sm) {
                            Image(systemName: "exclamationmark.triangle.fill")
                                .foregroundStyle(Color.warning)
                            VStack(alignment: .leading, spacing: 2) {
                                Text("Ödeme yöntemi güncellenmeli")
                                    .font(.bodySmall.weight(.semibold))
                                    .foregroundStyle(Color.textPrimary)
                                Text("Ödemen başarısız oldu. Aboneliğini kaybetmemek için ödeme yöntemini güncelle.")
                                    .font(.caption)
                                    .foregroundStyle(Color.textSecondary)
                            }
                            Spacer()
                            Image(systemName: "arrow.up.right")
                                .font(.caption)
                                .foregroundStyle(Color.textTertiary)
                        }
                    }
                }
                .listRowBackground(Color.warning.opacity(0.1))
            }

            if storeKit.isInBillingRetry && !storeKit.isInGracePeriod {
                Section {
                    HStack(spacing: Spacing.sm) {
                        Image(systemName: "arrow.triangle.2.circlepath")
                            .foregroundStyle(Color.warning)
                        Text("Ödeme tekrar deneniyor. Ödeme yöntemini kontrol et.")
                            .font(.bodySmall)
                            .foregroundStyle(Color.textSecondary)
                    }
                }
                .listRowBackground(Color.warning.opacity(0.06))
            }

            Section("Mevcut Plan") {
                if storeKit.hasActiveSubscription || hasServerSubscription {
                    HStack {
                        Text("Durum")
                            .foregroundStyle(Color.textSecondary)
                        Spacer()
                        Text("Aktif")
                            .font(.bodySmall.weight(.semibold))
                            .foregroundStyle(Color.success)
                    }

                    if let user = appState.currentUser {
                        HStack {
                            Text("Plan")
                                .foregroundStyle(Color.textSecondary)
                            Spacer()
                            PlanBadge(plan: user.effectivePlan)
                        }
                    }

                    if storeKit.hasActiveSubscription {
                        Button {
                            if let url = URL(string: "https://apps.apple.com/account/subscriptions") {
                                UIApplication.shared.open(url)
                            }
                        } label: {
                            HStack {
                                Label("Aboneliği Yönet", systemImage: "creditcard")
                                    .foregroundStyle(Color.brand)
                                Spacer()
                                Image(systemName: "arrow.up.right")
                                    .font(.caption)
                                    .foregroundStyle(Color.textTertiary)
                            }
                        }
                        .accessibilityHint("App Store abonelik ayarlarını açar")

                        Text("Aboneliğiniz App Store üzerinden yönetiliyor. Plan değiştirmek veya iptal etmek için \"Aboneliği Yönet\" butonunu kullanın.")
                            .font(.bodySmall)
                            .foregroundStyle(Color.textTertiary)
                    } else {
                        Button {
                            if let url = URL(string: "https://tikla.to/dashboard/billing") {
                                UIApplication.shared.open(url)
                            }
                        } label: {
                            HStack {
                                Label("Aboneliği Yönet", systemImage: "creditcard")
                                    .foregroundStyle(Color.brand)
                                Spacer()
                                Image(systemName: "arrow.up.right")
                                    .font(.caption)
                                    .foregroundStyle(Color.textTertiary)
                            }
                        }
                        .accessibilityHint("Web üzerinden abonelik ayarlarını açar")

                        Text("Aboneliğiniz web üzerinden yönetiliyor. Plan değiştirmek veya iptal etmek için tikla.to hesabınızı ziyaret edin.")
                            .font(.bodySmall)
                            .foregroundStyle(Color.textTertiary)
                    }

                    Button {
                        showPaywall = true
                    } label: {
                        HStack {
                            Label("Planları Karşılaştır", systemImage: "arrow.up.circle")
                                .foregroundStyle(Color.brand)
                            Spacer()
                            Image(systemName: "chevron.right")
                                .font(.caption)
                                .foregroundStyle(Color.textTertiary)
                        }
                    }

                    Text("İptal işlemi mevcut dönem sonuna kadar geçerli olur.")
                        .font(.bodySmall)
                        .foregroundStyle(Color.textTertiary)
                } else {
                    VStack(alignment: .leading, spacing: Spacing.md) {
                        Text("Ücretsiz plan kullanıyorsunuz")
                            .foregroundStyle(Color.textTertiary)
                        TiklaButton(title: "Pro'ya Geç!", icon: "crown", size: .sm) {
                            showPaywall = true
                        }
                    }
                    .padding(.vertical, Spacing.xs)
                }
            }
            .listRowBackground(Color.bgSecondary)

            Section {
                Button {
                    Task { await restorePurchases() }
                } label: {
                    HStack {
                        Text("Satın Almaları Geri Yükle")
                            .foregroundStyle(Color.brand)
                        Spacer()
                        if isRestoring {
                            ProgressView()
                                .scaleEffect(0.7)
                        }
                    }
                }
                .disabled(isRestoring)
                .accessibilityHint("Daha önce yapılan satın almaları geri yükler")
            }
            .listRowBackground(Color.bgSecondary)
        }
        .scrollContentBackground(.hidden)
        .background(Color.bgPrimary)
        .navigationTitle("Abonelik")
        .navigationBarTitleDisplayMode(.inline)
        .toast($toast)
        .sheet(isPresented: $showPaywall) {
            PaywallView()
        }
    }

    private func restorePurchases() async {
        isRestoring = true
        defer { isRestoring = false }
        await storeKit.restorePurchases()
        if storeKit.hasActiveSubscription {
            Haptics.success()
            toast = Toast(message: "Satın almalar geri yüklendi", type: .success)
        } else {
            toast = Toast(message: "Geri yüklenecek satın alma bulunamadı", type: .info)
        }
    }
}

// MARK: - Notification Settings

struct NotificationSettingsView: View {
    @State private var pushEnabled = false
    @State private var digestEnabled = true
    @State private var allEmailsEnabled = true
    @State private var toast: Toast?

    var body: some View {
        List {
            Section("Bildirimler") {
                Toggle("Push Bildirimleri", isOn: $pushEnabled)
                    .onChange(of: pushEnabled) { _, newValue in
                        if newValue {
                            requestNotificationPermission()
                        }
                    }
            }

            Section("E-posta") {
                Toggle("Tüm E-posta Bildirimleri", isOn: $allEmailsEnabled)
                    .onChange(of: allEmailsEnabled) { _, newValue in
                        Task { await saveEmailPreference(newValue) }
                    }

                Toggle("Haftalık Analitik Raporu", isOn: $digestEnabled)
                    .disabled(!allEmailsEnabled)
                    .onChange(of: digestEnabled) { _, newValue in
                        Task { await saveDigestPreference(newValue) }
                    }

                Text("Tüm e-postaları kapatırsanız haftalık rapor da gönderilmez")
                    .font(.bodySmall)
                    .foregroundStyle(Color.textTertiary)
            }
        }
        .scrollContentBackground(.hidden)
        .background(Color.bgPrimary)
        .navigationTitle("Bildirimler")
        .navigationBarTitleDisplayMode(.inline)
        .toast($toast)
        .task { await checkCurrentPermission() }
    }

    private func checkCurrentPermission() async {
        let settings = await UNUserNotificationCenter.current().notificationSettings()
        await MainActor.run {
            pushEnabled = settings.authorizationStatus == .authorized
        }
    }

    private func requestNotificationPermission() {
        Task {
            let granted = (try? await UNUserNotificationCenter.current().requestAuthorization(options: [.alert, .badge, .sound])) ?? false
            if granted {
                await MainActor.run { UIApplication.shared.registerForRemoteNotifications() }
            }
        }
    }

    private func saveEmailPreference(_ enabled: Bool) async {
        struct EmailBody: Encodable { let allEmailsUnsubscribed: Bool }
        do {
            let _: User = try await APIClient.shared.patch(.updateSettings, body: EmailBody(allEmailsUnsubscribed: !enabled))
            toast = Toast(message: enabled ? "E-postalar açıldı" : "E-postalar kapatıldı", type: .success)
        } catch {
            toast = Toast(message: "Ayar kaydedilemedi", type: .error)
        }
    }

    private func saveDigestPreference(_ enabled: Bool) async {
        struct DigestBody: Encodable { let digestEnabled: Bool }
        do {
            let _: User = try await APIClient.shared.patch(.updateSettings, body: DigestBody(digestEnabled: enabled))
            toast = Toast(message: enabled ? "Haftalık rapor açıldı" : "Haftalık rapor kapatıldı", type: .success)
        } catch {
            toast = Toast(message: "Ayar kaydedilemedi", type: .error)
        }
    }
}
