import SwiftUI
import ClerkKit
import Sentry
import UserNotifications

@main
struct TiklaApp: App {
    @UIApplicationDelegateAdaptor(AppDelegate.self) var appDelegate
    @State private var authManager = AuthManager()
    @State private var appState = AppState()

    init() {
        // Validate configuration
        Configuration.validateKeys()

        // Force dark mode globally and fix List/Form backgrounds
        UITableView.appearance().backgroundColor = UIColor(Color.bgPrimary)
        UICollectionView.appearance().backgroundColor = UIColor(Color.bgPrimary)

        // Start StoreKit transaction listener at launch (Apple requirement)
        _ = StoreKitManager.shared

        // Configure Clerk
        Clerk.configure(publishableKey: Configuration.clerkPublishableKey)

        // Configure Sentry (skip if DSN is empty)
        if !Configuration.sentryDSN.isEmpty {
            SentrySDK.start { options in
                options.dsn = Configuration.sentryDSN
                options.tracesSampleRate = 0.2
                options.environment = Configuration.isProduction ? "production" : "development"
            }
        }
    }

    private func handleIncomingURL(_ url: URL) {
        // Handle tikla.to universal links and custom scheme
        // Patterns: tikla.to/{slug}, tikla.to/dl/{code}, tikla://page/{slug}
        let path = url.path.trimmingCharacters(in: CharacterSet(charactersIn: "/"))
        let components = path.split(separator: "/").map(String.init)

        if url.scheme == "tikla" {
            // Custom scheme: tikla://page/{slug}, tikla://analytics, tikla://settings
            switch url.host {
            case "page":
                if let slug = components.first,
                   let page = appState.page(bySlug: slug) {
                    appState.selectedTab = .home
                    appState.pendingDeepLink = url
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
               appState.page(bySlug: slug) != nil {
                appState.selectedTab = .home    
                appState.pendingDeepLink = url
            }
        }
    }

    var body: some Scene {
        WindowGroup {
            RootView()
                .environment(Clerk.shared)
                .environment(authManager)
                .environment(appState)
                .tint(Color.brand)
                .preferredColorScheme(.dark)
                .task {
                    authManager.bind(to: appState)
                    await authManager.checkSession()
                }
                .onOpenURL { url in
                    handleIncomingURL(url)
                }
        }
    }
}

// MARK: - AppDelegate for Push Notifications

final class AppDelegate: NSObject, UIApplicationDelegate, UNUserNotificationCenterDelegate {

    func application(
        _ application: UIApplication,
        didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]? = nil
    ) -> Bool {
        UNUserNotificationCenter.current().delegate = self
        return true
    }

    func application(_ application: UIApplication, didRegisterForRemoteNotificationsWithDeviceToken deviceToken: Data) {
        let token = deviceToken.map { String(format: "%02.2hhx", $0) }.joined()
        #if DEBUG
        print("[Push] APNs token: \(token)")
        #endif

        Task {
            await DeviceTokenManager.shared.registerToken(token)
        }
    }

    func application(_ application: UIApplication, didFailToRegisterForRemoteNotificationsWithError error: Error) {
        #if DEBUG
        print("[Push] Failed to register for remote notifications: \(error)")
        #endif
    }

    // Handle notification when app is in foreground
    func userNotificationCenter(
        _ center: UNUserNotificationCenter,
        willPresent notification: UNNotification
    ) async -> UNNotificationPresentationOptions {
        [.banner, .badge, .sound]
    }

    // Handle notification tap
    func userNotificationCenter(
        _ center: UNUserNotificationCenter,
        didReceive response: UNNotificationResponse
    ) async {
        let userInfo = response.notification.request.content.userInfo
        if let urlString = userInfo["url"] as? String, let url = URL(string: urlString) {
            await MainActor.run {
                UIApplication.shared.open(url)
            }
        }
    }
}
