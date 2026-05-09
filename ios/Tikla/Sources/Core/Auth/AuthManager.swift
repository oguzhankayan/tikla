import SwiftUI
import ClerkKit

@MainActor
@Observable
final class AuthManager {
    enum AuthState: Equatable {
        case loading
        case unauthenticated
        case onboarding
        case postOnboarding
        case authenticated
    }

    private(set) var state: AuthState = .loading
    private(set) var currentUser: User?

    private weak var appState: AppState?

    func bind(to appState: AppState) {
        self.appState = appState
    }

    // MARK: - Session Management

    func checkSession() async {
        // Wait for Clerk to finish loading
        while !Clerk.shared.isLoaded {
            try? await Task.sleep(for: .milliseconds(100))
        }

        #if DEBUG
        print("[AuthManager] Clerk loaded. Session: \(Clerk.shared.session != nil ? "EXISTS" : "NIL")")
        #endif

        guard Clerk.shared.session != nil else {
            state = .unauthenticated
            return
        }

        await loadUser()
    }

    func loadUser() async {
        do {
            #if DEBUG
            print("[AuthManager] Loading user from API...")
            #endif
            let user: User = try await APIClient.shared.get(.me)
            #if DEBUG
            print("[AuthManager] User loaded: \(user.username), plan: \(user.plan)")
            #endif
            currentUser = user
            appState?.currentUser = user

            if !user.onboardingCompleted {
                state = .onboarding
                return
            }

            // Load pages into AppState
            let pages: [Page] = try await APIClient.shared.get(.listPages)
            appState?.pages = pages

            state = .authenticated
        } catch APIError.unauthorized {
            #if DEBUG
            print("[AuthManager] Unauthorized - no valid session")
            #endif
            state = .unauthenticated
        } catch {
            #if DEBUG
            print("[AuthManager] Failed to load user: \(error)")
            #endif
            state = .unauthenticated
        }
    }

    func didSignIn() async {
        state = .loading
        await loadUser()
    }

    func didCompleteOnboarding(user: User) {
        currentUser = user
        appState?.currentUser = user
        state = .postOnboarding
    }

    func didCompletePostOnboarding() async {
        await loadUser()
    }

    /// Update user without changing auth state (e.g., after mid-flow plan change).
    func updateUser(_ user: User) {
        currentUser = user
        appState?.currentUser = user
    }

    func signOut() async {
        // Unregister device token before clearing session
        await DeviceTokenManager.shared.unregisterToken()

        do {
            try await Clerk.shared.auth.signOut()
        } catch {
            #if DEBUG
            print("[AuthManager] Sign out error: \(error)")
            #endif
        }

        currentUser = nil
        appState?.currentUser = nil
        appState?.pages = []
        state = .unauthenticated
    }
}
