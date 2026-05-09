import SwiftUI
import StoreKit

/// Post-onboarding step: Choose a plan (Free, Starter, Pro with trial).
struct OnboardingPlanView: View {
    let onContinue: () -> Void

    @Environment(AuthManager.self) private var authManager
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    private enum BillingCycle { case monthly, yearly }

    @State private var storeKit = StoreKitManager.shared
    @State private var selectedCycle: BillingCycle = .yearly
    @State private var selectedPlan: PlanChoice = .free
    @State private var isPurchasing = false
    @State private var error: String?
    @State private var appeared = false
    @State private var toast: Toast?

    private enum PlanChoice {
        case free, pro, business
    }

    private var proProduct: Product? {
        selectedCycle == .monthly ? storeKit.proMonthly : storeKit.proYearly
    }

    private var businessProduct: Product? {
        selectedCycle == .monthly ? storeKit.businessMonthly : storeKit.businessYearly
    }

    // Fallback prices when StoreKit hasn't loaded (₺ from web plans.ts)
    private var proFallbackPrice: String {
        selectedCycle == .monthly ? "₺79" : "₺756"
    }
    private var businessFallbackPrice: String {
        selectedCycle == .monthly ? "₺199" : "₺1.908"
    }

    // MARK: - Background Gradient

    private var backgroundGradient: some View {
        let primary = Color.success
        let secondary = Color(hex: "34d399")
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
            // Header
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

            ScrollView {
                VStack(spacing: Spacing.xl) {
                    // Title
                    VStack(spacing: Spacing.sm) {
                        Text("Planını Seç")
                            .font(.titleLarge)
                            .foregroundStyle(Color.textPrimary)

                        Text("Daha sonra istediğin zaman değiştirebilirsin.")
                            .font(.bodyMedium)
                            .foregroundStyle(Color.textSecondary)
                    }
                    .multilineTextAlignment(.center)
                    .onboardEntry(appeared: appeared, index: 0, reduceMotion: reduceMotion)

                    // Cycle toggle
                    cycleToggle
                        .onboardEntry(appeared: appeared, index: 1, reduceMotion: reduceMotion)

                    // Plan cards
                    VStack(spacing: Spacing.md) {
                        freePlanCard
                            .onboardEntry(appeared: appeared, index: 2, reduceMotion: reduceMotion)

                        proPlanCard
                            .onboardEntry(appeared: appeared, index: 3, reduceMotion: reduceMotion)

                        businessPlanCard
                            .onboardEntry(appeared: appeared, index: 4, reduceMotion: reduceMotion)
                    }
                    .padding(.horizontal, Spacing.lg)

                    if let error {
                        Text(error)
                            .font(.bodySmall)
                            .foregroundStyle(Color.error)
                            .padding(.horizontal, Spacing.lg)
                    }
                }
                .padding(.bottom, 120)
            }

            // Sticky CTA
            stickyCTA
        }
        }
        .toast($toast)
        .onAppear {
            withAnimation(.spring(duration: 0.5, bounce: 0.05)) {
                appeared = true
            }
        }
    }

    // MARK: - Cycle Toggle

    private var cycleToggle: some View {
        HStack(spacing: 0) {
            cycleButton(title: "Aylık", cycle: .monthly)
            cycleButton(title: "Yıllık", cycle: .yearly, badge: "2 AY HEDİYE")
        }
        .liquidGlass(fallback: Color.bgTertiary.opacity(0.5), in: RoundedRectangle(cornerRadius: Radius.md))
        .clipShape(RoundedRectangle(cornerRadius: Radius.md))
        .padding(.horizontal, Spacing.lg)
    }

    private func cycleButton(title: String, cycle: BillingCycle, badge: String? = nil) -> some View {
        Button {
            withAnimation(.spring(duration: 0.25, bounce: 0)) { selectedCycle = cycle }
        } label: {
            HStack(spacing: 6) {
                Text(title)
                    .font(.bodyMedium.weight(selectedCycle == cycle ? .semibold : .regular))
                if let badge, selectedCycle == cycle {
                    Text(badge)
                        .font(.system(.caption2, design: .rounded).weight(.bold))
                        .foregroundStyle(Color.bgPrimary)
                        .padding(.horizontal, 6)
                        .padding(.vertical, 2)
                        .background(Color.success)
                        .clipShape(Capsule())
                }
            }
            .foregroundStyle(selectedCycle == cycle ? Color.textPrimary : Color.textTertiary)
            .frame(maxWidth: .infinity)
            .padding(.vertical, 10)
            .background(selectedCycle == cycle ? Color.bgSecondary : Color.clear)
            .clipShape(RoundedRectangle(cornerRadius: Radius.sm))
        }
        .padding(3)
    }

    // MARK: - Free Plan Card

    private var freePlanCard: some View {
        Button {
            withAnimation(.spring(duration: 0.25)) { selectedPlan = .free }
            Haptics.tap()
        } label: {
            VStack(alignment: .leading, spacing: Spacing.md) {
                HStack {
                    Text("Ücretsiz")
                        .font(.titleSmall)
                        .foregroundStyle(Color.textPrimary)
                    Spacer()
                    selectionIndicator(isSelected: selectedPlan == .free)
                }

                Text("Sınırsız link ve özelleştirilebilir sayfa.")
                    .font(.bodySmall)
                    .foregroundStyle(Color.textSecondary)

                VStack(alignment: .leading, spacing: 6) {
                    featureRow("Sınırsız link")
                    featureRow("3 ücretsiz tema")
                    featureRow("7 gün analitik")
                    featureRow("Derin bağlantılar")
                }
            }
            .padding(Spacing.lg)
            .contentShape(Rectangle())
            .background(Color.bgSecondary.opacity(0.5))
            .clipShape(RoundedRectangle(cornerRadius: Radius.lg))
            .overlay {
                RoundedRectangle(cornerRadius: Radius.lg)
                    .stroke(
                        selectedPlan == .free ? Color.brand : Color.borderDefault,
                        lineWidth: selectedPlan == .free ? 2 : 1
                    )
            }
        }
        .buttonStyle(PlanCardButtonStyle())
    }

    // MARK: - Pro Plan Card

    private var proPlanCard: some View {
        Button {
            withAnimation(.spring(duration: 0.25)) { selectedPlan = .pro }
            Haptics.tap()
        } label: {
            VStack(alignment: .leading, spacing: Spacing.md) {
                HStack {
                    VStack(alignment: .leading, spacing: 2) {
                        HStack(spacing: 6) {
                            Text("Pro")
                                .font(.titleSmall)
                                .foregroundStyle(Color.textPrimary)

                            if let trialText = trialBadgeText(for: proProduct) {
                                Text(trialText)
                                    .font(.system(.caption2, design: .rounded).weight(.bold))
                                    .foregroundStyle(.white)
                                    .padding(.horizontal, 8)
                                    .padding(.vertical, 3)
                                    .background(Color.success)
                                    .clipShape(Capsule())
                            }
                        }

                        HStack(spacing: 4) {
                            if let product = proProduct {
                                Text(product.displayPrice)
                                    .font(.titleSmall)
                                    .foregroundStyle(Color.textPrimary)
                            } else if storeKit.isLoading {
                                ProgressView().scaleEffect(0.7)
                            } else {
                                Text(proFallbackPrice)
                                    .font(.titleSmall)
                                    .foregroundStyle(Color.textPrimary)
                            }
                            Text(selectedCycle == .monthly ? "/ ay" : "/ yıl")
                                .font(.bodySmall)
                                .foregroundStyle(Color.textTertiary)
                        }
                    }

                    Spacer()
                    selectionIndicator(isSelected: selectedPlan == .pro)
                }

                Text("Öne çık, kitlenden kazan.")
                    .font(.bodySmall)
                    .foregroundStyle(Color.textSecondary)

                VStack(alignment: .leading, spacing: 6) {
                    featureRow("Sınırsız tema")
                    featureRow("3 sayfa")
                    featureRow("Zamanlı linkler")
                    featureRow("E-posta toplama")
                    featureRow("90 gün analitik")
                }
            }
            .padding(Spacing.lg)
            .contentShape(Rectangle())
            .background(Color.bgSecondary.opacity(0.5))
            .clipShape(RoundedRectangle(cornerRadius: Radius.lg))
            .overlay {
                RoundedRectangle(cornerRadius: Radius.lg)
                    .stroke(
                        selectedPlan == .pro ? Color.brand : Color.borderDefault,
                        lineWidth: selectedPlan == .pro ? 2 : 1
                    )
            }
        }
        .buttonStyle(PlanCardButtonStyle())
    }

    // MARK: - Business Plan Card

    private var businessPlanCard: some View {
        Button {
            withAnimation(.spring(duration: 0.25)) { selectedPlan = .business }
            Haptics.tap()
        } label: {
            VStack(alignment: .leading, spacing: Spacing.md) {
                HStack {
                    VStack(alignment: .leading, spacing: 2) {
                        HStack(spacing: 6) {
                            Text("İşletme")
                                .font(.titleSmall)
                                .foregroundStyle(Color.textPrimary)

                            if let trialText = trialBadgeText(for: businessProduct) {
                                Text(trialText)
                                    .font(.system(.caption2, design: .rounded).weight(.bold))
                                    .foregroundStyle(.white)
                                    .padding(.horizontal, 8)
                                    .padding(.vertical, 3)
                                    .background(Color(hex: "f59e0b"))
                                    .clipShape(Capsule())
                            }
                        }

                        HStack(spacing: 4) {
                            if let product = businessProduct {
                                Text(product.displayPrice)
                                    .font(.titleSmall)
                                    .foregroundStyle(Color.textPrimary)
                            } else if storeKit.isLoading {
                                ProgressView().scaleEffect(0.7)
                            } else {
                                Text(businessFallbackPrice)
                                    .font(.titleSmall)
                                    .foregroundStyle(Color.textPrimary)
                            }
                            Text(selectedCycle == .monthly ? "/ ay" : "/ yıl")
                                .font(.bodySmall)
                                .foregroundStyle(Color.textTertiary)
                        }
                    }

                    Spacer()
                    selectionIndicator(isSelected: selectedPlan == .business)
                }

                Text("Ajanslar ve ekipler için.")
                    .font(.bodySmall)
                    .foregroundStyle(Color.textSecondary)

                VStack(alignment: .leading, spacing: 6) {
                    featureRow("Pro'daki her şey")
                    featureRow("365 gün analitik")
                    featureRow("Özel CSS")
                    featureRow("Ajans modu")
                    featureRow("API erişimi")
                }
            }
            .padding(Spacing.lg)
            .contentShape(Rectangle())
            .background(Color.bgSecondary.opacity(0.5))
            .clipShape(RoundedRectangle(cornerRadius: Radius.lg))
            .overlay {
                RoundedRectangle(cornerRadius: Radius.lg)
                    .stroke(
                        selectedPlan == .business ? Color(hex: "f59e0b") : Color.borderDefault,
                        lineWidth: selectedPlan == .business ? 2 : 1
                    )
            }
        }
        .buttonStyle(PlanCardButtonStyle())
    }

    // MARK: - Sticky CTA

    private var isPaidPlan: Bool { selectedPlan == .pro || selectedPlan == .business }

    private var selectedProduct: Product? {
        switch selectedPlan {
        case .free: return nil
        case .pro: return proProduct
        case .business: return businessProduct
        }
    }

    private var selectedProductHasTrial: Bool {
        guard storeKit.isEligibleForIntroOffer else { return false }
        return selectedProduct?.subscription?.introductoryOffer?.paymentMode == .freeTrial
    }

    private var stickyCTA: some View {
        VStack(spacing: Spacing.sm) {
            if isPaidPlan && selectedProductHasTrial {
                HStack {
                    Text("Bugün ödeme:")
                        .font(.bodySmall)
                        .foregroundStyle(Color.textSecondary)
                    Spacer()
                    HStack(spacing: 4) {
                        Text("₺0")
                            .font(.titleSmall)
                            .foregroundStyle(Color.success)
                        let displayPrice = selectedPlan == .pro
                            ? (proProduct?.displayPrice ?? proFallbackPrice)
                            : (businessProduct?.displayPrice ?? businessFallbackPrice)
                        Text(displayPrice)
                            .font(.bodySmall)
                            .foregroundStyle(Color.textTertiary)
                            .strikethrough()
                    }
                }
                .padding(.horizontal, Spacing.lg)
            }

            TiklaButton(
                title: ctaTitle,
                icon: isPaidPlan ? "sparkles" : "arrow.right",
                isLoading: isPurchasing
            ) {
                Task { await handleCTA() }
            }
            .disabled(isPurchasing)
            .padding(.horizontal, Spacing.lg)

            if isPaidPlan {
                let product = selectedProduct
                let period = selectedCycle == .monthly ? "ay" : "yıl"
                let price = product?.displayPrice ?? (selectedPlan == .pro ? proFallbackPrice : businessFallbackPrice)
                VStack(spacing: 2) {
                    if selectedProductHasTrial, let trialText = trialBadgeText(for: product) {
                        Text("\(trialText) ücretsiz deneme sonrası \(price)/\(period) otomatik yenilenir.")
                            .font(.caption)
                            .foregroundStyle(Color.textTertiary)
                    } else {
                        Text("İptal edilmediği sürece her \(period) otomatik olarak \(price) yenilenir.")
                            .font(.caption)
                            .foregroundStyle(Color.textTertiary)
                    }
                    Text("Ayarlar → Apple Kimliği → Abonelikler'den iptal edebilirsin.")
                        .font(.caption)
                        .foregroundStyle(Color.textTertiary)

                    HStack(spacing: Spacing.lg) {
                        Link("Gizlilik Politikası", destination: URL(string: "https://tikla.to/privacy")!)
                            .frame(minHeight: 44)
                        Link("Kullanım Koşulları", destination: URL(string: "https://tikla.to/terms")!)
                            .frame(minHeight: 44)
                    }
                    .font(.caption)
                    .foregroundStyle(Color.textTertiary)
                }
                .multilineTextAlignment(.center)
                .padding(.horizontal, Spacing.lg)
            }
        }
        .padding(.vertical, Spacing.md)
        .background(Color.bgPrimary.opacity(0.95))
        .onboardEntry(appeared: appeared, index: 5, reduceMotion: reduceMotion)
    }

    private var ctaTitle: String {
        if isPurchasing { return "İşleniyor..." }
        switch selectedPlan {
        case .free: return "Hemen Başla!"
        case .pro, .business:
            if selectedProductHasTrial, let trialText = trialBadgeText(for: selectedProduct) {
                return "\(trialText) Ücretsiz Dene"
            }
            return selectedPlan == .pro ? "Pro'ya Geç" : "İşletme'ye Geç"
        }
    }

    // MARK: - Helpers

    private func selectionIndicator(isSelected: Bool) -> some View {
        ZStack {
            Circle()
                .fill(isSelected ? Color.brand : Color.clear)
                .frame(width: 28, height: 28)
            Circle()
                .stroke(isSelected ? Color.brand : Color.textTertiary.opacity(0.3), lineWidth: 2)
                .frame(width: 28, height: 28)
            if isSelected {
                Image(systemName: "checkmark")
                    .font(.system(size: 14, weight: .bold))
                    .foregroundStyle(.white)
            }
        }
        .animation(.spring(duration: 0.2), value: isSelected)
    }

    private func trialBadgeText(for product: Product?) -> String? {
        guard storeKit.isEligibleForIntroOffer,
              let intro = product?.subscription?.introductoryOffer,
              intro.paymentMode == .freeTrial else { return nil }
        switch intro.period.unit {
        case .day: return "\(intro.period.value) Gün Ücretsiz"
        case .week: return "\(intro.period.value * 7) Gün Ücretsiz"
        case .month: return "\(intro.period.value) Ay Ücretsiz"
        case .year: return "\(intro.period.value) Yıl Ücretsiz"
        @unknown default: return nil
        }
    }

    private func featureRow(_ text: String) -> some View {
        HStack(spacing: 8) {
            Image(systemName: "checkmark")
                .font(.caption)
                .foregroundStyle(Color.brand)
            Text(text)
                .font(.bodySmall)
                .foregroundStyle(Color.textSecondary)
        }
    }

    // MARK: - Actions

    private func handleCTA() async {
        error = nil

        switch selectedPlan {
        case .free:
            Haptics.success()
            onContinue()

        case .pro:
            guard let product = proProduct else {
                error = "Ürün bilgisi yüklenemedi. Tekrar deneyin."
                return
            }
            await purchasePlan(product: product)

        case .business:
            guard let product = businessProduct else {
                error = "Ürün bilgisi yüklenemedi. Tekrar deneyin."
                return
            }
            await purchasePlan(product: product)
        }
    }

    private func purchasePlan(product: Product) async {
        isPurchasing = true
        defer { isPurchasing = false }
        do {
            let result = try await storeKit.purchase(product, userID: authManager.currentUser?.id)
            switch result {
            case .success:
                Haptics.success()
                let user: User = try await APIClient.shared.get(.me)
                authManager.updateUser(user)
                onContinue()
            case .pending:
                Haptics.tap()
                toast = Toast(message: "Satın alma onay bekliyor. Onaylandığında özellikler aktif olacak.", type: .info)
                onContinue()
            case .cancelled:
                break
            }
        } catch {
            self.error = "Satın alma tamamlanamadı. İnternet bağlantını ve ödeme yöntemini kontrol edip tekrar dene."
        }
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

// MARK: - Plan Card Press Style

private struct PlanCardButtonStyle: ButtonStyle {
    func makeBody(configuration: ButtonStyleConfiguration) -> some View {
        configuration.label
            .scaleEffect(configuration.isPressed ? 0.97 : 1)
            .opacity(configuration.isPressed ? 0.85 : 1)
            .animation(.easeOut(duration: 0.15), value: configuration.isPressed)
    }
}
