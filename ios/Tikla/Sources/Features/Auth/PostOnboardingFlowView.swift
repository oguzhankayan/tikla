import SwiftUI

/// Container for post-onboarding flow: Theme → Push Permission → Plan Selection.
/// All steps are skippable. If the user kills the app, `loadUser()` routes to `.authenticated`.
struct PostOnboardingFlowView: View {
    @Environment(AuthManager.self) private var authManager
    @Environment(AppState.self) private var appState
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    @State private var step: FlowStep = .theme
    @State private var isLoadingPages = true

    private enum FlowStep: CaseIterable {
        case theme
        case pushPermission
        case planSelection
    }

    var body: some View {
        ZStack {
            Color.bgPrimary.ignoresSafeArea()

            Group {
                switch step {
                case .theme:
                    OnboardingThemeStepView(
                        page: appState.pages.first,
                        isLoadingPages: isLoadingPages
                    ) {
                        advance()
                    }
                case .pushPermission:
                    PushPermissionView {
                        advance()
                    }
                case .planSelection:
                    OnboardingPlanView {
                        Task { await authManager.didCompletePostOnboarding() }
                    }
                }
            }
            .transition(.asymmetric(
                insertion: .move(edge: .trailing).combined(with: .opacity),
                removal: .move(edge: .leading).combined(with: .opacity)
            ))
        }
        .animation(.spring(duration: 0.35, bounce: 0), value: step)
        .task {
            await loadPages()
        }
    }

    private func advance() {
        let allSteps = FlowStep.allCases
        guard let currentIndex = allSteps.firstIndex(of: step),
              currentIndex + 1 < allSteps.count else {
            Task { await authManager.didCompletePostOnboarding() }
            return
        }
        withAnimation(reduceMotion ? nil : .default) {
            step = allSteps[currentIndex + 1]
        }
    }

    private func loadPages() async {
        defer { isLoadingPages = false }
        do {
            let pages: [Page] = try await APIClient.shared.get(.listPages)
            appState.pages = pages
        } catch {
            #if DEBUG
            print("[PostOnboarding] Failed to load pages: \(error)")
            #endif
        }
    }
}
