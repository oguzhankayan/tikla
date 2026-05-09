import Foundation

@MainActor
@Observable
final class LinkListViewModel {
    var links: [TiklaLink] = []
    var isLoading = false
    var showAddLink = false
    var editingLink: TiklaLink?
    var error: String?

    func load(pageId: String?) async {
        isLoading = true
        defer { isLoading = false }
        error = nil

        do {
            if let pageId {
                links = try await APIClient.shared.get(.getPageLinks(pageId: pageId))
            } else {
                links = try await APIClient.shared.get(.listLinks)
            }
            links.sort { $0.position < $1.position }
        } catch let apiError as APIError {
            error = apiError.errorDescription
        } catch {
            self.error = "Bağlantılar yüklenemedi."
        }
    }

    /// Result of the last mutating action, for toast display.
    var lastActionResult: ActionResult?

    enum ActionResult: Equatable {
        case deleted
        case toggled(isActive: Bool)
        case error(String)
    }

    func deleteLink(_ link: TiklaLink) async {
        do {
            try await APIClient.shared.delete(.deleteLink(id: link.id))
            links.removeAll { $0.id == link.id }
            lastActionResult = .deleted
        } catch let apiError as APIError {
            lastActionResult = .error(apiError.errorDescription ?? "Silme başarısız.")
        } catch {
            lastActionResult = .error("Silme işlemi başarısız oldu.")
        }
    }

    func toggleActive(_ link: TiklaLink) async {
        guard let idx = links.firstIndex(where: { $0.id == link.id }) else { return }

        struct ToggleBody: Encodable {
            let isActive: Bool
        }

        struct LinkResponse: Decodable { let link: TiklaLink }

        do {
            let response: LinkResponse = try await APIClient.shared.patch(
                .updateLink(id: link.id),
                body: ToggleBody(isActive: !link.isActive)
            )
            links[idx] = response.link
            lastActionResult = .toggled(isActive: response.link.isActive)
        } catch let apiError as APIError {
            lastActionResult = .error(apiError.errorDescription ?? "Durum değiştirilemedi.")
        } catch {
            lastActionResult = .error("Durum değiştirilemedi.")
        }
    }

    @discardableResult
    func reorder(pageId: String?) async -> Bool {
        struct ReorderItem: Encodable {
            let id: String
            let position: Int
        }
        struct ReorderBody: Encodable {
            let pageId: String?
            let items: [ReorderItem]
        }

        let items = links.enumerated().map { (index, link) in
            ReorderItem(id: link.id, position: index)
        }

        #if DEBUG
        do {
            let jsonData = try JSONEncoder().encode(ReorderBody(pageId: pageId, items: items))
            if let jsonStr = String(data: jsonData, encoding: .utf8) {
                print("[LinkList] Reorder payload: \(jsonStr)")
            }
        } catch {
            print("[LinkList] Failed to encode reorder payload: \(error)")
        }
        #endif
        do {
            try await APIClient.shared.put(.reorderLinks, body: ReorderBody(pageId: pageId, items: items))
            for (index, _) in links.enumerated() {
                links[index].position = index
            }
            return true
        } catch {
            #if DEBUG
            print("[LinkList] Reorder sync failed: \(error)")
            #endif
            return false
        }
    }
}
