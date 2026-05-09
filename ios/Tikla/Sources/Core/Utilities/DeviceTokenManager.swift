import UIKit

/// Manages APNs device token registration with the backend.
@MainActor
final class DeviceTokenManager {
    static let shared = DeviceTokenManager()

    private var currentToken: String?

    /// Unique device identifier (persists across app reinstalls via identifierForVendor).
    private var deviceId: String {
        UIDevice.current.identifierForVendor?.uuidString ?? UUID().uuidString
    }

    /// Register the APNs token with the backend.
    func registerToken(_ token: String) async {
        currentToken = token

        struct RegisterBody: Encodable {
            let token: String
            let platform: String
            let deviceId: String
        }

        let body = RegisterBody(token: token, platform: "ios", deviceId: deviceId)

        do {
            try await APIClient.shared.post(.registerDevice, body: body)
            #if DEBUG
            print("[DeviceToken] Registered with backend")
            #endif
        } catch {
            #if DEBUG
            print("[DeviceToken] Registration failed: \(error)")
            #endif
        }
    }

    /// Unregister the device token on sign out.
    func unregisterToken() async {
        guard currentToken != nil else { return }

        struct UnregisterBody: Encodable {
            let deviceId: String
        }

        do {
            try await APIClient.shared.delete(.unregisterDevice, body: UnregisterBody(deviceId: deviceId))
            #if DEBUG
            print("[DeviceToken] Unregistered from backend")
            #endif
        } catch {
            #if DEBUG
            print("[DeviceToken] Unregister failed: \(error)")
            #endif
        }

        currentToken = nil
    }
}
