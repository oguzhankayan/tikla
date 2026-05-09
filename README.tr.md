<div align="center">

# Tıkla

**Türkiye'nin deep link destekli açık kaynak link-in-bio platformu.**

[tikla.to](https://tikla.to) · [iOS App Store](https://apps.apple.com/tr/app/) · [Belgeler](#belgeler)

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Next.js](https://img.shields.io/badge/Next.js-15-black?logo=next.js)](https://nextjs.org)
[![Swift](https://img.shields.io/badge/Swift-6-orange?logo=swift)](https://swift.org)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)

</div>

---

Tıkla, kullanıcıların tek bir bağlantı arkasında tüm sosyal varlıklarını topladığı, **iOS/Android cihazlarda yerel uygulamayı doğrudan açabilen** (deep link) bir bio link platformudur. Bu repo, hem **Next.js web platformunu** hem de **iOS uygulamasını** içerir.

## İçindekiler

- [Özellikler](#özellikler)
- [Mimari](#mimari)
- [Hızlı Başlangıç](#hızlı-başlangıç)
  - [Web](#web-nextjs)
  - [iOS](#ios-swiftui)
- [Belgeler](#belgeler)
- [Katkıda Bulunma](#katkıda-bulunma)
- [Lisans](#lisans)

## Özellikler

- 🔗 **Bio Link Sayfaları** — Özelleştirilebilir link-in-bio profilleri, çoklu sayfa desteği
- 📱 **Deep Link Motoru** — TikTok, Instagram, YouTube, Trendyol, Hepsiburada ve 30+ uygulamayı yerel olarak açan akıllı bounce sistemi
- 📊 **Analitik** — Tıklama, ülke, cihaz, referrer takibi (Tinybird tabanlı)
- 🎨 **Tema Sistemi** — 20+ hazır tema, özel renk/font/CSS desteği
- 🧑‍🤝‍🧑 **Ajans Modu** — Çoklu profil yönetimi, ekip davet sistemi
- 📧 **E-posta Toplama** — Ziyaretçi formu, abone yönetimi
- 📝 **Blog** — SEO uyumlu içerik platformu
- 🔢 **QR Kod** — Özelleştirilebilir QR oluşturucu
- 💎 **Dijital Ürün Satışı** — Email-gated içerik, premium link erişimi
- 🤖 **AI Profil Asistanı** — Otomatik biyografi ve link önerisi
- 🎯 **Referans Programı** — Davet kodu ile büyüme

## Mimari

Bu monorepo iki bağımsız projeden oluşur:

```
tikla/
├── web/        Next.js 15 web platformu (tikla.to)
├── ios/        SwiftUI iOS uygulaması
└── docs/       Ortak teknik dokümantasyon (yakında)
```

### Web (`web/`)

| Katman | Teknoloji |
|---|---|
| Framework | Next.js 15 (App Router, RSC) |
| Dil | TypeScript 5.9 |
| Veritabanı | PostgreSQL (Neon) + Drizzle ORM |
| Auth | Clerk |
| Ödeme | iyzico (TR), Lemon Squeezy (global) |
| E-posta | Resend |
| Analitik | Tinybird, GA4, Meta Pixel |
| Cache | Upstash Redis |
| Depolama | Cloudflare R2 |
| UI | Tailwind CSS 4, Framer Motion |
| Test | Vitest, Testing Library |

### iOS (`ios/`)

| Katman | Teknoloji |
|---|---|
| Framework | SwiftUI (iOS 17+) |
| Dil | Swift 6 |
| Mimari | MVVM + @Observable |
| Auth | Clerk iOS SDK |
| Ödeme | StoreKit 2 |
| Ağ | URLSession + async/await |
| Min. iOS | 17.0 |

## Hızlı Başlangıç

### Web (Next.js)

#### Gereksinimler

- Node.js 18+ (önerilen 20+)
- PostgreSQL veya [Neon](https://neon.tech) hesabı
- [Clerk](https://clerk.com), [Resend](https://resend.com), [Upstash Redis](https://upstash.com) hesapları

#### Kurulum

```bash
git clone https://github.com/oguzhankayan/tikla.git
cd tikla/web

npm install
cp .env.local.example .env.local
# .env.local içine kendi anahtarlarını ekle

npm run db:push     # Drizzle schema'yı veritabanına uygula
npm run dev         # http://localhost:3000
```

Tüm environment değişkenleri için: [`web/.env.local.example`](web/.env.local.example)

### iOS (SwiftUI)

#### Gereksinimler

- macOS 14+ ile Xcode 16+
- iOS 17+ simülatör veya cihaz
- Web backend'inin çalışıyor olması (yerel veya production)

#### Kurulum

```bash
cd ios
open Tikla.xcodeproj
```

Xcode içinde:

1. `Tikla/Config/Debug.xcconfig` ve `Release.xcconfig` dosyalarını kendi `CLERK_PUBLISHABLE_KEY` değerinle güncelle
   > **Not:** Clerk publishable key'leri **public**'tir (Stripe publishable key gibi). Repodaki değer `tikla.to` domain'ine bağlıdır; kendi domain'inle çalışmak için Clerk Dashboard'dan kendi anahtarını al.
2. Bundle Identifier'ı kendi geliştirici hesabınla değiştir
3. `Sources/App/Configuration.swift` içindeki API base URL'i kendi backend'ine yönlendir
4. ⌘R ile çalıştır

## Belgeler

- [`web/`](web/) — Web platformunun yapısı, API endpoints, deep link sistemi
- [`ios/`](ios/) — iOS app yapısı, modüller, build talimatları
- [`docs/`](web/docs/) — Genel teknik dokümantasyon

## Yol Haritası

- [ ] Android native uygulama
- [ ] Açık API ve webhook sistemi
- [ ] Self-hosted Docker dağıtımı
- [ ] Topluluk tema marketplace'i

## Katkıda Bulunma

Pull request'ler memnuniyetle karşılanır! Lütfen önce [CONTRIBUTING.md](CONTRIBUTING.md) dosyasını oku.

Büyük değişiklikler için önce bir [issue](https://github.com/oguzhankayan/tikla/issues) açıp tartışmaya başlamak iyi olur.

### Davranış Kuralları

Bu projeye katılım [Contributor Covenant](CODE_OF_CONDUCT.md) davranış kurallarına uymayı gerektirir.

## Güvenlik

Bir güvenlik açığı bulduysan, lütfen GitHub issue açmak yerine [SECURITY.md](SECURITY.md) içindeki yönergeleri izle.

## Lisans

[MIT](LICENSE) © Oğuzhan Kayan

---

<div align="center">

**[⬆ Başa dön](#tıkla)**

Türkiye'de ❤️ ile yapıldı

</div>
