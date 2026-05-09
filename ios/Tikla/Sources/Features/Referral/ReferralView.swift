import SwiftUI

struct ReferralView: View {
    @Environment(AppState.self) private var appState
    @State private var stats: ReferralStats?
    @State private var isLoading = false
    @State private var error: String?
    @State private var toast: Toast?

    // Web uses tikla.to/davet/{code} format
    private var referralLink: String {
        guard let code = stats?.code, !code.isEmpty else {
            // Fallback to username-based link
            guard let user = appState.currentUser else { return "" }
            return "https://tikla.to/davet/\(user.username)"
        }
        return "https://tikla.to/davet/\(code)"
    }

    // Progress: every 3 referrals = 1 month Pro
    private var progressToNextMonth: Int {
        guard let stats else { return 0 }
        return stats.successfulReferrals % 3
    }

    var body: some View {
        ScrollView {
            VStack(spacing: 0) {
                // Header
                VStack(spacing: Spacing.sm) {
                    Image(systemName: "gift.fill")
                        .font(.iconHero)
                        .foregroundStyle(Color.brand)

                    Text("Arkadaşını Davet Et")
                        .font(.titleLarge)
                        .foregroundStyle(Color.textPrimary)

                    Text("Her 3 başarılı davet için\n1 ay ücretsiz Pro planı kazanın!")
                        .font(.bodyMedium)
                        .foregroundStyle(Color.textTertiary)
                        .multilineTextAlignment(.center)
                }
                .padding(.top, Spacing.lg)

                // 3-step flow
                howItWorks
                    .padding(.top, Spacing.xxl)

                // Referral link
                VStack(alignment: .leading, spacing: Spacing.sm) {
                    Text("Davet Linkin")
                        .font(.sectionHeader)
                        .foregroundStyle(Color.textTertiary)
                        .textCase(.uppercase)
                        .tracking(0.5)

                    HStack {
                        Text(referralLink)
                            .font(.mono)
                            .foregroundStyle(Color.textPrimary)
                            .lineLimit(1)
                            .truncationMode(.middle)

                        Spacer()

                        Button {
                            UIPasteboard.general.string = referralLink
                            Haptics.success()
                            toast = Toast(message: "Referans linkin kopyalandı!", type: .success)
                        } label: {
                            Image(systemName: "doc.on.doc")
                                .foregroundStyle(Color.brand)
                                .minTouchTarget()
                        }
                        .accessibilityLabel("Davet linkini kopyala")
                    }
                    .padding(Spacing.lg)
                    .background(Color.bgSecondary)
                    .clipShape(RoundedRectangle(cornerRadius: Radius.lg))
                    .overlay {
                        RoundedRectangle(cornerRadius: Radius.lg)
                            .stroke(Color.borderDefault, lineWidth: 1)
                    }

                    // Share button — directly under the link
                    if let url = URL(string: referralLink) {
                        ShareLink(item: url) {
                            HStack(spacing: Spacing.sm) {
                                Image(systemName: "square.and.arrow.up")
                                Text("Paylaş")
                            }
                            .font(.bodyMedium.weight(.semibold))
                            .foregroundStyle(.white)
                            .frame(maxWidth: .infinity)
                            .padding(.vertical, Spacing.md)
                            .background(Color.brand)
                            .clipShape(RoundedRectangle(cornerRadius: Radius.md))
                        }
                    }
                }
                .padding(.top, Spacing.xxl)

                // Progress + Stats
                if let stats {
                    VStack(spacing: Spacing.md) {
                        progressCard(stats: stats)

                        HStack(spacing: Spacing.md) {
                            statCard(title: "Ziyaret", value: "\(stats.totalVisits)", icon: "eye")
                            statCard(title: "Katılım", value: "\(stats.successfulReferrals)", icon: "person.badge.plus")
                            statCard(title: "Kazanılan", value: "\(stats.proMonthsEarned) ay", icon: "crown")
                        }
                    }
                    .padding(.top, Spacing.xxl)
                }

                if isLoading {
                    ProgressView()
                        .padding(.top, Spacing.xl)
                }

                if let error {
                    Text(error)
                        .font(.bodySmall)
                        .foregroundStyle(Color.error)
                        .padding(.top, Spacing.md)
                }
            }
            .padding(.horizontal, Spacing.lg)
            .padding(.bottom, Spacing.xl)
        }
        .background(Color.bgPrimary)
        .navigationTitle("Davet Programı")
        .navigationBarTitleDisplayMode(.inline)
        .toast($toast)
        .task { await loadStats() }
    }

    // MARK: - How it Works

    private var howItWorks: some View {
        HStack(spacing: Spacing.md) {
            stepBubble(number: "1", icon: "link", text: "Linki paylaş")
            stepArrow
            stepBubble(number: "2", icon: "person.badge.plus", text: "Arkadaşın katılır")
            stepArrow
            stepBubble(number: "3", icon: "crown", text: "Pro kazan")
        }
        .padding(Spacing.lg)
        .liquidGlass(fallback: Color.bgSecondary, in: RoundedRectangle(cornerRadius: Radius.lg))
        .clipShape(RoundedRectangle(cornerRadius: Radius.lg))
    }

    private func stepBubble(number: String, icon: String, text: String) -> some View {
        VStack(spacing: 6) {
            ZStack {
                Circle()
                    .fill(Color.brand.opacity(0.1))
                    .frame(width: 36, height: 36)
                Image(systemName: icon)
                    .foregroundStyle(Color.brand)
                    .font(.bodyMedium)
            }
            Text(text)
                .font(.caption)
                .foregroundStyle(Color.textTertiary)
                .multilineTextAlignment(.center)
                .lineLimit(2)
        }
        .frame(maxWidth: .infinity)
    }

    private var stepArrow: some View {
        Image(systemName: "chevron.right")
            .font(.caption)
            .foregroundStyle(Color.textTertiary)
            .accessibilityHidden(true)
    }

    // MARK: - Progress Card

    private func progressCard(stats: ReferralStats) -> some View {
        VStack(alignment: .leading, spacing: Spacing.sm) {
            HStack {
                Text("Sonraki Aya İlerleme")
                    .font(.titleSmall)
                    .foregroundStyle(Color.textPrimary)
                Spacer()
                Text("\(progressToNextMonth)/3")
                    .font(.monoSmall)
                    .foregroundStyle(Color.brand)
            }

            ZStack(alignment: .leading) {
                RoundedRectangle(cornerRadius: 4)
                    .fill(Color.bgTertiary)
                    .frame(height: 8)
                RoundedRectangle(cornerRadius: 4)
                    .fill(Color.brand)
                    .frame(height: 8)
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .scaleEffect(x: Double(progressToNextMonth) / 3.0, anchor: .leading)
            }
            .frame(height: 8)
            .accessibilityLabel("İlerleme")
            .accessibilityValue("\(progressToNextMonth) / 3 davet")

            Text("3 başarılı davet = 1 ay ücretsiz Pro")
                .font(.bodySmall)
                .foregroundStyle(Color.textTertiary)
        }
        .padding(Spacing.lg)
        .liquidGlass(fallback: Color.bgSecondary, in: RoundedRectangle(cornerRadius: Radius.md))
        .clipShape(RoundedRectangle(cornerRadius: Radius.md))
    }

    // MARK: - Stat Card

    private func statCard(title: String, value: String, icon: String) -> some View {
        VStack(spacing: Spacing.sm) {
            Image(systemName: icon)
                .foregroundStyle(Color.brand)
                .font(.bodyLarge)
            Text(value)
                .font(.titleMedium)
                .foregroundStyle(Color.textPrimary)
            Text(title)
                .font(.bodySmall)
                .foregroundStyle(Color.textTertiary)
        }
        .frame(maxWidth: .infinity)
        .padding(.vertical, Spacing.lg)
        .liquidGlass(fallback: Color.bgSecondary, in: RoundedRectangle(cornerRadius: Radius.md))
        .clipShape(RoundedRectangle(cornerRadius: Radius.md))
    }

    private func loadStats() async {
        isLoading = true
        defer { isLoading = false }
        do {
            stats = try await APIClient.shared.get(.referralStats)
        } catch {
            self.error = "İstatistikler yüklenemedi."
        }
    }
}
