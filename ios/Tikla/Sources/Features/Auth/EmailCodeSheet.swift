import SwiftUI
import ClerkKit

/// Bottom sheet for entering the 6-digit OTP sent via email during sign-in or sign-up.
struct EmailCodeSheet: View {
    let email: String
    let signIn: SignIn?
    let signUp: SignUp?
    let onSuccess: () -> Void
    let onResend: () async -> Void

    @State private var code: String = ""
    @State private var isVerifying = false
    @State private var errorMessage: String?
    @State private var resendCooldown: Int = 30
    @State private var resendTask: Task<Void, Never>?
    @State private var didShake = false

    @FocusState private var isCodeFocused: Bool

    private let codeLength = 6

    var body: some View {
        VStack(spacing: Spacing.xl) {
            header

            codeBoxes
                .modifier(ShakeEffect(animatableData: didShake ? 1 : 0))

            if let errorMessage {
                Label(errorMessage, systemImage: "exclamationmark.triangle.fill")
                    .font(.bodySmall)
                    .foregroundStyle(Color.error)
                    .multilineTextAlignment(.center)
                    .transition(.opacity)
            }

            resendRow

            Spacer(minLength: 0)
        }
        .padding(.horizontal, Spacing.xl)
        .padding(.top, Spacing.xl)
        .padding(.bottom, Spacing.lg)
        .background(Color.bgSecondary.ignoresSafeArea())
        .onAppear {
            isCodeFocused = true
            startResendCooldown()
        }
        .onDisappear { resendTask?.cancel() }
    }

    // MARK: - Header

    private var header: some View {
        VStack(spacing: Spacing.md) {
            ZStack {
                Circle()
                    .fill(
                        RadialGradient(
                            colors: [Color.brand.opacity(0.4), .clear],
                            center: .center,
                            startRadius: 5,
                            endRadius: 50
                        )
                    )
                    .frame(width: 100, height: 100)

                Circle()
                    .fill(Color.brand.opacity(0.15))
                    .frame(width: 64, height: 64)

                Image(systemName: "envelope.fill")
                    .font(.system(size: 28))
                    .foregroundStyle(Color.brand)
            }

            VStack(spacing: Spacing.xs) {
                Text("Kodu gir")
                    .font(.system(.title2, weight: .bold))
                    .foregroundStyle(Color.textPrimary)

                Text("\(email) adresine 6 haneli bir kod gönderdik")
                    .font(.bodyMedium)
                    .foregroundStyle(Color.textSecondary)
                    .multilineTextAlignment(.center)
            }
        }
    }

    // MARK: - Code boxes

    private var codeBoxes: some View {
        ZStack {
            // Hidden text field that owns the actual input.
            TextField("", text: $code)
                .keyboardType(.numberPad)
                .textContentType(.oneTimeCode)
                .focused($isCodeFocused)
                .opacity(0.001)
                .frame(width: 1, height: 1)
                .onChange(of: code) { _, newValue in
                    let digitsOnly = newValue.filter(\.isNumber)
                    let trimmed = String(digitsOnly.prefix(codeLength))
                    if trimmed != newValue { code = trimmed }
                    if trimmed.count == codeLength {
                        Task { await verify() }
                    }
                }

            HStack(spacing: Spacing.sm) {
                ForEach(0..<codeLength, id: \.self) { index in
                    digitBox(at: index)
                }
            }
            .onTapGesture { isCodeFocused = true }
        }
    }

    private func digitBox(at index: Int) -> some View {
        let chars = Array(code)
        let isFilled = index < chars.count
        let isCurrent = index == chars.count && isCodeFocused
        let digit = isFilled ? String(chars[index]) : ""

        return Text(digit)
            .font(.system(size: 26, weight: .bold, design: .rounded))
            .foregroundStyle(Color.textPrimary)
            .frame(maxWidth: .infinity)
            .frame(height: 56)
            .background(Color.bgTertiary.opacity(isFilled ? 0.9 : 0.5))
            .overlay {
                RoundedRectangle(cornerRadius: Radius.md)
                    .stroke(
                        errorMessage != nil ? Color.error.opacity(0.6) :
                        isCurrent ? Color.brand : (isFilled ? Color.brand.opacity(0.4) : Color.borderDefault),
                        lineWidth: isCurrent ? 2 : 1
                    )
            }
            .clipShape(RoundedRectangle(cornerRadius: Radius.md))
            .overlay {
                if isVerifying && isFilled {
                    ProgressView().tint(Color.brand).opacity(0.6)
                }
            }
            .animation(.easeOut(duration: 0.15), value: isFilled)
            .animation(.easeOut(duration: 0.15), value: isCurrent)
    }

    // MARK: - Resend

    private var resendRow: some View {
        VStack(spacing: Spacing.sm) {
            if resendCooldown > 0 {
                Text("Kodu \(resendCooldown) sn sonra tekrar gönderebilirsin")
                    .font(.caption)
                    .foregroundStyle(Color.textTertiary)
            } else {
                Button {
                    Task { await resend() }
                } label: {
                    Text("Kodu tekrar gönder")
                        .font(.bodyMedium.weight(.semibold))
                        .foregroundStyle(Color.brand)
                }
                .buttonStyle(.plain)
            }
        }
    }

    // MARK: - Actions

    private func verify() async {
        guard !isVerifying else { return }
        isVerifying = true
        defer { isVerifying = false }
        Haptics.tap()

        do {
            if let signIn {
                _ = try await signIn.verifyCode(code)
            } else if let signUp {
                _ = try await signUp.verifyEmailCode(code)
            } else {
                showError("Doğrulama başlatılamadı.")
                return
            }
            Haptics.success()
            onSuccess()
        } catch {
            #if DEBUG
            print("[EmailCodeSheet] Verify error: \(error)")
            #endif
            showError("Kod hatalı. Tekrar dene.")
            withAnimation(.easeInOut(duration: 0.45)) { didShake.toggle() }
            code = ""
            isCodeFocused = true
        }
    }

    private func resend() async {
        await onResend()
        Haptics.tap()
        startResendCooldown()
    }

    private func startResendCooldown() {
        resendCooldown = 30
        resendTask?.cancel()
        resendTask = Task {
            while resendCooldown > 0 {
                try? await Task.sleep(for: .seconds(1))
                if Task.isCancelled { return }
                await MainActor.run { resendCooldown -= 1 }
            }
        }
    }

    private func showError(_ message: String) {
        Haptics.error()
        withAnimation(.easeOut(duration: 0.2)) {
            errorMessage = message
        }
    }
}

// MARK: - Shake effect

private struct ShakeEffect: GeometryEffect {
    var animatableData: CGFloat
    private let amount: CGFloat = 8
    private let shakesPerUnit: CGFloat = 3

    func effectValue(size: CGSize) -> ProjectionTransform {
        ProjectionTransform(
            CGAffineTransform(translationX: amount * sin(animatableData * .pi * shakesPerUnit), y: 0)
        )
    }
}
