import SwiftUI
import AuthenticationServices
import ClerkKit

struct LoginView: View {
    @Environment(AuthManager.self) private var authManager
    @Environment(\.colorScheme) private var colorScheme
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    @State private var appeared = false
    @State private var glowPulse = false

    // Email flow
    @State private var email = ""
    @State private var isSendingCode = false
    @State private var pendingSignIn: SignIn?
    @State private var pendingSignUp: SignUp?
    @State private var showCodeSheet = false

    // Loading per-provider
    @State private var isAppleLoading = false
    @State private var isGoogleLoading = false

    // Error + last-failed retry hook
    @State private var errorMessage: String?
    @State private var retryAction: (() -> Void)?

    // Last successful auth method — surfaces a "Geçen sefer kullandığın" hint
    @AppStorage("tikla.lastAuthProvider") private var lastAuthProvider: String = ""

    @FocusState private var isEmailFocused: Bool

    private var isValidEmail: Bool {
        let trimmed = email.trimmingCharacters(in: .whitespaces)
        guard trimmed.contains("@"), trimmed.contains(".") else { return false }
        return trimmed.count >= 5
    }

    var body: some View {
        ZStack {
            // Layered background
            backgroundLayer

            ScrollView {
                VStack(spacing: 0) {
                    // Hero — logo + tagline
                    heroSection
                        .padding(.top, Spacing.xxl + Spacing.md)
                        .padding(.bottom, Spacing.xxl)

                    // Auth providers — email primary on top, social fallbacks below
                    VStack(spacing: Spacing.sm) {
                        VStack(spacing: 6) {
                            lastUsedPill(for: "email")
                            emailSection
                        }
                        .loginEntry(appeared: appeared, index: 1, reduceMotion: reduceMotion)

                        dividerSection
                            .padding(.vertical, Spacing.md)
                            .loginEntry(appeared: appeared, index: 2, reduceMotion: reduceMotion)

                        VStack(spacing: 6) {
                            lastUsedPill(for: "apple")
                            appleButton
                        }
                        .loginEntry(appeared: appeared, index: 3, reduceMotion: reduceMotion)

                        VStack(spacing: 6) {
                            lastUsedPill(for: "google")
                            googleButton
                        }
                        .loginEntry(appeared: appeared, index: 4, reduceMotion: reduceMotion)
                    }
                    .padding(.horizontal, Spacing.xl)

                    if let errorMessage {
                        VStack(spacing: Spacing.sm) {
                            Label(errorMessage, systemImage: "exclamationmark.triangle.fill")
                                .font(.bodySmall)
                                .foregroundStyle(Color.error)
                                .multilineTextAlignment(.center)

                            if let retryAction {
                                Button {
                                    Haptics.tap()
                                    retryAction()
                                } label: {
                                    Label("Tekrar dene", systemImage: "arrow.clockwise")
                                        .font(.bodySmall.weight(.semibold))
                                        .foregroundStyle(Color.brand)
                                }
                                .buttonStyle(.plain)
                                .accessibilityLabel("Tekrar dene")
                            }
                        }
                        .padding(.horizontal, Spacing.xl)
                        .padding(.top, Spacing.md)
                        .transition(.opacity.combined(with: .move(edge: .top)))
                    }

                    Spacer(minLength: Spacing.xl)

                    legalFooter
                        .padding(.top, Spacing.lg)
                        .padding(.bottom, Spacing.lg)
                        .loginEntry(appeared: appeared, index: 5, reduceMotion: reduceMotion)
                }
                .frame(minHeight: UIScreen.main.bounds.height - 60)
            }
            .scrollDismissesKeyboard(.interactively)
        }
        .sheet(isPresented: $showCodeSheet) {
            EmailCodeSheet(
                email: email,
                signIn: pendingSignIn,
                signUp: pendingSignUp,
                onSuccess: {
                    showCodeSheet = false
                    lastAuthProvider = "email"
                    Task { await authManager.didSignIn() }
                },
                onResend: { await resendCode() }
            )
            .presentationDetents([.medium, .large])
            .presentationDragIndicator(.visible)
            .presentationBackground(Color.bgSecondary)
        }
        .onAppear {
            withAnimation(.spring(duration: 0.6, bounce: 0)) { appeared = true }
            guard !reduceMotion else { return }
            withAnimation(.easeInOut(duration: 3.0).repeatForever(autoreverses: true)) {
                glowPulse = true
            }
        }
    }

    // MARK: - Last-used method pill

    @ViewBuilder
    private func lastUsedPill(for provider: String) -> some View {
        if lastAuthProvider == provider {
            HStack(spacing: 4) {
                Circle()
                    .fill(Color.brand)
                    .frame(width: 5, height: 5)
                Text("Geçen sefer kullandığın")
                    .font(.caption)
                    .foregroundStyle(Color.textSecondary)
            }
            .padding(.horizontal, 10)
            .padding(.vertical, 4)
            .background(Color.brand.opacity(0.12))
            .clipShape(Capsule())
            .overlay {
                Capsule().stroke(Color.brand.opacity(0.25), lineWidth: 1)
            }
            .accessibilityLabel("Geçen sefer kullandığın yöntem")
        }
    }

    // MARK: - Background

    private var backgroundLayer: some View {
        ZStack {
            Color.bgPrimary
                .ignoresSafeArea()

            // Single understated brand glow centered behind the hero — the only light source.
            RadialGradient(
                colors: [
                    Color.brand.opacity(glowPulse ? 0.28 : 0.20),
                    Color.brand.opacity(0.04),
                    .clear
                ],
                center: .init(x: 0.5, y: 0.22),
                startRadius: 20,
                endRadius: 360
            )
            .ignoresSafeArea()
        }
    }

    // MARK: - Hero

    private var heroSection: some View {
        VStack(spacing: Spacing.lg) {
            ZStack {
                // Single soft halo — quiet breath, not a stage spotlight
                Circle()
                    .fill(
                        RadialGradient(
                            colors: [Color.brand.opacity(0.32), .clear],
                            center: .center,
                            startRadius: 6,
                            endRadius: 90
                        )
                    )
                    .frame(width: 180, height: 180)
                    .scaleEffect(glowPulse ? 1.05 : 0.97)
                    .blur(radius: 8)

                AppLogo(size: 76)
                    .shadow(color: .brand.opacity(0.35), radius: 18, y: 6)
            }
            .loginEntry(appeared: appeared, index: 0, reduceMotion: reduceMotion, scaleFrom: 0.92)

            VStack(spacing: Spacing.sm) {
                Text("Tıkla'ya hoş geldin.")
                    .font(.system(.title, weight: .bold))
                    .foregroundStyle(Color.textPrimary)
                    .multilineTextAlignment(.center)

                Text("Bağlantın. Tarzın. Tek profilde.")
                    .font(.bodyLarge)
                    .foregroundStyle(Color.textSecondary)
                    .multilineTextAlignment(.center)
            }
            .loginEntry(appeared: appeared, index: 0, reduceMotion: reduceMotion, fromY: 14)
        }
    }

    // MARK: - Apple Button
    //
    // Custom button driven by Clerk's `signInWithApple` helper instead of SwiftUI's
    // SignInWithAppleButton. The helper issues the Apple credential request with the
    // server-supplied nonce that Clerk's backend validates — without it, native
    // requests are rejected with `authorization_invalid` (HTTP 403).
    private var appleButton: some View {
        Button {
            Task { await signInWithApple() }
        } label: {
            HStack(spacing: Spacing.md) {
                Image(systemName: "applelogo")
                    .font(.system(size: 18, weight: .medium))
                    .foregroundStyle(.black)

                Text("Apple ile Devam Et")
                    .font(.system(.body, weight: .semibold))
                    .foregroundStyle(.black)
            }
            .opacity(isAppleLoading ? 0 : 1)
            .frame(maxWidth: .infinity)
            .frame(height: 52)
            .background(.white)
            .clipShape(RoundedRectangle(cornerRadius: Radius.md))
            .overlay {
                if isAppleLoading {
                    ProgressView().tint(.black)
                }
            }
        }
        .buttonStyle(TiklaButtonPressStyle())
        .disabled(isAppleLoading)
        .accessibilityLabel("Apple ile devam et")
    }

    // MARK: - Google Button

    private var googleButton: some View {
        Button {
            Task { await signInWithGoogle() }
        } label: {
            HStack(spacing: Spacing.md) {
                googleLogoMark
                    .frame(width: 20, height: 20)

                Text("Google ile Devam Et")
                    .font(.system(.body, weight: .semibold))
                    .foregroundStyle(Color.textPrimary)
            }
            .opacity(isGoogleLoading ? 0 : 1)
            .frame(maxWidth: .infinity)
            .frame(height: 52)
            .background(Color.bgSecondary.opacity(0.85))
            .clipShape(RoundedRectangle(cornerRadius: Radius.md))
            .overlay {
                RoundedRectangle(cornerRadius: Radius.md)
                    .stroke(Color.borderHover, lineWidth: 1)
            }
            .overlay {
                if isGoogleLoading {
                    ProgressView().tint(Color.textPrimary)
                }
            }
        }
        .buttonStyle(TiklaButtonPressStyle())
        .disabled(isGoogleLoading)
        .accessibilityLabel("Google ile devam et")
    }

    // Google "G" mark. Uses the official asset from Assets.xcassets when present
    // (drop the SVG/PDF from https://about.google/brand-resource-center/logos-list/
    // as `GoogleLogo`), and falls back to a clean SF Symbol placeholder otherwise.
    @ViewBuilder
    private var googleLogoMark: some View {
        if UIImage(named: "GoogleLogo") != nil {
            Image("GoogleLogo")
                .resizable()
                .scaledToFit()
        } else {
            Image(systemName: "g.circle.fill")
                .resizable()
                .scaledToFit()
                .foregroundStyle(Color(red: 66/255, green: 133/255, blue: 244/255))
        }
    }

    // MARK: - Divider

    private var dividerSection: some View {
        HStack(spacing: Spacing.md) {
            Rectangle()
                .fill(LinearGradient(
                    colors: [.clear, Color.borderHover, Color.borderHover],
                    startPoint: .leading,
                    endPoint: .trailing
                ))
                .frame(height: 1)

            Text("veya")
                .font(.caption)
                .foregroundStyle(Color.textTertiary)
                .padding(.horizontal, Spacing.sm)

            Rectangle()
                .fill(LinearGradient(
                    colors: [Color.borderHover, Color.borderHover, .clear],
                    startPoint: .leading,
                    endPoint: .trailing
                ))
                .frame(height: 1)
        }
    }

    // MARK: - Email

    private var emailSection: some View {
        VStack(spacing: Spacing.sm) {
            HStack(spacing: Spacing.sm) {
                Image(systemName: "envelope")
                    .font(.iconLarge)
                    .foregroundStyle(Color.textTertiary)

                TextField("E-posta adresin", text: $email)
                    .font(.bodyLarge)
                    .foregroundStyle(Color.textPrimary)
                    .textInputAutocapitalization(.never)
                    .textContentType(.emailAddress)
                    .keyboardType(.emailAddress)
                    .autocorrectionDisabled()
                    .focused($isEmailFocused)
                    .submitLabel(.go)
                    .onSubmit {
                        if isValidEmail { Task { await sendEmailCode() } }
                    }
            }
            .padding(.horizontal, Spacing.md)
            .frame(height: 52)
            .background(Color.bgSecondary.opacity(0.85))
            .clipShape(RoundedRectangle(cornerRadius: Radius.md))
            .overlay {
                RoundedRectangle(cornerRadius: Radius.md)
                    .stroke(
                        isEmailFocused ? Color.brand.opacity(0.55) : Color.borderDefault,
                        lineWidth: isEmailFocused ? 1.5 : 1
                    )
            }
            .shadow(color: .brand.opacity(isEmailFocused ? 0.32 : 0), radius: 16, y: 0)
            .animation(.spring(duration: 0.4, bounce: 0.18), value: isEmailFocused)

            Button {
                Task { await sendEmailCode() }
            } label: {
                HStack(spacing: Spacing.xs) {
                    if isSendingCode {
                        ProgressView().tint(.white).scaleEffect(0.85)
                    } else {
                        Text("E-posta ile Devam Et")
                            .font(.system(.body, weight: .semibold))
                        Image(systemName: "arrow.right")
                            .font(.iconLarge)
                    }
                }
                .foregroundStyle(.white)
                .frame(maxWidth: .infinity)
                .frame(height: 52)
                .background(
                    LinearGradient(
                        colors: [Color.brand, Color.brand700],
                        startPoint: .topLeading,
                        endPoint: .bottomTrailing
                    )
                )
                .clipShape(RoundedRectangle(cornerRadius: Radius.md))
                .shadow(color: .brand.opacity(isValidEmail ? 0.35 : 0), radius: 16, y: 8)
            }
            .buttonStyle(TiklaButtonPressStyle())
            .disabled(!isValidEmail || isSendingCode)
            .opacity(isValidEmail ? 1 : 0.5)
            .scaleEffect(isValidEmail ? 1 : 0.985)
            .animation(.spring(duration: 0.45, bounce: 0.28), value: isValidEmail)
        }
    }

    // MARK: - Legal Footer

    private var legalFooter: some View {
        VStack(spacing: Spacing.md) {
            Link(destination: URL(string: "mailto:destek@tikla.to?subject=Giri%C5%9F%20sorunu")!) {
                Label("Yardım lazım mı?", systemImage: "lifepreserver")
                    .font(.bodySmall.weight(.medium))
                    .foregroundStyle(Color.textSecondary)
            }
            .accessibilityLabel("Destek ile iletişime geç")

            VStack(spacing: Spacing.xs) {
                Text("Devam ederek koşulları kabul ediyorsun")
                    .font(.bodySmall)
                    .foregroundStyle(Color.textTertiary)

                HStack(spacing: Spacing.md) {
                    Link("Kullanım Koşulları", destination: URL(string: "https://tikla.to/terms")!)
                    Text("·").foregroundStyle(Color.textTertiary)
                    Link("Gizlilik Politikası", destination: URL(string: "https://tikla.to/privacy")!)
                }
                .font(.bodySmall.weight(.medium))
                .foregroundStyle(Color.brand)
            }
        }
        .multilineTextAlignment(.center)
        .padding(.horizontal, Spacing.lg)
    }

    // MARK: - Auth Actions

    private func signInWithApple() async {
        guard !isAppleLoading else { return }
        isAppleLoading = true
        clearError()
        Haptics.tap()

        defer { isAppleLoading = false }

        do {
            _ = try await Clerk.shared.auth.signInWithApple(
                requestedScopes: [.fullName, .email],
                transferable: true
            )
            Haptics.success()
            lastAuthProvider = "apple"
            await authManager.didSignIn()
        } catch is CancellationError {
            // user dismissed the Apple sheet — silent
        } catch {
            let nsError = error as NSError
            if nsError.domain == ASAuthorizationError.errorDomain,
               nsError.code == ASAuthorizationError.canceled.rawValue {
                return
            }
            #if DEBUG
            print("[LoginView] Apple sign-in error: \(error)")
            #endif
            showError(authErrorMessage(for: error, provider: "Apple")) {
                Task { await signInWithApple() }
            }
        }
    }

    /// Map auth errors to actionable Turkish copy. Distinguishes network failures from
    /// generic auth failures so the user knows whether to check connection or retry.
    private func authErrorMessage(for error: Error, provider: String) -> String {
        let nsError = error as NSError
        if nsError.domain == NSURLErrorDomain {
            return "İnternet bağlantın kopuk görünüyor. Bağlantını kontrol edip tekrar dene."
        }
        return "\(provider) ile giriş tamamlanamadı. Biraz sonra tekrar dene; sorun sürerse destek@tikla.to'ya yaz."
    }

    private func signInWithGoogle() async {
        guard !isGoogleLoading else { return }
        isGoogleLoading = true
        clearError()
        Haptics.tap()

        defer { isGoogleLoading = false }

        do {
            _ = try await Clerk.shared.auth.signInWithOAuth(provider: .google)
            Haptics.success()
            lastAuthProvider = "google"
            await authManager.didSignIn()
        } catch is CancellationError {
            // silent
        } catch {
            let nsError = error as NSError
            if nsError.domain == ASWebAuthenticationSessionError.errorDomain,
               nsError.code == ASWebAuthenticationSessionError.canceledLogin.rawValue {
                return
            }
            #if DEBUG
            print("[LoginView] Google sign-in error: \(error)")
            #endif
            showError(authErrorMessage(for: error, provider: "Google")) {
                Task { await signInWithGoogle() }
            }
        }
    }

    private func sendEmailCode() async {
        guard isValidEmail, !isSendingCode else { return }
        isSendingCode = true
        clearError()
        isEmailFocused = false
        Haptics.tap()

        defer { isSendingCode = false }

        let trimmedEmail = email.trimmingCharacters(in: .whitespaces)

        do {
            let signIn = try await Clerk.shared.auth.signInWithEmailCode(emailAddress: trimmedEmail)
            pendingSignIn = signIn
            pendingSignUp = nil
            showCodeSheet = true
        } catch {
            // Try sign-up flow if account doesn't exist.
            if isUserNotFoundError(error) {
                await startSignUpWithEmail(trimmedEmail)
            } else {
                #if DEBUG
                print("[LoginView] Email code send error: \(error)")
                #endif
                let nsError = error as NSError
                let message = nsError.domain == NSURLErrorDomain
                    ? "İnternet bağlantın kopuk görünüyor. Bağlantını kontrol edip tekrar dene."
                    : "Kod gönderemedik. E-posta adresini kontrol et ve tekrar dene."
                showError(message) {
                    Task { await sendEmailCode() }
                }
            }
        }
    }

    private func startSignUpWithEmail(_ email: String) async {
        do {
            let signUp = try await Clerk.shared.auth.signUp(emailAddress: email)
            let preparedSignUp = try await signUp.sendEmailCode()
            pendingSignUp = preparedSignUp
            pendingSignIn = nil
            showCodeSheet = true
        } catch {
            #if DEBUG
            print("[LoginView] Sign-up start error: \(error)")
            #endif
            showError("Hesap oluşturulamadı. Tekrar dene; sorun sürerse destek@tikla.to'ya yaz.") {
                Task { await startSignUpWithEmail(email) }
            }
        }
    }

    private func resendCode() async {
        do {
            if let signIn = pendingSignIn {
                pendingSignIn = try await signIn.sendEmailCode()
            } else if let signUp = pendingSignUp {
                pendingSignUp = try await signUp.sendEmailCode()
            }
        } catch {
            #if DEBUG
            print("[LoginView] Resend error: \(error)")
            #endif
        }
    }

    private func isUserNotFoundError(_ error: Error) -> Bool {
        let description = String(describing: error).lowercased()
        return description.contains("not found")
            || description.contains("doesn't exist")
            || description.contains("identifier")
    }

    private func showError(_ message: String, retry: (() -> Void)? = nil) {
        withAnimation(.easeOut(duration: 0.2)) {
            errorMessage = message
            retryAction = retry
        }
        Haptics.error()
        // Auto-dismiss only when there's no retry — keep actionable errors on screen
        // until the user chooses retry or starts a new attempt.
        if retry == nil {
            Task {
                try? await Task.sleep(for: .seconds(6))
                withAnimation { if errorMessage == message { clearError() } }
            }
        }
    }

    private func clearError() {
        errorMessage = nil
        retryAction = nil
    }
}

// MARK: - Entry Animation

private struct LoginEntryModifier: ViewModifier {
    let appeared: Bool
    let index: Int
    let reduceMotion: Bool
    let fromY: CGFloat
    let scaleFrom: CGFloat

    private var delay: Double { Double(index) * 0.07 }

    func body(content: Content) -> some View {
        content
            .opacity(reduceMotion ? 1 : (appeared ? 1 : 0))
            .offset(y: reduceMotion ? 0 : (appeared ? 0 : fromY))
            .scaleEffect(reduceMotion ? 1 : (appeared ? 1 : scaleFrom))
            .animation(
                reduceMotion ? nil : .spring(duration: 0.6, bounce: 0.12).delay(delay),
                value: appeared
            )
    }
}

private extension View {
    func loginEntry(
        appeared: Bool,
        index: Int,
        reduceMotion: Bool,
        fromY: CGFloat = 12,
        scaleFrom: CGFloat = 0.98
    ) -> some View {
        modifier(LoginEntryModifier(
            appeared: appeared,
            index: index,
            reduceMotion: reduceMotion,
            fromY: fromY,
            scaleFrom: scaleFrom
        ))
    }
}
