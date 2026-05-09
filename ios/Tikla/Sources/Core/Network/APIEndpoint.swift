import Foundation

enum APIEndpoint {
    // MARK: - User
    case me
    case updateSettings
    case updateAppearance
    case search(query: String)

    // MARK: - Onboarding
    case onboardingCheckUsername
    case onboardingComplete

    // MARK: - Pages
    case listPages
    case createPage
    case getPage(id: String)
    case updatePage(id: String)
    case deletePage(id: String)
    case getPageLinks(pageId: String)
    case assignPageLinks(pageId: String)

    // MARK: - Links
    case listLinks
    case createLink
    case getLink(id: String)
    case updateLink(id: String)
    case deleteLink(id: String)
    case reorderLinks
    case fetchThumbnail

    // MARK: - Analytics
    case getClicks
    case getAnalyticsIOS
    case getDeepLinkStats
    case getAnalyticsShortcuts
    case trackDeeplinkEvent

    // MARK: - Upload
    case upload

    // MARK: - AI
    case generateProfile

    // MARK: - Billing
    case billingDetails
    case billingCheckout
    case billingCancel
    case billingUpgrade
    case billingStartTrial
    case appleVerify

    // MARK: - Agency
    case listAgencies
    case createAgency
    case getAgency(id: String)
    case updateAgency(id: String)
    case deleteAgency(id: String)
    case agencyMembers(agencyId: String)
    case updateAgencyMember(agencyId: String, memberId: String)
    case removeAgencyMember(agencyId: String, memberId: String)
    case agencyInvite(agencyId: String)
    case deleteAgencyInvite(agencyId: String)
    case pendingInvites
    case respondToInvite(inviteId: String)
    case agencyAnalytics(agencyId: String)
    case agencyBulkLink(agencyId: String)
    case acceptAgencyInvite

    // MARK: - Support
    case listTickets
    case createTicket
    case getTicket(id: String)
    case ticketMessages(ticketId: String)

    // MARK: - Messages (Contact Form)
    case listMessages
    case markMessageRead(id: String)

    // MARK: - Subscribers (Email)
    case listSubscribers
    case deleteSubscriber
    case exportSubscribers

    // MARK: - Digital Products
    case listDigitalProducts
    case createDigitalProduct
    case updateDigitalProduct(id: String)
    case deleteDigitalProduct(id: String)

    // MARK: - Deep Links
    case listDeepLinks
    case createDeepLink
    case deleteDeepLink(id: String)

    // MARK: - Referral
    case referralStats

    // MARK: - Device
    case registerDevice
    case unregisterDevice

    // MARK: - Exclusive Content
    case unlockExclusiveContent(linkId: String)

    // MARK: - Misc
    case dismissHint

    var path: String {
        switch self {
        // User
        case .me: "/me"
        case .updateSettings: "/settings"
        case .updateAppearance: "/appearance"
        case .search: "/search"

        // Onboarding
        case .onboardingCheckUsername: "/onboarding/check-username"
        case .onboardingComplete: "/onboarding/complete"

        // Pages
        case .listPages, .createPage: "/pages"
        case .getPage(let id), .updatePage(let id), .deletePage(let id): "/pages/\(id)"
        case .getPageLinks(let pageId), .assignPageLinks(let pageId): "/pages/\(pageId)/links"

        // Links
        case .listLinks, .createLink: "/links"
        case .getLink(let id), .updateLink(let id), .deleteLink(let id): "/links/\(id)"
        case .reorderLinks: "/links/reorder"
        case .fetchThumbnail: "/links/fetch-thumbnail"

        // Analytics
        case .getClicks: "/clicks"
        case .getAnalyticsIOS: "/analytics/ios"
        case .getDeepLinkStats: "/analytics/deeplink-stats"
        case .getAnalyticsShortcuts: "/analytics/shortcuts"
        case .trackDeeplinkEvent: "/analytics/deeplink-event"

        // Upload
        case .upload: "/upload"

        // AI
        case .generateProfile: "/ai/generate-profile"

        // Billing
        case .billingDetails: "/billing/details"
        case .billingCheckout: "/billing/checkout"
        case .billingCancel: "/billing/cancel"
        case .billingUpgrade: "/billing/upgrade"
        case .billingStartTrial: "/billing/start-trial"
        case .appleVerify: "/billing/apple/verify"

        // Agency
        case .listAgencies, .createAgency: "/agency"
        case .getAgency(let id), .updateAgency(let id), .deleteAgency(let id): "/agency/\(id)"
        case .agencyMembers(let id): "/agency/\(id)/members"
        case .updateAgencyMember(let agencyId, let memberId),
             .removeAgencyMember(let agencyId, let memberId): "/agency/\(agencyId)/members/\(memberId)"
        case .agencyInvite(let id), .deleteAgencyInvite(let id): "/agency/\(id)/invite"
        case .pendingInvites: "/agency/invites/pending"
        case .respondToInvite(let id): "/agency/invites/\(id)/respond"
        case .agencyAnalytics(let id): "/agency/\(id)/analytics"
        case .agencyBulkLink(let id): "/agency/\(id)/bulk-link"
        case .acceptAgencyInvite: "/agency/invite/accept"

        // Support
        case .listTickets, .createTicket: "/support-tickets"
        case .getTicket(let id): "/support-tickets/\(id)"
        case .ticketMessages(let id): "/support-tickets/\(id)/messages"

        // Messages
        case .listMessages: "/messages"
        case .markMessageRead(let id): "/messages/\(id)/read"

        // Subscribers
        case .listSubscribers, .deleteSubscriber: "/subscribers"
        case .exportSubscribers: "/subscribers/export"

        // Digital Products
        case .listDigitalProducts, .createDigitalProduct: "/digital-products"
        case .updateDigitalProduct(let id), .deleteDigitalProduct(let id): "/digital-products/\(id)"

        // Deep Links
        case .listDeepLinks, .createDeepLink: "/deeplinks"
        case .deleteDeepLink(let id): "/deeplinks/\(id)"

        // Referral
        case .referralStats: "/referral"

        // Device
        case .registerDevice, .unregisterDevice: "/devices/register"

        // Exclusive Content
        case .unlockExclusiveContent(let linkId): "/exclusive-content/\(linkId)/unlock"

        // Misc
        case .dismissHint: "/hints/dismiss"
        }
    }

    var url: URL {
        Configuration.apiBaseURL.appending(path: path)
    }
}
