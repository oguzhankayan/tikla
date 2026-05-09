import SwiftUI
import NukeUI
import ClerkKit

struct OnboardingView: View {
    @Environment(AuthManager.self) private var authManager
    @Environment(AppState.self) private var appState
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    @State private var step = 1

    // Step 1 — Username
    @State private var username = ""
    @State private var usernameStatus: UsernameStatus = .idle
    @State private var usernameError: String?
    @State private var checkTask: Task<Void, Never>?

    // Step 2 — Profile
    @State private var displayName = ""
    @State private var bio = ""
    @State private var didPrefillFromApple = false
    @State private var avatarUrl: String?
    @State private var showAvatarPicker = false
    @State private var isAvatarUploading = false
    // AI data (step 3)
    @State private var aiViewModel = AIProfileViewModel()
    @State private var aiLinks: [[String: String]] = []
    @State private var aiSocialIcons: [[String: String]] = []
    @State private var aiThemeId: String? = nil

    // Focus
    enum Field: Hashable { case username, displayName, bio }
    @FocusState private var focusedField: Field?

    // Completion
    @State private var isCompleting = false
    @State private var error: String?

    // Visual state
    @State private var appeared = false
    @State private var glowPulse = false
    @State private var isFloating = false
    @State private var showConfetti = false
    @State private var cardGlow = false
    @State private var dragOffset: CGSize = .zero
    @State private var previousUsernameAvailable = false

    enum UsernameStatus: Equatable {
        case idle, checking, available, taken, invalid
    }

    private var canProceedStep1: Bool {
        username.count >= 3 && usernameStatus == .available
    }

    var body: some View {
        ZStack {
            Color.bgPrimary.ignoresSafeArea()

            // Animated ambient background
            backgroundGradient

            VStack(spacing: 0) {
                // Header — logo + step indicator
                headerView
                    .padding(.top, Spacing.md)
                    .padding(.bottom, Spacing.md)

                // Content
                ScrollView {
                    VStack(spacing: Spacing.xl) {
                        switch step {
                        case 1:
                            step1View
                                .transition(.asymmetric(
                                    insertion: .move(edge: .trailing).combined(with: .opacity),
                                    removal: .move(edge: .leading).combined(with: .opacity)
                                ))
                        case 3:
                            step3View
                                .transition(.asymmetric(
                                    insertion: .move(edge: .trailing).combined(with: .opacity),
                                    removal: .move(edge: .leading).combined(with: .opacity)
                                ))
                        default:
                            step2View
                                .transition(.asymmetric(
                                    insertion: .move(edge: .trailing).combined(with: .opacity),
                                    removal: .move(edge: .leading).combined(with: .opacity)
                                ))
                        }
                    }
                    .padding(.horizontal, Spacing.lg)
                    .padding(.bottom, Spacing.lg)
                    .animation(.spring(duration: 0.35, bounce: 0), value: step)
                }
                .scrollDismissesKeyboard(.interactively)
                .onTapGesture { focusedField = nil }

                // Profile preview — pinned to bottom
                profilePreview
                    .padding(.horizontal, Spacing.lg)
                    .padding(.bottom, Spacing.lg)
            }
        }
        .sheet(isPresented: $showAvatarPicker) {
            MediaPickerView(type: .avatar, onLoadingChange: { loading in
                isAvatarUploading = loading
            }) { url in
                avatarUrl = url
            }
        }
        .onAppear {
            appeared = true
            prefillFromAuthProvider()
            guard !reduceMotion else { return }
            withAnimation(.easeInOut(duration: 3).repeatForever(autoreverses: true)) {
                isFloating = true
            }
            withAnimation(.easeInOut(duration: 2.5).repeatForever(autoreverses: true)) {
                glowPulse = true
            }
        }
        .onDisappear {
            checkTask?.cancel()
        }
    }

    // MARK: - Ambient Background

    // Step-specific colors for dramatic theme shifts
    private var stepPrimaryColor: Color {
        switch step {
        case 1: Color.brand      // violet — identity
        case 2: Color.accent     // coral — energy
        default: Color(hex: "FFB547") // warm amber — celebration
        }
    }

    private var stepSecondaryColor: Color {
        switch step {
        case 1: Color.brand700
        case 2: Color.brand
        default: Color.accent
        }
    }

    private var backgroundGradient: some View {
        ZStack {
            Color.bgPrimary
            // Primary glow — gentle top wash
            RadialGradient(
                colors: [stepPrimaryColor.opacity(glowPulse ? 0.18 : 0.10), .clear],
                center: .top,
                startRadius: 0,
                endRadius: 400
            )
            // Secondary accent glow — very subtle warmth
            RadialGradient(
                colors: [stepSecondaryColor.opacity(0.06), .clear],
                center: .init(x: 0.8, y: 0.7),
                startRadius: 0,
                endRadius: 280
            )
        }
        .animation(.easeInOut(duration: 0.85), value: step)
        .ignoresSafeArea()
    }

    // MARK: - Header

    private var headerView: some View {
        // Minimal step indicator — just dots with labels
        HStack(spacing: Spacing.xxl) {
            stepIndicator(index: 1, label: "Link", icon: "link")
            stepIndicator(index: 2, label: "Profil", icon: "person.crop.circle")
            stepIndicator(index: 3, label: "AI", icon: "sparkles")
        }
        .onboardEntry(appeared: appeared, index: 0, reduceMotion: reduceMotion)
    }

    private func stepIndicator(index: Int, label: String, icon: String) -> some View {
        let isActive = index == step
        let isDone = index < step

        return VStack(spacing: Spacing.xs) {
            ZStack {
                Circle()
                    .fill(isActive ? Color.brand.opacity(0.15) : isDone ? Color.brand.opacity(0.1) : Color.bgTertiary.opacity(0.6))
                    .frame(width: 36, height: 36)

                if isDone {
                    Image(systemName: "checkmark")
                        .font(.iconSmall.weight(.bold))
                        .foregroundStyle(Color.brand)
                } else {
                    Image(systemName: icon)
                        .font(.iconSmall)
                        .foregroundStyle(isActive ? Color.brand : Color.textTertiary)
                }
            }

            Text(label)
                .font(.caption)
                .foregroundStyle(isActive ? Color.textPrimary : Color.textTertiary)
        }
        .animation(.spring(duration: 0.3), value: step)
        .accessibilityLabel("Adım \(index): \(label)")
        .accessibilityValue(isActive ? "Geçerli adım" : isDone ? "Tamamlandı" : "")
    }

    // MARK: - Step 1: Username

    private var step1View: some View {
        VStack(spacing: Spacing.xl) {
            // Header
            VStack(spacing: Spacing.sm) {
                Text("Hoş geldin!")
                    .font(.system(.title2, weight: .bold))
                    .foregroundStyle(Color.textPrimary)

                Text("Önce sana özel bir link oluşturalım")
                    .font(.bodyMedium)
                    .foregroundStyle(Color.textTertiary)
            }
            .multilineTextAlignment(.center)
            .padding(.top, Spacing.lg)

            // Username input
            VStack(alignment: .leading, spacing: Spacing.sm) {
                Text("Kullanıcı Adın")
                    .font(.bodyMedium.weight(.medium))
                    .foregroundStyle(Color.textSecondary)

                HStack {
                    Text("tikla.to/")
                        .font(.mono)
                        .foregroundStyle(Color.textTertiary)

                    TextField("kullaniciadi", text: $username)
                        .font(.bodyMedium)
                        .textInputAutocapitalization(.never)
                        .autocorrectionDisabled()
                        .focused($focusedField, equals: .username)
                        .onChange(of: username) { _, newValue in
                            let cleaned = newValue.lowercased()
                                .replacingOccurrences(of: "[^a-z0-9._]", with: "", options: .regularExpression)
                                .prefix(15)
                            username = String(cleaned)
                            usernameStatus = .idle
                            usernameError = nil

                            checkTask?.cancel()
                            if username.count >= 3 {
                                checkTask = Task {
                                    try? await Task.sleep(for: .milliseconds(400))
                                    if !Task.isCancelled {
                                        await checkUsername()
                                    }
                                }
                            }
                        }

                    // Status icon
                    Group {
                        switch usernameStatus {
                        case .checking:
                            ProgressView()
                                .scaleEffect(0.7)
                        case .available:
                            Image(systemName: "checkmark.circle.fill")
                                .foregroundStyle(Color.success)
                                .transition(.scale.combined(with: .opacity))
                        case .taken, .invalid:
                            Image(systemName: "xmark.circle.fill")
                                .foregroundStyle(Color.error)
                                .transition(.scale.combined(with: .opacity))
                        case .idle:
                            EmptyView()
                        }
                    }
                    .frame(width: 20)
                    .animation(.spring(duration: 0.25), value: usernameStatus)
                }
                .padding(Spacing.md)
                .background(Color.bgTertiary.opacity(0.5))
                .clipShape(RoundedRectangle(cornerRadius: Radius.md))
                .overlay {
                    RoundedRectangle(cornerRadius: Radius.md)
                        .stroke(
                            usernameStatus == .available ? Color.success.opacity(0.4) :
                            usernameStatus == .taken || usernameStatus == .invalid ? Color.error.opacity(0.4) :
                            Color.borderDefault,
                            lineWidth: 1
                        )
                }
                .animation(.easeOut(duration: 0.2), value: usernameStatus)

                // Status text
                Group {
                    if let usernameError {
                        Label(usernameError, systemImage: "exclamationmark.triangle.fill")
                            .font(.bodySmall)
                            .foregroundStyle(Color.error)
                    } else if usernameStatus == .available {
                        Label("Bu kullanıcı adı uygun!", systemImage: "checkmark.circle")
                            .font(.bodySmall)
                            .foregroundStyle(Color.success)
                    } else {
                        Text("3-15 karakter · Küçük harf, rakam, nokta ve alt çizgi")
                            .font(.caption)
                            .foregroundStyle(Color.textTertiary)
                    }
                }
                .animation(.easeOut(duration: 0.2), value: usernameStatus)
            }

            // Continue button
            TiklaButton(
                title: "Hadi Devam!",
                icon: "arrow.right",
                isDisabled: !canProceedStep1
            ) {
                Haptics.tap()
                focusedField = nil
                withAnimation { step = 2 }
            }
        }
        .padding(.vertical, Spacing.md)
    }

    // MARK: - Step 2: Profile

    private var step2View: some View {
        VStack(spacing: Spacing.xl) {
            // Header
            VStack(spacing: Spacing.sm) {
                Text("Profilini Tamamla")
                    .font(.system(.title2, weight: .bold))
                    .foregroundStyle(Color.textPrimary)
                Text("Ziyaretçilerin seni tanısın")
                    .font(.bodyMedium)
                    .foregroundStyle(Color.textTertiary)
            }
            .multilineTextAlignment(.center)
            .padding(.top, Spacing.lg)

            // Avatar
            Button {
                showAvatarPicker = true
            } label: {
                ZStack {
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
                .frame(width: 96, height: 96)
                .clipShape(Circle())
                .overlay {
                    Circle().stroke(Color.brand.opacity(0.2), lineWidth: 2)
                }
                .overlay {
                    if isAvatarUploading {
                        Circle().fill(Color.black.opacity(0.5))
                        ProgressView().tint(.white)
                    }
                }
                .overlay(alignment: .bottomTrailing) {
                    Image(systemName: "camera.circle.fill")
                        .font(.titleLarge)
                        .foregroundStyle(Color.brand)
                        .background(Circle().fill(Color.bgSecondary).padding(-2))
                }
            }
            .buttonStyle(.plain)
            .accessibilityLabel("Profil fotoğrafı seç")

            // AI data ready indicator
            if !aiLinks.isEmpty || !aiSocialIcons.isEmpty || aiThemeId != nil {
                HStack(spacing: Spacing.xs) {
                    Image(systemName: "checkmark.circle.fill")
                        .foregroundStyle(Color.success)
                        .font(.bodySmall)
                    Text("AI profil verileri hazır · \(aiLinks.count) link · \(aiSocialIcons.count) sosyal ikon")
                        .font(.bodySmall)
                        .foregroundStyle(Color.success)
                }
                .transition(.scale.combined(with: .opacity))
            } else {
                // AI Profile CTA — prominent card
                Button {
                    focusedField = nil
                    Haptics.tap()
                    withAnimation { step = 3 }
                } label: {
                    HStack(spacing: Spacing.md) {
                        Image(systemName: "wand.and.sparkles")
                            .font(.titleMedium)
                            .foregroundStyle(.white)
                            .frame(width: 44, height: 44)
                            .background(
                                LinearGradient(colors: [Color(hex: "7c3aed"), .brand], startPoint: .topLeading, endPoint: .bottomTrailing)
                            )
                            .clipShape(RoundedRectangle(cornerRadius: Radius.sm))

                        VStack(alignment: .leading, spacing: 2) {
                            Text("AI ile doldur")
                                .font(.bodyMedium.weight(.bold))
                                .foregroundStyle(Color.textPrimary)
                            Text("Bio, link ve tema saniyeler içinde hazır")
                                .font(.caption)
                                .foregroundStyle(Color.textTertiary)
                        }

                        Spacer()

                        Image(systemName: "chevron.right")
                            .font(.bodySmall.weight(.semibold))
                            .foregroundStyle(Color.brand)
                    }
                    .padding(Spacing.md)
                    .background(Color.brand.opacity(0.08))
                    .clipShape(RoundedRectangle(cornerRadius: Radius.md))
                    .overlay {
                        RoundedRectangle(cornerRadius: Radius.md)
                            .stroke(Color.brand.opacity(0.3), lineWidth: 1)
                    }
                }
                .buttonStyle(.plain)
                .accessibilityLabel("Yapay zeka ile profil bilgilerini otomatik oluştur")
            }

            // Fields
            VStack(spacing: Spacing.lg) {
                VStack(alignment: .leading, spacing: Spacing.sm) {
                    HStack(spacing: 6) {
                        Text("Görünen İsim")
                            .font(.bodyMedium.weight(.medium))
                            .foregroundStyle(Color.textSecondary)
                        Text("(isteğe bağlı)")
                            .font(.bodySmall)
                            .foregroundStyle(Color.textTertiary)
                    }

                    TextField("Profilinde görünecek ad", text: $displayName)
                        .font(.bodyMedium)
                        .focused($focusedField, equals: .displayName)
                        .padding(Spacing.md)
                        .background(Color.bgTertiary.opacity(0.5))
                        .clipShape(RoundedRectangle(cornerRadius: Radius.md))
                        .overlay {
                            RoundedRectangle(cornerRadius: Radius.md)
                                .stroke(Color.borderDefault, lineWidth: 1)
                        }

                    if didPrefillFromApple {
                        Label("Apple hesabından otomatik dolduruldu — istersen değiştir.", systemImage: "applelogo")
                            .font(.bodySmall)
                            .foregroundStyle(Color.textTertiary)
                    }
                }

                VStack(alignment: .leading, spacing: Spacing.sm) {
                    HStack {
                        Text("Hakkında")
                            .font(.bodyMedium.weight(.medium))
                            .foregroundStyle(Color.textSecondary)
                        Text("(isteğe bağlı)")
                            .font(.bodySmall)
                            .foregroundStyle(Color.textTertiary)
                        Spacer()
                        Text("\(bio.count)/160")
                            .font(.caption)
                            .foregroundStyle(bio.count >= 150 ? Color.warning : Color.textTertiary)
                    }

                    TextEditor(text: $bio)
                        .font(.bodyMedium)
                        .frame(minHeight: 80)
                        .scrollContentBackground(.hidden)
                        .padding(Spacing.sm)
                        .background(Color.bgTertiary.opacity(0.5))
                        .clipShape(RoundedRectangle(cornerRadius: Radius.md))
                        .overlay {
                            RoundedRectangle(cornerRadius: Radius.md)
                                .stroke(Color.borderDefault, lineWidth: 1)
                        }
                        .onChange(of: bio) { _, newValue in
                            if newValue.count > 160 {
                                bio = String(newValue.prefix(160))
                            }
                        }
                        .overlay(alignment: .topLeading) {
                            if bio.isEmpty {
                                Text("Kendini kısaca tanıt...")
                                    .font(.bodyMedium)
                                    .foregroundStyle(Color.textTertiary.opacity(0.5))
                                    .padding(Spacing.sm)
                                    .padding(.top, Spacing.sm)
                                    .allowsHitTesting(false)
                            }
                        }
                }
            }

            if let error {
                Label(error, systemImage: "exclamationmark.triangle.fill")
                    .font(.bodySmall)
                    .foregroundStyle(Color.error)
            }

            // Actions
            VStack(spacing: Spacing.md) {
                HStack(spacing: Spacing.md) {
                    TiklaButton(
                        title: "Geri",
                        variant: .secondary,
                        isFullWidth: false
                    ) {
                        focusedField = nil
                        withAnimation { step = 1 }
                        Task {
                            try? await Task.sleep(for: .milliseconds(400))
                            focusedField = .username
                        }
                    }

                    TiklaButton(
                        title: "Başlayalım!",
                        icon: "sparkles",
                        isLoading: isCompleting
                    ) {
                        Haptics.impact()
                        Task { await completeOnboarding() }
                    }
                }

            }
        }
        .padding(.vertical, Spacing.md)
    }

    // MARK: - Profile Preview (Overdrive)

    private var profilePreview: some View {
        ZStack {
            ConfettiView(isActive: $showConfetti)
                .frame(height: 120)

            VStack(spacing: 0) {
                // Live preview card
                HStack(spacing: Spacing.md) {
                    // Avatar
                    ZStack {
                        if let avatarUrl, let url = ImageURL.variant(avatarUrl, .sm) {
                            LazyImage(url: url) { state in
                                if let image = state.image {
                                    image.resizable().aspectRatio(contentMode: .fill)
                                } else {
                                    miniAvatarPlaceholder
                                }
                            }
                            .transition(.scale.combined(with: .opacity))
                        } else {
                            miniAvatarPlaceholder
                        }
                    }
                    .frame(width: 36, height: 36)
                    .clipShape(Circle())
                    .overlay {
                        Circle()
                            .stroke(usernameStatus == .available ? Color.success.opacity(0.4) : Color.brand.opacity(0.2), lineWidth: 1.5)
                    }
                    .animation(.spring(duration: 0.4), value: avatarUrl)

                    VStack(alignment: .leading, spacing: 2) {
                        Text(displayName.isEmpty ? (username.isEmpty ? "kullaniciadi" : username) : displayName)
                            .font(.bodyMedium.weight(.semibold))
                            .foregroundStyle(Color.textPrimary)
                            .contentTransition(.numericText())
                            .animation(.spring(duration: 0.25), value: displayName.isEmpty ? username : displayName)

                        HStack(spacing: 0) {
                            Text("tikla.to/")
                                .font(.caption)
                                .foregroundStyle(Color.textTertiary)
                            Text(username.isEmpty ? "..." : username)
                                .font(.caption.weight(.medium))
                                .foregroundStyle(usernameStatus == .available ? Color.success : Color.textSecondary)
                                .contentTransition(.numericText())
                                .animation(.spring(duration: 0.2), value: username)
                        }
                    }

                    Spacer()

                    if usernameStatus == .available {
                        Image(systemName: "checkmark.seal.fill")
                            .foregroundStyle(Color.success)
                            .font(.bodyLarge)
                            .transition(.scale.combined(with: .opacity))
                    }
                }
                .padding(Spacing.lg)
                .background {
                    RoundedRectangle(cornerRadius: Radius.lg)
                        .fill(Color.bgSecondary)
                        .shadow(
                            color: cardGlow ? Color.success.opacity(0.15) : Color.clear,
                            radius: cardGlow ? 16 : 0
                        )
                }
                .overlay {
                    RoundedRectangle(cornerRadius: Radius.lg)
                        .stroke(
                            cardGlow ? Color.success.opacity(0.3) : Color.borderDefault,
                            lineWidth: cardGlow ? 1.5 : 0.5
                        )
                }
                .clipShape(RoundedRectangle(cornerRadius: Radius.lg))
                // 3D tilt on drag
                .rotation3DEffect(
                    .degrees(Double(dragOffset.width) / 8),
                    axis: (x: 0, y: 1, z: 0),
                    perspective: 0.5
                )
                .rotation3DEffect(
                    .degrees(Double(-dragOffset.height) / 12),
                    axis: (x: 1, y: 0, z: 0),
                    perspective: 0.5
                )
                .gesture(
                    DragGesture()
                        .onChanged { value in
                            dragOffset = CGSize(
                                width: max(-30, min(30, value.translation.width)),
                                height: max(-20, min(20, value.translation.height))
                            )
                        }
                        .onEnded { _ in
                            withAnimation(.spring(duration: 0.5, bounce: 0.3)) {
                                dragOffset = .zero
                            }
                        }
                )
                .animation(.spring(duration: 0.3), value: cardGlow)
            }
        }
        .onChange(of: usernameStatus) { _, new in
            if new == .available && !previousUsernameAvailable {
                withAnimation(.spring(duration: 0.3)) { cardGlow = true }
                if !reduceMotion { showConfetti = true }
                Haptics.success()
                Task {
                    try? await Task.sleep(for: .seconds(2))
                    withAnimation(.easeOut(duration: 0.5)) { cardGlow = false }
                }
            }
            previousUsernameAvailable = (new == .available)
        }
    }

    // MARK: - Placeholders

    private var avatarPlaceholder: some View {
        LinearGradient(
            colors: [Color.brand, Color.brand700],
            startPoint: .topLeading,
            endPoint: .bottomTrailing
        )
        .overlay {
            Image(systemName: "camera")
                .font(.titleLarge)
                .foregroundStyle(.white.opacity(0.7))
        }
    }

    private var miniAvatarPlaceholder: some View {
        LinearGradient(
            colors: [Color.brand, Color.brand700],
            startPoint: .topLeading,
            endPoint: .bottomTrailing
        )
        .frame(width: 36, height: 36)
        .clipShape(Circle())
    }

    // MARK: - Step 3: AI Profile

    private var step3View: some View {
        VStack(spacing: Spacing.xl) {
            // Header with contextual illustration
            VStack(spacing: Spacing.md) {
                ZStack {
                    // Outer glow — amber warmth for celebration
                    Circle()
                        .fill(
                            RadialGradient(
                                colors: [stepPrimaryColor.opacity(0.15), .clear],
                                center: .center,
                                startRadius: 20,
                                endRadius: 50
                            )
                        )
                        .frame(width: 100, height: 100)

                    Circle()
                        .fill(
                            LinearGradient(
                                colors: [stepPrimaryColor, stepSecondaryColor],
                                startPoint: .topLeading,
                                endPoint: .bottomTrailing
                            )
                        )
                        .frame(width: 64, height: 64)

                    Image(systemName: "wand.and.sparkles")
                        .font(.system(size: 28, weight: .bold))
                        .foregroundStyle(.white)
                }
                .shadow(color: stepPrimaryColor.opacity(0.3), radius: 16, y: 6)
                .accessibilityHidden(true)

                VStack(spacing: Spacing.xs) {
                    Text("AI ile Profil Oluştur")
                        .font(.system(.title, weight: .bold))
                        .foregroundStyle(Color.textPrimary)
                    Text("Kendini anlat, gerisini AI halletsin")
                        .font(.bodyMedium)
                        .foregroundStyle(Color.textTertiary)
                }
                .multilineTextAlignment(.center)
            }

            if aiViewModel.hasResult {
                // Result view
                VStack(spacing: Spacing.lg) {
                    Text("Öneriler Hazır ✨")
                        .font(.titleMedium)
                        .foregroundStyle(Color.textPrimary)

                    if let name = aiViewModel.generatedDisplayName {
                        aiResultRow(label: "Görünen İsim", value: name, icon: "person")
                    }
                    if let bio = aiViewModel.generatedBio {
                        aiResultRow(label: "Biyografi", value: bio, icon: "text.alignleft")
                    }
                    if !aiViewModel.generatedLinks.isEmpty {
                        aiResultRow(
                            label: "\(aiViewModel.generatedLinks.count) link oluşturulacak",
                            value: aiViewModel.generatedLinks.compactMap { $0["title"] }.joined(separator: ", "),
                            icon: "link"
                        )
                    }
                    if !aiViewModel.generatedSocialIcons.isEmpty {
                        aiResultRow(
                            label: "\(aiViewModel.generatedSocialIcons.count) sosyal ikon",
                            value: aiViewModel.generatedSocialIcons.compactMap { $0["platform"] }.joined(separator: ", "),
                            icon: "person.2"
                        )
                    }

                    TiklaButton(title: "Uygula ve Geri Dön", icon: "checkmark") {
                        applyAIResults()
                        Haptics.success()
                        withAnimation { step = 2 }
                    }

                    Button {
                        aiViewModel.hasResult = false
                        aiViewModel.generatedBio = nil
                        aiViewModel.generatedDisplayName = nil
                        aiViewModel.generatedTheme = nil
                        aiViewModel.generatedLinks = []
                        aiViewModel.generatedSocialIcons = []
                    } label: {
                        Text("Tekrar Oluştur")
                            .font(.bodyMedium)
                            .foregroundStyle(Color.textTertiary)
                    }
                    .frame(maxWidth: .infinity)
                }
            } else {
                // Input form
                VStack(spacing: Spacing.lg) {
                    // Description
                    VStack(alignment: .leading, spacing: Spacing.sm) {
                        Text("Kendini Anlat")
                            .font(.bodyMedium.weight(.medium))
                            .foregroundStyle(Color.textSecondary)

                        TextEditor(text: $aiViewModel.description)
                            .font(.bodyMedium)
                            .frame(minHeight: 100)
                            .scrollContentBackground(.hidden)
                            .padding(Spacing.sm)
                            .background(Color.bgTertiary.opacity(0.5))
                            .clipShape(RoundedRectangle(cornerRadius: Radius.md))
                            .overlay {
                                RoundedRectangle(cornerRadius: Radius.md)
                                    .stroke(Color.borderDefault, lineWidth: 1)
                            }
                            .overlay(alignment: .topLeading) {
                                if aiViewModel.description.isEmpty {
                                    Text("Moda içerik üreticisiyim, Instagram ve TikTok'ta paylaşım yapıyorum...")
                                        .font(.bodyMedium)
                                        .foregroundStyle(Color.textTertiary.opacity(0.5))
                                        .padding(Spacing.sm)
                                        .padding(.top, Spacing.sm)
                                        .allowsHitTesting(false)
                                }
                            }
                        Text("\(aiViewModel.description.count)/500")
                            .font(.caption)
                            .foregroundStyle(aiViewModel.description.count > 500 ? Color.error : Color.textTertiary)
                    }

                    // Social links (optional)
                    VStack(alignment: .leading, spacing: Spacing.sm) {
                        HStack(spacing: 4) {
                            Text("Sosyal Medya Linklerin")
                                .font(.bodyMedium.weight(.medium))
                                .foregroundStyle(Color.textSecondary)
                            Text("(opsiyonel)")
                                .font(.caption)
                                .foregroundStyle(Color.textTertiary)
                        }

                        TextEditor(text: $aiViewModel.socialLinks)
                            .font(.bodyMedium)
                            .frame(minHeight: 70)
                            .scrollContentBackground(.hidden)
                            .padding(Spacing.sm)
                            .background(Color.bgTertiary.opacity(0.5))
                            .clipShape(RoundedRectangle(cornerRadius: Radius.md))
                            .overlay {
                                RoundedRectangle(cornerRadius: Radius.md)
                                    .stroke(Color.borderDefault, lineWidth: 1)
                            }
                            .overlay(alignment: .topLeading) {
                                if aiViewModel.socialLinks.isEmpty {
                                    Text("https://instagram.com/kullaniciadi\nhttps://tiktok.com/@kullaniciadi")
                                        .font(.bodyMedium)
                                        .foregroundStyle(Color.textTertiary.opacity(0.5))
                                        .padding(Spacing.sm)
                                        .padding(.top, Spacing.sm)
                                        .allowsHitTesting(false)
                                }
                            }
                        Text("Her satıra bir link")
                            .font(.caption)
                            .foregroundStyle(Color.textTertiary)
                    }

                    if let error = aiViewModel.error {
                        Label(error, systemImage: "exclamationmark.triangle.fill")
                            .font(.bodySmall)
                            .foregroundStyle(Color.error)
                    }
                }

                VStack(spacing: Spacing.md) {
                    TiklaButton(
                        title: "Oluştur",
                        icon: "sparkles",
                        isLoading: aiViewModel.isGenerating
                    ) {
                        Task { await aiViewModel.generate() }
                    }
                    .disabled(aiViewModel.description.count < 10 || aiViewModel.description.count > 500 || aiViewModel.isGenerating)

                    Button {
                        withAnimation { step = 2 }
                    } label: {
                        Text("Geri")
                            .font(.bodyMedium)
                            .foregroundStyle(Color.textTertiary)
                    }
                    .frame(maxWidth: .infinity)
                }
            }
        }
        .padding(.vertical, Spacing.md)
    }

    private func aiResultRow(label: String, value: String, icon: String) -> some View {
        VStack(alignment: .leading, spacing: Spacing.xs) {
            Label(label, systemImage: icon)
                .font(.bodySmall.weight(.medium))
                .foregroundStyle(Color.textSecondary)
            Text(value)
                .font(.bodyMedium)
                .foregroundStyle(Color.textPrimary)
                .lineLimit(3)
        }
        .padding(Spacing.md)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(Color.bgSecondary.opacity(0.6))
        .clipShape(RoundedRectangle(cornerRadius: Radius.md))
    }

    private func applyAIResults() {
        if let name = aiViewModel.generatedDisplayName, !name.isEmpty { displayName = name }
        if let bio = aiViewModel.generatedBio, !bio.isEmpty { self.bio = bio }
        aiLinks = aiViewModel.generatedLinks
        aiSocialIcons = aiViewModel.generatedSocialIcons
        aiThemeId = aiViewModel.generatedTheme
    }

    // MARK: - Auth provider prefill

    /// Prefill display name from the auth provider (e.g. Sign in with Apple)
    /// so users aren't asked to re-enter info already supplied by the system.
    private func prefillFromAuthProvider() {
        guard displayName.isEmpty, let user = Clerk.shared.user else { return }
        let parts = [user.firstName, user.lastName].compactMap { $0?.trimmingCharacters(in: .whitespaces) }.filter { !$0.isEmpty }
        let name = parts.joined(separator: " ")
        if !name.isEmpty {
            displayName = name
            didPrefillFromApple = true
        }
    }

    // MARK: - API

    private func checkUsername() async {
        guard username.count >= 3 else { return }

        if username.count > 15 {
            usernameStatus = .invalid
            usernameError = "En fazla 15 karakter olabilir"
            return
        }

        usernameStatus = .checking

        struct CheckResponse: Decodable {
            let available: Bool
            let error: String?
        }

        do {
            let response: CheckResponse = try await APIClient.shared.get(
                .onboardingCheckUsername,
                query: ["username": username]
            )
            if response.available {
                usernameStatus = .available
                usernameError = nil
            } else {
                usernameStatus = .taken
                usernameError = response.error ?? "Bu kullanıcı adı alınmış"
            }
        } catch {
            usernameStatus = .idle
            usernameError = nil
        }
    }

    private func completeOnboarding() async {
        isCompleting = true
        defer { isCompleting = false }
        error = nil

        struct AIThemeBody: Encodable {
            let themeId: String
        }

        struct OnboardingBody: Encodable {
            let username: String
            let displayName: String?
            let bio: String?
            let avatarUrl: String?
            let aiLinks: [[String: String]]?
            let aiSocialIcons: [[String: String]]?
            let aiTheme: AIThemeBody?
        }

        struct OnboardingResponse: Decodable {
            let user: User
        }

        let themeBody = aiThemeId.map { AIThemeBody(themeId: $0) }

        do {
            let response: OnboardingResponse = try await APIClient.shared.post(
                .onboardingComplete,
                body: OnboardingBody(
                    username: username,
                    displayName: displayName.isEmpty ? nil : displayName,
                    bio: bio.isEmpty ? nil : bio,
                    avatarUrl: avatarUrl,
                    aiLinks: aiLinks.isEmpty ? nil : aiLinks,
                    aiSocialIcons: aiSocialIcons.isEmpty ? nil : aiSocialIcons,
                    aiTheme: themeBody
                )
            )
            Haptics.success()
            authManager.didCompleteOnboarding(user: response.user)
        } catch let apiError as APIError {
            if case .serverError(let code, let msg) = apiError, code == 409 {
                error = msg ?? "Bu kullanıcı adı zaten kullanılıyor"
                withAnimation { step = 1 }
                usernameStatus = .taken
                usernameError = msg ?? "Bu kullanıcı adı alınmış"
            } else {
                error = apiError.errorDescription
            }
        } catch {
            self.error = "İşlem tamamlanamadı. Tekrar deneyin."
        }
    }
}

// MARK: - Entry Animation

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
    func onboardEntry(
        appeared: Bool,
        index: Int,
        reduceMotion: Bool,
        fromY: CGFloat = 10
    ) -> some View {
        modifier(OnboardEntryModifier(
            appeared: appeared,
            index: index,
            reduceMotion: reduceMotion,
            fromY: fromY
        ))
    }
}

