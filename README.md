<div align="center">

# Tıkla

**Open-source link-in-bio platform with native deep-link superpowers.**

[tikla.to](https://tikla.to) · [iOS App Store](https://apps.apple.com/tr/app/) · [Türkçe README](README.tr.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Next.js](https://img.shields.io/badge/Next.js-15-black?logo=next.js)](https://nextjs.org)
[![Swift](https://img.shields.io/badge/Swift-6-orange?logo=swift)](https://swift.org)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)

</div>

---

Tıkla is a link-in-bio platform that turns one URL into a launchpad for everything you do online — and unlike most competitors, it **opens content in the user's native app** (TikTok, Instagram, YouTube, Trendyol, Hepsiburada, and 30+ more) instead of trapping them in an in-app browser.

This monorepo contains both the **Next.js web platform** and the **SwiftUI iOS app**.

## Table of Contents

- [Features](#features)
- [Architecture](#architecture)
- [Quick Start](#quick-start)
  - [Web](#web-nextjs)
  - [iOS](#ios-swiftui)
- [Documentation](#documentation)
- [Roadmap](#roadmap)
- [Contributing](#contributing)
- [License](#license)

## Features

- 🔗 **Bio link pages** — Customizable link-in-bio profiles with multi-page support
- 📱 **Native deep-link engine** — Smart bounce system that opens TikTok, Instagram, YouTube, Trendyol, Hepsiburada, and 30+ apps natively on iOS/Android
- 📊 **Analytics** — Click, country, device, and referrer tracking (powered by Tinybird)
- 🎨 **Theme system** — 20+ presets with custom colors, fonts, and CSS
- 🧑‍🤝‍🧑 **Agency mode** — Multi-profile management and team invites
- 📧 **Email capture** — Visitor opt-in forms and subscriber management
- 📝 **Blog** — SEO-friendly content platform
- 🔢 **QR codes** — Customizable QR generator
- 💎 **Digital products** — Email-gated content and premium link access
- 🤖 **AI profile assistant** — Auto-generated bios and link suggestions
- 🎯 **Referral program** — Invite-code-based growth

## Architecture

This monorepo contains two independent applications:

```
tikla/
├── web/        Next.js 15 web platform (tikla.to)
├── ios/        SwiftUI iOS application
└── docs/       Shared technical documentation (coming soon)
```

### Web (`web/`)

| Layer | Technology |
|---|---|
| Framework | Next.js 15 (App Router, RSC) |
| Language | TypeScript 5.9 |
| Database | PostgreSQL (Neon) + Drizzle ORM |
| Auth | Clerk |
| Payments | iyzico (TR), Lemon Squeezy (global) |
| Email | Resend |
| Analytics | Tinybird, GA4, Meta Pixel |
| Cache | Upstash Redis |
| Storage | Cloudflare R2 |
| UI | Tailwind CSS 4, Framer Motion |
| Testing | Vitest, Testing Library |

### iOS (`ios/`)

| Layer | Technology |
|---|---|
| Framework | SwiftUI (iOS 17+) |
| Language | Swift 6 |
| Architecture | MVVM + `@Observable` |
| Auth | Clerk iOS SDK |
| Payments | StoreKit 2 |
| Networking | URLSession + async/await |
| Min. iOS | 17.0 |

## Quick Start

### Web (Next.js)

#### Requirements

- Node.js 18+ (20+ recommended)
- PostgreSQL or a [Neon](https://neon.tech) account
- Accounts on [Clerk](https://clerk.com), [Resend](https://resend.com), and [Upstash Redis](https://upstash.com)

#### Setup

```bash
git clone https://github.com/oguzhankayan/tikla.git
cd tikla/web

npm install
cp .env.local.example .env.local
# Fill in your own keys

npm run db:push     # Apply Drizzle schema to your database
npm run dev         # http://localhost:3000
```

All environment variables are documented in [`web/.env.local.example`](web/.env.local.example).

### iOS (SwiftUI)

#### Requirements

- macOS 14+ with Xcode 16+
- iOS 17+ simulator or device
- A running web backend (local or production)

#### Setup

```bash
cd ios
open Tikla.xcodeproj
```

In Xcode:

1. Update `CLERK_PUBLISHABLE_KEY` in `Tikla/Config/Debug.xcconfig` and `Release.xcconfig` with your own value
   > **Note:** Clerk publishable keys are **public by design** (just like a Stripe publishable key). The value in this repo is bound to the `tikla.to` domain — to use your own domain, generate a key in your Clerk dashboard.
2. Change the Bundle Identifier to match your developer account
3. Point the API base URL in `Sources/App/Configuration.swift` at your backend
4. Press ⌘R to run

## Documentation

- [`web/`](web/) — Web app structure, API endpoints, deep link strategy
- [`ios/`](ios/) — iOS app structure, modules, build instructions
- [`web/docs/`](web/docs/) — General technical documentation

## Roadmap

- [ ] Native Android app
- [ ] Public API and webhooks
- [ ] Self-hosted Docker distribution
- [ ] Community theme marketplace

## Contributing

Pull requests are welcome! Please read [CONTRIBUTING.md](CONTRIBUTING.md) before opening one.

For larger changes, please open an [issue](https://github.com/oguzhankayan/tikla/issues) first to discuss what you'd like to change.

### Code of Conduct

Participation in this project is governed by our [Code of Conduct](CODE_OF_CONDUCT.md), adapted from the Contributor Covenant.

## Security

If you discover a security vulnerability, please **do not open a public GitHub issue**. Follow the process described in [SECURITY.md](SECURITY.md) instead.

## License

[MIT](LICENSE) © Oğuzhan Kayan

---

<div align="center">

**[⬆ Back to top](#tıkla)**

Made with ❤️ in Türkiye

</div>
