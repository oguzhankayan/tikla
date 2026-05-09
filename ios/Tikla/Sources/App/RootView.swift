import SwiftUI
import ClerkKit

struct RootView: View {
    @Environment(AuthManager.self) private var authManager
    @AppStorage("hasSeenIntro") private var hasSeenIntro = false

    var body: some View {
        Group {
            switch authManager.state {
            case .loading:
                LaunchScreen()
            case .unauthenticated:
                if hasSeenIntro {
                    LoginView()
                } else {
                    WelcomeIntroView()
                }
            case .onboarding:
                OnboardingView()
            case .postOnboarding:
                PostOnboardingFlowView()
            case .authenticated:
                MainTabView()
            }
        }
        .animation(.spring(duration: 0.35, bounce: 0), value: authManager.state)
        .animation(.spring(duration: 0.35, bounce: 0), value: hasSeenIntro)
        .onChange(of: Clerk.shared.session) {
            if Clerk.shared.session != nil, authManager.state == .unauthenticated {
                Task { @MainActor in await authManager.didSignIn() }
            }
        }
    }
}

private struct LaunchScreen: View {
    var body: some View {
        ZStack {
            Color.bgPrimary.ignoresSafeArea()
            VStack(spacing: Spacing.lg) {
                AppLogo()
                ProgressView()
                    .tint(Color.textPrimary)
            }
        }
    }
}
