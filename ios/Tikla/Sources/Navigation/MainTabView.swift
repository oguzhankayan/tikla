import SwiftUI

struct MainTabView: View {
    @Environment(AppState.self) private var appState
    @State private var homeNavigationPath = NavigationPath()
    @State private var selectedPageForEdit: Page?

    var body: some View {
        @Bindable var state = appState

        TabView(selection: $state.selectedTab) {
            Tab("Tıklam", systemImage: "square.grid.2x2.fill", value: .home) {
                NavigationStack(path: $homeNavigationPath) {
                    HomeView()
                }
            }

            Tab("Analitik", systemImage: "chart.bar.fill", value: .analytics) {
                NavigationStack {
                    AnalyticsView()
                }
            }

            Tab("Hesap", systemImage: "person.crop.circle", value: .menu) {
                NavigationStack {
                    MoreMenuView()
                }
            }
        }
        .tint(.brand)
        .onChange(of: appState.pendingDeepLink) { _, url in
            guard let url else { return }
            appState.pendingDeepLink = nil
            handleDeepLinkNavigation(url)
        }
    }

    private func handleDeepLinkNavigation(_ url: URL) {
        let path = url.path.trimmingCharacters(in: CharacterSet(charactersIn: "/"))
        let components = path.split(separator: "/").map(String.init)

        if url.scheme == "tikla" {
            switch url.host {
            case "page":
                if let slug = components.first,
                   let _ = appState.page(bySlug: slug) {
                    appState.selectedTab = .home
                }
            case "analytics":
                appState.selectedTab = .analytics
            case "settings":
                appState.selectedTab = .menu
            default:
                break
            }
        } else {
            // Universal link: tikla.to/{slug}
            if let slug = components.first,
               let _ = appState.page(bySlug: slug) {
                appState.selectedTab = .home
            }
        }
    }
}
