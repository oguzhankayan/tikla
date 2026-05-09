# Tıkla'ya Katkıda Bulunma

Tıkla'yı geliştirmek için zaman ayırdığın için teşekkürler! 🎉

## Nasıl katkı verebilirim?

### 🐛 Hata bildirimi

Hata bulduysan [issue aç](https://github.com/oguzhankayan/tikla/issues/new). Lütfen şunları ekle:

- Net bir başlık ve açıklama
- Hatayı yeniden üretme adımları
- Beklenen davranış vs. gerçekleşen davranış
- Ekran görüntüleri (varsa)
- Ortam bilgisi (tarayıcı/iOS sürümü, vs.)

### 💡 Özellik önerisi

Yeni özellik fikrin varsa önce bir [issue aç](https://github.com/oguzhankayan/tikla/issues/new) ve tartışmaya başla. Doğrudan büyük PR atmadan önce yön konusunda anlaşmak hem sana hem bize zaman kazandırır.

### 🔧 Pull Request

1. Fork'la, yeni bir dal aç (`git checkout -b feat/harika-ozellik`)
2. Değişiklikleri yap, commit'le (aşağıdaki stili izle)
3. Test'lerini çalıştır
4. Branch'ini push'la ve PR aç

#### Commit mesajı stili

[Conventional Commits](https://www.conventionalcommits.org/) kullanıyoruz:

```
feat: yeni QR kod özelleştirme paneli
fix: deep link iOS Safari'de açılmıyordu
docs: README'ye iOS kurulum adımları eklendi
refactor: link bounce stratejisini sadeleştir
test: analytics aggregator testlerini güçlendir
chore: bağımlılıkları güncelle
```

Kapsam ekleyebilirsin: `feat(deep-link): ...`, `fix(ios): ...`

#### PR kontrol listesi

- [ ] Test eklendi/güncellendi (gerekiyorsa)
- [ ] Lint hatası yok (`npm run lint` web için)
- [ ] Mevcut testler geçiyor (`npm test` web, Xcode test iOS)
- [ ] Değişiklik kullanıcıya yansıyorsa ekran görüntüsü/video eklendi
- [ ] Yeni env değişkeni varsa `.env.local.example` güncellendi
- [ ] PR başlığı conventional commits formatında

## Geliştirme ortamı

### Web

```bash
cd web
npm install
cp .env.local.example .env.local
npm run dev
```

Komutlar:
```bash
npm run dev          # Dev sunucu
npm run build        # Production build
npm run lint         # ESLint
npm test             # Vitest
npm run test:watch   # Test izle
npm run db:generate  # Drizzle migration
npm run db:push      # Schema'yı DB'ye uygula
npm run db:studio    # Drizzle Studio
```

### iOS

```bash
cd ios
open Tikla.xcodeproj
```

Xcode'da ⌘R ile çalıştır, ⌘U ile test et.

## Kod stili

### Web (TypeScript)

- ESLint + Prettier yapılandırması projeyle birlikte gelir
- Server Component default; ihtiyaç olunca `"use client"`
- Drizzle schema değişikliklerinde mutlaka migration üret
- API route'ları `app/api/` altında, validation için zod kullan

### iOS (Swift)

- SwiftUI + `@Observable` (ObservableObject değil)
- `@MainActor` aktör izolasyonu, async/await
- View'ların body'sinde iş mantığı yok — ViewModel'e taşı
- Swift 6 strict concurrency uyumlu

## Dil

- Kod, commit mesajları, kod yorumları: **İngilizce**
- Kullanıcıya yönelik UI metinleri: Türkçe + İngilizce (i18n)
- Issue/PR açıklamaları: Türkçe veya İngilizce — ikisi de OK

## Lisans

Katkıların [MIT lisansı](LICENSE) altında yayınlanacağını kabul ediyorsun.

## Sorular?

Bir issue aç veya tartışmaya başla. Topluluk olarak büyüyoruz, soru sormaktan çekinme.
