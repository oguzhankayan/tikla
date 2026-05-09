# Tıkla iOS

Native iOS app for [Tıkla](https://tikla.to), built with SwiftUI.

## Requirements

- macOS 14+ with **Xcode 16+**
- iOS 17+ simulator or device
- A running Tıkla web backend (local or `https://tikla.to`)

## Setup

```bash
open Tikla.xcodeproj
```

In Xcode:

1. Edit `Tikla/Config/Debug.xcconfig` and `Tikla/Config/Release.xcconfig` — set `CLERK_PUBLISHABLE_KEY` to your own value.
   > Clerk publishable keys are public by design. The default points at `tikla.to`; for your own deployment, use your dashboard's key.
2. Update Bundle Identifier and signing team to match your developer account.
3. (Optional) Set `SENTRY_DSN` in `*.xcconfig` for crash reporting.
4. Update `apiBaseURL` in `Sources/App/Configuration.swift` to point at your backend.
5. ⌘R to run.

## Project layout

```
Tikla/
├── Tikla.xcodeproj/
└── Tikla/
    ├── App/                  # App entry, root view, AppState
    ├── Config/               # Build configurations (xcconfig)
    ├── Sources/
    │   ├── App/              # TiklaApp, RootView, Configuration
    │   ├── Components/       # Reusable UI (Button, Card, Sheet, ...)
    │   ├── Core/             # Auth, Models, Network, Store, Utilities
    │   ├── Features/         # Feature modules (Home, Profile, AI, ...)
    │   └── Navigation/       # Routing
    ├── Assets.xcassets/      # Colors, app icons, images
    ├── PrivacyInfo.xcprivacy # Apple Privacy Manifest
    ├── Products.storekit     # StoreKit configuration
    └── Tikla.entitlements    # Capabilities
```

## Architecture

- **SwiftUI** with the `@Observable` macro (iOS 17+)
- **MVVM**: views are dumb; `@Observable` ViewModels own state and side effects
- **Concurrency**: Swift 6 strict concurrency; `@MainActor` by default for UI
- **Networking**: `URLSession` with `async/await`; typed responses via `Codable`
- **Auth**: Clerk iOS SDK (session token forwarded to the backend)
- **Payments**: StoreKit 2 (`Products.storekit` for local testing)

## Build & test

```bash
# Build
xcodebuild -project Tikla.xcodeproj -scheme Tikla \
  -destination 'platform=iOS Simulator,name=iPhone 16' build

# Test
xcodebuild -project Tikla.xcodeproj -scheme Tikla \
  -destination 'platform=iOS Simulator,name=iPhone 16' test
```

## Privacy

The app ships with a [Privacy Manifest](Tikla/PrivacyInfo.xcprivacy) declaring all required reason APIs and data collection categories per Apple's iOS 17+ requirements.

## License

[MIT](../LICENSE) — same as the rest of the monorepo.
