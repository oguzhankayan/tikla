import Foundation

@MainActor
@Observable
final class HomeViewModel {
    var pages: [Page] = []
    var linkCountMap: [String: Int] = [:]
    var activeLinkCountMap: [String: Int] = [:]
    var isLoading = false
    var showCreatePage = false
    var error: String?

    // Injected from AppState
    var user: User?

    var mainPage: Page? { pages.first(where: \.isMain) } // local cache — pages is ViewModel-owned, not AppState
    var secondaryPages: [Page] { pages.filter { !$0.isMain } }
    var isPaid: Bool { user?.effectivePlan != .free }
    var maxPages: Int { user?.effectivePlan.maxPages ?? 1 }
    var canCreateMore: Bool { pages.count < maxPages && isPaid }

    private(set) var greeting: String = ""

    private func updateGreeting() {
        let hour = Calendar.current.component(.hour, from: Date())
        greeting = switch hour {
        case 0..<6: ["Gece kuşu", "Uyumayan creator", "Gece mesaisi"].randomElement()!
        case 6..<12: ["Günaydın", "Erken kalkan creator", "Güne hazır mısın?"].randomElement()!
        case 12..<18: ["İyi günler", "Nasıl gidiyor?", "Yolunda mı her şey?"].randomElement()!
        case 18..<22: ["İyi akşamlar", "Akşam molası mı?", "Bugün nasıl geçti?"].randomElement()!
        default: ["Gece kuşu", "Uyumayan creator", "Gece mesaisi"].randomElement()!
        }
    }

    func linkCount(for pageId: String) -> Int {
        linkCountMap[pageId] ?? 0
    }

    func activeLinkCount(for pageId: String) -> Int {
        activeLinkCountMap[pageId] ?? 0
    }

    func load(appState: AppState) async {
        isLoading = true
        defer { isLoading = false }
        error = nil
        user = appState.currentUser
        updateGreeting()

        do {
            pages = try await APIClient.shared.get(.listPages)
            appState.pages = pages

            // Load link counts in parallel
            await withTaskGroup(of: (String, Int, Int).self) { group in
                for page in pages {
                    group.addTask {
                        do {
                            let links: [TiklaLink] = try await APIClient.shared.get(.getPageLinks(pageId: page.id))
                            return (page.id, links.count, links.filter(\.isActive).count)
                        } catch {
                            return (page.id, 0, 0)
                        }
                    }
                }

                for await (pageId, total, active) in group {
                    linkCountMap[pageId] = total
                    activeLinkCountMap[pageId] = active
                }
            }
        } catch let apiError as APIError {
            error = apiError.errorDescription
        } catch {
            self.error = "Bir hata oluştu. Aşağı çekerek tekrar deneyin."
        }
    }
}
