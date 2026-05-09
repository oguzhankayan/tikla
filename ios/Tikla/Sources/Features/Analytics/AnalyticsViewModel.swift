import Foundation

@MainActor
@Observable
final class AnalyticsViewModel {
    // Data from API
    var pageViews = 0
    var uniqueVisitors = 0
    var linkClicks = 0
    var clickRate: Double = 0
    var daily: [DailyData] = []
    var countries: [CountryData] = []
    var devices = DeviceData(mobile: 0, desktop: 0, tablet: 0)
    var referrers: [ReferrerData] = []
    var topLinks: [TopLinkData] = []

    // UI state
    var isLoading = false
    var error: String?
    var selectedDays = 7
    var selectedPageId: String?

    var hasData: Bool {
        !daily.isEmpty || linkClicks > 0 || uniqueVisitors > 0
    }

    func load() async {
        isLoading = true
        defer { isLoading = false }
        error = nil

        do {
            var query: [String: String] = ["days": "\(selectedDays)"]
            if let pageId = selectedPageId {
                query["pageId"] = pageId
            }

            let response: IOSAnalyticsResponse = try await APIClient.shared.get(
                .getAnalyticsIOS,
                query: query
            )

            pageViews = response.pageViews
            uniqueVisitors = response.uniqueVisitors
            linkClicks = response.linkClicks
            clickRate = response.clickRate
            daily = response.daily ?? []
            countries = response.countries ?? []
            devices = response.devices ?? DeviceData(mobile: 0, desktop: 0, tablet: 0)
            referrers = response.referrers ?? []
            topLinks = response.topLinks ?? []

        } catch let apiError as APIError {
            error = apiError.errorDescription
        } catch {
            self.error = "Analitik veriler yüklenemedi."
            #if DEBUG
            print("[Analytics] Load error: \(error)")
            #endif
        }
    }
}
