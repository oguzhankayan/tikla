import SwiftUI
import StoreKit

struct PaywallView: View {
    @Environment(\.dismiss) private var dismiss
    @State private var storeKit = StoreKitManager.shared
    @State private var selectedCycle: BillingCycle = .yearly
    @State private var isPurchasing = false
    @State private var showSuccess = false
    @State private var appeared = false
    @Environment(AppState.self) private var appState
    @State private var error: String?

    enum BillingCycle {
        case monthly, yearly
    }

    private var proProduct: Product? {
        selectedCycle == .monthly ? storeKit.proMonthly : storeKit.proYearly
    }

    private var isProductsLoaded: Bool {
        storeKit.proMonthly != nil || storeKit.proYearly != nil
    }

    private var perMonthPrice: String? {
        guard selectedCycle == .yearly, let product = proProduct else { return nil }
        let yearly = product.price
        let monthly = yearly / 12
        return monthly.formatted(.currency(code: product.priceFormatStyle.currencyCode ?? "TRY"))
    }

    var body: some View {
        NavigationStack {
            if showSuccess {
                successView
            } else {
                mainContent
            }
        }
        .onChange(of: storeKit.wasSubscriptionRevoked) { _, revoked in
            if revoked {
                error = "Aboneliğin iptal edildi. Özellikler devre dışı bırakıldı."
                storeKit.clearRevocationFlag()
            }
        }
    }

    // MARK: - Main Content

    private var mainContent: some View {
        ScrollView {
            VStack(spacing: Spacing.xl) {
                statusBanners
                heroSection
                cycleToggle
                proPlanCard
                businessUpsellRow

                if let error {
                    HStack(spacing: Spacing.sm) {
                        Image(systemName: "exclamationmark.triangle.fill")
                            .foregroundStyle(Color.error)
                        Text(error)
                            .font(.bodySmall)
                            .foregroundStyle(Color.error)
                    }
                    .padding(Spacing.md)
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .background(Color.error.opacity(0.08))
                    .clipShape(RoundedRectangle(cornerRadius: Radius.md))
                    .accessibilityElement(children: .combine)
                }

                restoreAndLegal
            }
            .padding()
        }
        .background(Color.bgPrimary)
        .navigationTitle("Pro'ya Geç")
        .navigationBarTitleDisplayMode(.inline)
        .toolbar {
            ToolbarItem(placement: .cancellationAction) {
                Button("Kapat") { dismiss() }
            }
        }
        .onAppear {
            guard !UIAccessibility.isReduceMotionEnabled else {
                appeared = true
                return
            }
            withAnimation(.spring(duration: 0.5, bounce: 0.1).delay(0.1)) {
                appeared = true
            }
        }
    }

    // MARK: - Status Banners

    @ViewBuilder
    private var statusBanners: some View {
        if storeKit.isInGracePeriod {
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
            }
            .padding(Spacing.md)
            .frame(maxWidth: .infinity, alignment: .leading)
            .background(Color.warning.opacity(0.1))
            .clipShape(RoundedRectangle(cornerRadius: Radius.md))
            .overlay {
                RoundedRectangle(cornerRadius: Radius.md)
                    .stroke(Color.warning.opacity(0.3), lineWidth: 1)
            }
            .onTapGesture {
                if let url = URL(string: "https://apps.apple.com/account/subscriptions") {
                    UIApplication.shared.open(url)
                }
            }
            .accessibilityLabel("Ödeme yöntemi güncellenmeli. App Store ayarlarını açmak için dokun.")
            .accessibilityAddTraits(.isButton)
        }

        if storeKit.isInBillingRetry {
            HStack(spacing: Spacing.sm) {
                Image(systemName: "arrow.triangle.2.circlepath")
                    .foregroundStyle(Color.warning)
                Text("Ödeme tekrar deneniyor. Ödeme yöntemini kontrol et.")
                    .font(.bodySmall)
                    .foregroundStyle(Color.textSecondary)
            }
            .padding(Spacing.md)
            .frame(maxWidth: .infinity, alignment: .leading)
            .background(Color.warning.opacity(0.06))
            .clipShape(RoundedRectangle(cornerRadius: Radius.md))
        }

        if storeKit.isPurchasePending {
            HStack(spacing: Spacing.sm) {
                ProgressView().scaleEffect(0.7)
                Text("Satın alma işlemin onay bekliyor. Onaylandığında özellikler aktif olacak.")
                    .font(.bodySmall)
                    .foregroundStyle(Color.textSecondary)
            }
            .padding(Spacing.md)
            .frame(maxWidth: .infinity, alignment: .leading)
            .background(Color.brand.opacity(0.06))
            .clipShape(RoundedRectangle(cornerRadius: Radius.md))
        }
    }

    // MARK: - Hero (Compact)

    private var heroSection: some View {
        VStack(spacing: Spacing.md) {
            if let plan = appState.currentUser?.effectivePlan, plan != .free {
                HStack(spacing: Spacing.sm) {
                    Image(systemName: "checkmark.circle.fill")
                        .foregroundStyle(Color.success)
                    Text("Mevcut planın: \(plan.displayName)")
                        .font(.bodySmall)
                        .foregroundStyle(Color.textSecondary)
                }
                .padding(Spacing.md)
                .frame(maxWidth: .infinity, alignment: .leading)
                .background(Color.success.opacity(0.08))
                .clipShape(RoundedRectangle(cornerRadius: Radius.md))
                .accessibilityElement(children: .combine)
            }

            Text("Profilini bir üst seviyeye taşı")
                .font(.system(.title2, weight: .bold))
                .foregroundStyle(Color.textPrimary)
                .multilineTextAlignment(.center)

            Text("Sınırsız tema, zamanlı linkler, detaylı analitik\nve çok daha fazlası")
                .font(.bodyMedium)
                .foregroundStyle(Color.textTertiary)
                .multilineTextAlignment(.center)

            if storeKit.isEligibleForIntroOffer,
               let product = proProduct,
               let intro = product.subscription?.introductoryOffer,
               intro.paymentMode == .freeTrial {
                let duration = intro.period.unit == .day
                    ? "\(intro.period.value) gün"
                    : intro.period.unit == .week
                        ? "\(intro.period.value * 7) gün"
                        : "\(intro.period.value) ay"
                Text("\(duration) ücretsiz dene — istediğin zaman iptal et")
                    .font(.bodySmall.weight(.semibold))
                    .foregroundStyle(Color.success)
                    .padding(.horizontal, Spacing.md)
                    .padding(.vertical, Spacing.sm)
                    .background(Color.success.opacity(0.1))
                    .clipShape(Capsule())
            }
        }
        .padding(.top, Spacing.md)
        .padding(.bottom, Spacing.sm)
        .opacity(appeared ? 1 : 0)
        .offset(y: appeared ? 0 : 12)
    }

    // MARK: - Cycle Toggle

    private var cycleToggle: some View {
        HStack(spacing: 0) {
            cycleButton(title: "Aylık", cycle: .monthly)
            cycleButton(title: "Yıllık", cycle: .yearly, badge: "2 AY HEDİYE")
        }
        .liquidGlass(fallback: Color.bgTertiary.opacity(0.5), in: RoundedRectangle(cornerRadius: Radius.md))
        .clipShape(RoundedRectangle(cornerRadius: Radius.md))
        .accessibilityElement(children: .contain)
        .accessibilityLabel("Faturalandırma dönemi")
    }

    private func cycleButton(title: String, cycle: BillingCycle, badge: String? = nil) -> some View {
        Button {
            if UIAccessibility.isReduceMotionEnabled {
                selectedCycle = cycle
            } else {
                withAnimation(.spring(duration: 0.25, bounce: 0)) { selectedCycle = cycle }
            }
        } label: {
            HStack(spacing: Spacing.sm) {
                Text(title)
                    .font(.bodyMedium.weight(selectedCycle == cycle ? .semibold : .regular))
                if let badge, selectedCycle == cycle {
                    Text(badge)
                        .font(.system(.caption2, design: .rounded).weight(.bold))
                        .foregroundStyle(Color.bgPrimary)
                        .padding(.horizontal, Spacing.sm)
                        .padding(.vertical, Spacing.xs)
                        .background(Color.success)
                        .clipShape(Capsule())
                }
            }
            .foregroundStyle(selectedCycle == cycle ? Color.textPrimary : Color.textTertiary)
            .frame(maxWidth: .infinity)
            .padding(.vertical, Spacing.md)
            .background(selectedCycle == cycle ? Color.bgSecondary : Color.clear)
            .clipShape(RoundedRectangle(cornerRadius: Radius.sm))
        }
        .padding(3)
        .accessibilityLabel("\(title)\(badge != nil && selectedCycle == cycle ? ", \(badge!)" : "")")
        .accessibilityAddTraits(selectedCycle == cycle ? .isSelected : [])
    }

    // MARK: - Pro Plan Card

    private var proPlanCard: some View {
        VStack(alignment: .leading, spacing: Spacing.md) {
            VStack(alignment: .leading, spacing: Spacing.xs) {
                Text("Pro")
                    .font(.titleMedium)
                    .foregroundStyle(Color.textPrimary)

                if let product = proProduct {
                    HStack(alignment: .firstTextBaseline, spacing: Spacing.xs) {
                        Text(product.displayPrice)
                            .font(.system(.title, weight: .bold))
                            .foregroundStyle(Color.textPrimary)
                            .contentTransition(.numericText())
                        Text("/ " + (selectedCycle == .monthly ? "ay" : "yıl"))
                            .font(.bodyMedium)
                            .foregroundStyle(Color.textTertiary)
                    }
                    .animation(.spring(duration: 0.3), value: selectedCycle)
                    if let perMonth = perMonthPrice {
                        Text("aylık \(perMonth)")
                            .font(.bodySmall)
                            .foregroundStyle(Color.textTertiary)
                            .transition(.opacity.combined(with: .move(edge: .bottom)))
                    }
                } else {
                    RoundedRectangle(cornerRadius: Radius.sm)
                        .fill(Color.bgTertiary)
                        .frame(width: 120, height: 28)
                        .shimmering()
                }
            }

            Divider().overlay(Color.brand.opacity(0.15))

            VStack(alignment: .leading, spacing: Spacing.sm) {
                benefitRow("paintpalette.fill", "Tüm temaları kullan")
                benefitRow("clock.fill", "Linklerini zamanlayarak yayınla")
                benefitRow("envelope.fill", "Ziyaretçilerden e-posta topla")
                benefitRow("chart.bar.fill", "3 aya kadar analitik geçmişi")
                benefitRow("rectangle.stack.fill", "3 farklı sayfa oluştur")
                benefitRow("eye.slash.fill", "\"Tıkla\" logosunu kaldır")
            }

            subscriptionTerms(for: proProduct)

            TiklaButton(
                title: ctaTitle,
                variant: .primary,
                isLoading: isPurchasing,
                isDisabled: !isProductsLoaded
            ) {
                Task { await purchase(product: proProduct) }
            }
            .accessibilityHint(isProductsLoaded ? "Pro aboneliği satın al" : "Ürünler yükleniyor, lütfen bekle")
        }
        .padding(Spacing.lg)
        .liquidGlass(fallback: Color.bgSecondary, in: RoundedRectangle(cornerRadius: Radius.xl))
        .overlay {
            RoundedRectangle(cornerRadius: Radius.xl)
                .stroke(Color.brand.opacity(0.3), lineWidth: 1.5)
        }
        .clipShape(RoundedRectangle(cornerRadius: Radius.xl))
        .accessibilityElement(children: .contain)
        .accessibilityLabel("Pro plan")
        .opacity(appeared ? 1 : 0)
        .offset(y: appeared ? 0 : 20)
        .animation(.spring(duration: 0.5, bounce: 0.1).delay(0.2), value: appeared)
    }

    private var ctaTitle: String {
        if isPurchasing { return "İşleniyor..." }
        if !isProductsLoaded { return "Yükleniyor..." }
        if storeKit.isEligibleForIntroOffer,
           let product = proProduct,
           let intro = product.subscription?.introductoryOffer,
           intro.paymentMode == .freeTrial {
            return "Ücretsiz Denemeyi Başlat"
        }
        return "Pro'ya Geç"
    }

    // MARK: - Subscription Terms

    @ViewBuilder
    private func subscriptionTerms(for product: Product?) -> some View {
        if let product {
            let period = selectedCycle == .monthly ? "ay" : "yıl"
            let hasFreeTrial = storeKit.isEligibleForIntroOffer && product.subscription?.introductoryOffer?.paymentMode == .freeTrial

            VStack(alignment: .leading, spacing: Spacing.xs) {
                if hasFreeTrial {
                    let trialDuration = trialDurationText(for: product)
                    Text("\(trialDuration) ücretsiz deneme sonrasında \(product.displayPrice)/\(period)")
                        .font(.caption)
                        .foregroundStyle(Color.textSecondary)
                }
                Text("İptal edilmediği sürece her \(period) otomatik olarak \(product.displayPrice) yenilenir.")
                    .font(.caption)
                    .foregroundStyle(Color.textTertiary)
                Text("Ayarlar → Apple Kimliği → Abonelikler'den istediğin zaman iptal edebilirsin.")
                    .font(.caption)
                    .foregroundStyle(Color.textTertiary)
            }
            .padding(Spacing.md)
            .frame(maxWidth: .infinity, alignment: .leading)
            .background(Color.bgTertiary.opacity(0.5))
            .clipShape(RoundedRectangle(cornerRadius: Radius.sm))
            .accessibilityElement(children: .combine)
        }
    }

    private func trialDurationText(for product: Product) -> String {
        guard let intro = product.subscription?.introductoryOffer else { return "" }
        switch intro.period.unit {
        case .day: return "\(intro.period.value) gün"
        case .week: return "\(intro.period.value * 7) gün"
        case .month: return "\(intro.period.value) ay"
        case .year: return "\(intro.period.value) yıl"
        @unknown default: return ""
        }
    }

    // MARK: - Business Upsell (collapsed)

    private var businessUpsellRow: some View {
        NavigationLink {
            BusinessDetailView(storeKit: storeKit, selectedCycle: selectedCycle, isPurchasing: $isPurchasing, showSuccess: $showSuccess, error: $error)
                .environment(appState)
        } label: {
            HStack(spacing: Spacing.md) {
                VStack(alignment: .leading, spacing: 2) {
                    Text("Daha fazlasına mı ihtiyacın var?")
                        .font(.bodyMedium.weight(.medium))
                        .foregroundStyle(Color.textPrimary)
                    Text("Özel tasarım, 1 yıl analitik, ajans yönetimi")
                        .font(.bodySmall)
                        .foregroundStyle(Color.textTertiary)
                }
                Spacer()
                HStack(spacing: Spacing.xs) {
                    Text("İşletme")
                        .font(.bodySmall.weight(.semibold))
                        .foregroundStyle(Color.warning)
                    Image(systemName: "chevron.right")
                        .font(.caption)
                        .foregroundStyle(Color.textTertiary)
                }
            }
            .padding(Spacing.lg)
            .background(Color.bgSecondary.opacity(0.6))
            .clipShape(RoundedRectangle(cornerRadius: Radius.lg))
            .overlay {
                RoundedRectangle(cornerRadius: Radius.lg)
                    .stroke(Color.brand.opacity(0.08), lineWidth: 1)
            }
        }
        .accessibilityLabel("İşletme planını gör")
        .accessibilityHint("Özel CSS, 1 yıl analitik ve ajans yönetimi dahil")
        .opacity(appeared ? 1 : 0)
        .offset(y: appeared ? 0 : 16)
        .animation(.spring(duration: 0.5, bounce: 0.1).delay(0.3), value: appeared)
    }

    // MARK: - Restore & Legal

    private var restoreAndLegal: some View {
        VStack(spacing: Spacing.md) {
            Button {
                Task { await storeKit.restorePurchases() }
            } label: {
                Text("Satın Almaları Geri Yükle")
                    .font(.bodySmall)
                    .foregroundStyle(Color.textTertiary)
                    .frame(minHeight: 44)
            }
            .accessibilityHint("Daha önce yapılan satın almaları geri yükler")

            VStack(spacing: Spacing.xs) {
                Text("Ödeme Apple hesabın üzerinden alınır. Abonelik, iptal edilmediği sürece otomatik olarak yenilenir. Ayarlar → Apple Kimliği → Abonelikler'den iptal edebilirsin.")
                HStack(spacing: Spacing.lg) {
                    Link("Gizlilik Politikası", destination: URL(string: "https://tikla.to/privacy")!)
                        .frame(minHeight: 44)
                    Link("Kullanım Koşulları", destination: URL(string: "https://tikla.to/terms")!)
                        .frame(minHeight: 44)
                }
            }
            .font(.caption)
            .foregroundStyle(Color.textTertiary)
            .multilineTextAlignment(.center)
            .padding(.bottom, Spacing.md)
        }
    }

    // MARK: - Success View

    @State private var checkmarkDrawn = false
    @State private var successTextVisible = false
    @State private var successButtonVisible = false
    @State private var confettiParticles: [ConfettiParticle] = []

    private var successView: some View {
        ZStack {
            Color.bgPrimary.ignoresSafeArea()

            ForEach(confettiParticles) { particle in
                Circle()
                    .fill(particle.color)
                    .frame(width: particle.size, height: particle.size)
                    .position(particle.position)
                    .opacity(particle.opacity)
            }

            VStack(spacing: Spacing.xl) {
                Spacer()

                ZStack {
                    Circle()
                        .fill(Color.success.opacity(0.12))
                        .frame(width: 104, height: 104)
                        .scaleEffect(checkmarkDrawn ? 1 : 0.5)
                        .opacity(checkmarkDrawn ? 1 : 0)

                    Circle()
                        .stroke(Color.success.opacity(0.2), lineWidth: 3)
                        .frame(width: 104, height: 104)
                        .scaleEffect(checkmarkDrawn ? 1 : 0.5)
                        .opacity(checkmarkDrawn ? 1 : 0)

                    CheckmarkShape()
                        .trim(from: 0, to: checkmarkDrawn ? 1 : 0)
                        .stroke(Color.success, style: StrokeStyle(lineWidth: 5, lineCap: .round, lineJoin: .round))
                        .frame(width: 40, height: 40)
                }

                VStack(spacing: Spacing.sm) {
                    Text("Artık Pro'sun!")
                        .font(.system(.title2, weight: .bold))
                        .foregroundStyle(Color.textPrimary)
                        .opacity(successTextVisible ? 1 : 0)
                        .offset(y: successTextVisible ? 0 : 8)

                    Text("Tüm Pro özellikler aktif.\nHaydi profilini özelleştirmeye başla.")
                        .font(.bodyMedium)
                        .foregroundStyle(Color.textTertiary)
                        .multilineTextAlignment(.center)
                        .opacity(successTextVisible ? 1 : 0)
                        .offset(y: successTextVisible ? 0 : 8)
                }

                Spacer()

                TiklaButton(title: "Harika, devam et", variant: .primary) {
                    dismiss()
                }
                .padding(.horizontal, Spacing.lg)
                .padding(.bottom, Spacing.xl)
                .opacity(successButtonVisible ? 1 : 0)
                .offset(y: successButtonVisible ? 0 : 12)
            }
            .padding()
        }
        .onAppear { runSuccessAnimation() }
        .accessibilityElement(children: .contain)
        .accessibilityLabel("Satın alma başarılı. Artık Pro'sun!")
    }

    private func runSuccessAnimation() {
        guard !UIAccessibility.isReduceMotionEnabled else {
            checkmarkDrawn = true
            successTextVisible = true
            successButtonVisible = true
            return
        }

        withAnimation(.easeOut(duration: 0.45).delay(0.15)) {
            checkmarkDrawn = true
        }

        DispatchQueue.main.asyncAfter(deadline: .now() + 0.3) {
            spawnConfetti()
        }

        withAnimation(.spring(duration: 0.4, bounce: 0.15).delay(0.5)) {
            successTextVisible = true
        }

        withAnimation(.spring(duration: 0.4, bounce: 0.1).delay(0.75)) {
            successButtonVisible = true
        }
    }

    private func spawnConfetti() {
        let colors: [Color] = [.brand, .brand400, .accent, .success, .warning]
        let screenWidth = UIScreen.main.bounds.width
        let centerX = screenWidth / 2
        let centerY: CGFloat = 280

        var particles: [ConfettiParticle] = []
        for i in 0..<24 {
            let angle = Double.random(in: 0...(2 * .pi))
            let radius = CGFloat.random(in: 40...160)
            let endX = centerX + cos(angle) * radius
            let endY = centerY + sin(angle) * radius - CGFloat.random(in: 20...80)

            particles.append(ConfettiParticle(
                id: i,
                color: colors.randomElement()!,
                size: CGFloat.random(in: 4...8),
                position: CGPoint(x: centerX, y: centerY),
                opacity: 1
            ))

            withAnimation(.easeOut(duration: Double.random(in: 0.5...0.9))) {
                confettiParticles = particles
                if let idx = confettiParticles.firstIndex(where: { $0.id == i }) {
                    confettiParticles[idx].position = CGPoint(x: endX, y: endY)
                }
            }
        }

        DispatchQueue.main.asyncAfter(deadline: .now() + 0.8) {
            withAnimation(.easeOut(duration: 0.4)) {
                for i in confettiParticles.indices {
                    confettiParticles[i].opacity = 0
                }
            }
        }
    }

    // MARK: - Helpers

    private func benefitRow(_ icon: String, _ text: String) -> some View {
        HStack(spacing: Spacing.sm) {
            Image(systemName: icon)
                .font(.caption)
                .foregroundStyle(Color.brand)
                .frame(width: 20, alignment: .center)
            Text(text)
                .font(.bodyMedium)
                .foregroundStyle(Color.textSecondary)
        }
        .accessibilityElement(children: .combine)
    }

    private func purchase(product: Product?) async {
        guard let product, !isPurchasing else { return }
        isPurchasing = true
        error = nil
        defer { isPurchasing = false }

        do {
            let result = try await storeKit.purchase(product, userID: appState.currentUser?.id)
            switch result {
            case .success:
                Haptics.success()
                if UIAccessibility.isReduceMotionEnabled {
                    showSuccess = true
                } else {
                    withAnimation(.easeInOut(duration: 0.3)) { showSuccess = true }
                }
            case .pending:
                Haptics.tap()
            case .cancelled:
                break
            }
        } catch let storeError as StoreKitError {
            self.error = turkishError(for: storeError)
        } catch {
            self.error = "Bir sorun oluştu. Lütfen tekrar dene."
        }
    }

    private func turkishError(for error: StoreKitError) -> String {
        switch error {
        case .userCancelled:
            return "Satın alma iptal edildi."
        case .networkError:
            return "İnternet bağlantın kesildi. Tekrar dene."
        case .notAvailableInStorefront:
            return "Bu ürün bölgende kullanılamıyor."
        case .systemError:
            return "App Store geçici olarak kullanılamıyor. Biraz bekleyip tekrar dene."
        default:
            return "Satın alma tamamlanamadı. İnternet bağlantını ve ödeme yöntemini kontrol edip tekrar dene."
        }
    }
}

// MARK: - Checkmark Shape

private struct CheckmarkShape: Shape {
    func path(in rect: CGRect) -> Path {
        var path = Path()
        let w = rect.width
        let h = rect.height
        path.move(to: CGPoint(x: w * 0.15, y: h * 0.5))
        path.addLine(to: CGPoint(x: w * 0.4, y: h * 0.75))
        path.addLine(to: CGPoint(x: w * 0.85, y: h * 0.25))
        return path
    }
}

// MARK: - Confetti Particle

private struct ConfettiParticle: Identifiable {
    let id: Int
    let color: Color
    let size: CGFloat
    var position: CGPoint
    var opacity: Double
}

// MARK: - Shimmer Modifier

private struct ShimmerModifier: ViewModifier {
    @State private var phase: CGFloat = 0

    func body(content: Content) -> some View {
        content
            .overlay {
                LinearGradient(
                    colors: [.clear, Color.white.opacity(0.08), .clear],
                    startPoint: .leading,
                    endPoint: .trailing
                )
                .offset(x: phase)
                .onAppear {
                    withAnimation(.linear(duration: 1.2).repeatForever(autoreverses: false)) {
                        phase = 200
                    }
                }
            }
            .clipShape(RoundedRectangle(cornerRadius: Radius.sm))
    }
}

private extension View {
    func shimmering() -> some View {
        modifier(ShimmerModifier())
    }
}

// MARK: - Business Detail View

struct BusinessDetailView: View {
    var storeKit: StoreKitManager
    var selectedCycle: PaywallView.BillingCycle
    @Binding var isPurchasing: Bool
    @Binding var showSuccess: Bool
    @Binding var error: String?
    @Environment(AppState.self) private var appState
    @Environment(\.dismiss) private var dismiss

    private var businessProduct: Product? {
        selectedCycle == .monthly ? storeKit.businessMonthly : storeKit.businessYearly
    }

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: Spacing.xl) {
                VStack(alignment: .leading, spacing: Spacing.sm) {
                    HStack(spacing: Spacing.sm) {
                        Text("İşletme")
                            .font(.system(.title2, weight: .bold))
                            .foregroundStyle(Color.textPrimary)
                        Text("KURUMSAL")
                            .font(.system(.caption2, design: .rounded).weight(.bold))
                            .foregroundStyle(Color.warning)
                            .padding(.horizontal, Spacing.sm)
                            .padding(.vertical, Spacing.xs)
                            .background(Color.warning.opacity(0.15))
                            .clipShape(Capsule())
                    }

                    if let product = businessProduct {
                        HStack(alignment: .firstTextBaseline, spacing: Spacing.xs) {
                            Text(product.displayPrice)
                                .font(.system(.title, weight: .bold))
                                .foregroundStyle(Color.textPrimary)
                            Text("/ " + (selectedCycle == .monthly ? "ay" : "yıl"))
                                .font(.bodyMedium)
                                .foregroundStyle(Color.textTertiary)
                        }

                        if storeKit.isEligibleForIntroOffer,
                           let intro = product.subscription?.introductoryOffer,
                           intro.paymentMode == .freeTrial {
                            let duration = intro.period.unit == .day
                                ? "\(intro.period.value) gün"
                                : intro.period.unit == .week
                                    ? "\(intro.period.value * 7) gün"
                                    : "\(intro.period.value) ay"
                            Text("\(duration) ücretsiz deneme")
                                .font(.bodySmall.weight(.semibold))
                                .foregroundStyle(Color.success)
                        }
                    }

                    Text("Pro'daki her şey, artı:")
                        .font(.bodySmall)
                        .foregroundStyle(Color.textTertiary)
                        .padding(.top, Spacing.xs)
                }

                Divider().overlay(Color.brand.opacity(0.15))

                VStack(alignment: .leading, spacing: Spacing.md) {
                    businessBenefitRow("paintbrush.fill", "Özel CSS ile profilini tamamen tasarla", "Her pikseli kontrol et")
                    businessBenefitRow("chart.line.uptrend.xyaxis", "1 yıllık analitik geçmişi", "Uzun vadeli trendlerini gör")
                    businessBenefitRow("person.3.fill", "Ajans oluştur ve yönet", "Müşterilerinin sayfalarını tek panelden yönet")
                    businessBenefitRow("headphones", "Öncelikli destek", "Sorularına hızlı yanıt al")
                }

                businessSubscriptionTerms

                TiklaButton(
                    title: isPurchasing ? "İşleniyor..." : "İşletme'ye Geç",
                    variant: .primary,
                    isLoading: isPurchasing,
                    isDisabled: businessProduct == nil
                ) {
                    Task { await purchaseBusiness() }
                }
            }
            .padding()
        }
        .background(Color.bgPrimary)
        .navigationTitle("İşletme Planı")
        .navigationBarTitleDisplayMode(.inline)
    }

    @ViewBuilder
    private var businessSubscriptionTerms: some View {
        if let product = businessProduct {
            let period = selectedCycle == .monthly ? "ay" : "yıl"
            let hasFreeTrial = storeKit.isEligibleForIntroOffer && product.subscription?.introductoryOffer?.paymentMode == .freeTrial

            VStack(alignment: .leading, spacing: Spacing.xs) {
                if hasFreeTrial, let intro = product.subscription?.introductoryOffer {
                    let trialText: String = {
                        switch intro.period.unit {
                        case .day: return "\(intro.period.value) gün"
                        case .week: return "\(intro.period.value * 7) gün"
                        case .month: return "\(intro.period.value) ay"
                        case .year: return "\(intro.period.value) yıl"
                        @unknown default: return ""
                        }
                    }()
                    Text("\(trialText) ücretsiz deneme sonrasında \(product.displayPrice)/\(period)")
                        .font(.caption)
                        .foregroundStyle(Color.textSecondary)
                }
                Text("İptal edilmediği sürece her \(period) otomatik olarak \(product.displayPrice) yenilenir.")
                    .font(.caption)
                    .foregroundStyle(Color.textTertiary)
                Text("Ayarlar → Apple Kimliği → Abonelikler'den istediğin zaman iptal edebilirsin.")
                    .font(.caption)
                    .foregroundStyle(Color.textTertiary)
            }
            .padding(Spacing.md)
            .frame(maxWidth: .infinity, alignment: .leading)
            .background(Color.bgTertiary.opacity(0.5))
            .clipShape(RoundedRectangle(cornerRadius: Radius.sm))
            .accessibilityElement(children: .combine)
        }
    }

    private func businessBenefitRow(_ icon: String, _ title: String, _ subtitle: String) -> some View {
        HStack(alignment: .top, spacing: Spacing.md) {
            Image(systemName: icon)
                .font(.bodyMedium)
                .foregroundStyle(Color.warning)
                .frame(width: 24, alignment: .center)
                .padding(.top, 2)
            VStack(alignment: .leading, spacing: 2) {
                Text(title)
                    .font(.bodyMedium.weight(.medium))
                    .foregroundStyle(Color.textPrimary)
                Text(subtitle)
                    .font(.bodySmall)
                    .foregroundStyle(Color.textTertiary)
            }
        }
        .accessibilityElement(children: .combine)
    }

    private func purchaseBusiness() async {
        guard let product = businessProduct, !isPurchasing else { return }
        isPurchasing = true
        error = nil
        defer { isPurchasing = false }

        do {
            let result = try await storeKit.purchase(product, userID: appState.currentUser?.id)
            switch result {
            case .success:
                Haptics.success()
                if UIAccessibility.isReduceMotionEnabled {
                    showSuccess = true
                } else {
                    withAnimation(.easeInOut(duration: 0.3)) { showSuccess = true }
                }
                dismiss()
            case .pending:
                Haptics.tap()
            case .cancelled:
                break
            }
        } catch {
            self.error = "Satın alma tamamlanamadı. İnternet bağlantını ve ödeme yöntemini kontrol edip tekrar dene."
        }
    }
}
