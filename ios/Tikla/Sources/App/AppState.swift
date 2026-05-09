import SwiftUI

@MainActor
@Observable
final class AppState {
    var currentUser: User?
    var pages: [Page] = []
    var selectedTab: Tab = .home
    var pendingDeepLink: URL?

    var isLoggedIn: Bool { currentUser != nil }
    var currentPlan: PlanType { PlanType(rawValue: currentUser?.plan ?? "free") ?? .free }
    var isPaid: Bool { currentPlan != .free }

    var mainPage: Page? { pages.first(where: \.isMain) }

    func page(bySlug slug: String) -> Page? {
        pages.first(where: { $0.slug == slug })
    }

    enum Tab: Int, CaseIterable {
        case home, analytics, menu
    }
}
