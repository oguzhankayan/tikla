import Foundation

// MARK: - iOS Analytics Endpoint Response

/// Response from GET /api/analytics/ios
struct IOSAnalyticsResponse: Codable, Sendable {
    let days: Int
    let pageViews: Int
    let uniqueVisitors: Int
    let linkClicks: Int
    let clickRate: Double
    let daily: [DailyData]?
    let countries: [CountryData]?
    let devices: DeviceData?
    let referrers: [ReferrerData]?
    let topLinks: [TopLinkData]?
}

struct DailyData: Codable, Identifiable, Sendable {
    var id: String { date }
    let date: String
    let views: Int
    let uniqueVisitors: Int

    /// Format: "1 Nis", "30 Mar"
    var shortLabel: String {
        let parts = date.split(separator: "-")
        guard parts.count == 3,
              let month = Int(parts[1]),
              let day = Int(parts[2]) else { return date }

        let months = ["", "Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"]
        let monthStr = months.indices.contains(month) ? months[month] : "\(month)"
        return "\(day) \(monthStr)"
    }
}

struct CountryData: Codable, Identifiable, Sendable {
    var id: String { country }
    let country: String
    let count: Int
}

struct DeviceData: Codable, Sendable {
    let mobile: Int
    let desktop: Int
    let tablet: Int

    var total: Int { mobile + desktop + tablet }
}

struct ReferrerData: Codable, Identifiable, Sendable {
    var id: String { referrer }
    let referrer: String
    let count: Int
}

struct TopLinkData: Codable, Identifiable, Sendable {
    let id: String
    let title: String?
    let url: String?
    let clickCount: Int
}

// MARK: - Legacy models (kept for backward compat)

struct ClicksResponse: Codable, Sendable {
    let days: Int
    let totalClicks: Int
    let totalUniqueClicks: Int
    let links: [LinkClickInfo]?
    let daily: [ClickAggregate]?
}

struct LinkClickInfo: Codable, Identifiable, Sendable {
    let id: String
    let title: String?
    let url: String?
    let clickCount: Int?
}

struct ClickAggregate: Codable, Sendable {
    let linkId: String
    let date: String
    let clicks: Int?
    let uniqueClicks: Int?
    let topCountries: [String: Int]?
    let topReferrers: [String: Int]?
    let deviceBreakdown: DeviceBreakdown?
}

struct DeviceBreakdown: Codable, Sendable {
    let mobile: Int?
    let desktop: Int?
    let tablet: Int?
}

// MARK: - Deep Link Stats

struct DeepLinkStats: Codable, Identifiable, Sendable {
    var id: String { linkId }
    let linkId: String
    let totalAttempts: Int
    let successCount: Int
    let failureCount: Int

    var successRate: Double {
        guard totalAttempts > 0 else { return 0 }
        return Double(successCount) / Double(totalAttempts)
    }
}
