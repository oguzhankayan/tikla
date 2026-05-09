# Deep Link Test Protokolü ve Sonuçları

## Test Talimatı

Her satır için: bir influencer test hesabı oluştur, linki bio'ya ekle, ilgili uygulamadan aç ve sonucu not et.

## Trendyol

| Platform | OS | Kaynak App | Sonuç | Tarih |
|---|---|---|---|---|
| Trendyol | iOS | Instagram | [ ] Bekliyor | |
| Trendyol | Android | Instagram | [ ] Bekliyor | |
| Trendyol | iOS | TikTok | [ ] Bekliyor | |
| Trendyol | Android | TikTok | [ ] Bekliyor | |
| Trendyol | iOS | Safari (Normal) | [ ] Bekliyor | |

## Hepsiburada

| Platform | OS | Kaynak App | Sonuç | Tarih |
|---|---|---|---|---|
| Hepsiburada | iOS | Instagram | [ ] Bekliyor | |
| Hepsiburada | Android | Instagram | [ ] Bekliyor | |
| Hepsiburada | iOS | TikTok | [ ] Bekliyor | |
| Hepsiburada | Android | TikTok | [ ] Bekliyor | |

## Amazon

| Platform | OS | Kaynak App | Sonuç | Tarih |
|---|---|---|---|---|
| Amazon | iOS | Instagram | [ ] Bekliyor | |
| Amazon | Android | Instagram | [ ] Bekliyor | |
| Amazon | iOS | Safari (Normal) | [ ] Bekliyor | |

## Affiliate Parametre Kontrolü

| Test | Sonuç | Tarih |
|---|---|---|
| Trendyol: `?boutiqueId=xxx` parametresi intent sonrası korunuyor mu? | [ ] Bekliyor | |
| Amazon: `?tag=xxx` parametresi iOS scheme'de korunuyor mu? | [ ] Bekliyor | |

## Başarısız Senaryolar İçin Aksiyon Planı

Bir test başarısız olursa:

1. `lib/deep-link/app-registry.ts` içinde ilgili platformun `iosScheme` veya `deepLinkPathBuilder` alanını güncelle
2. `lib/deep-link/strategies.ts` içinde o platform için fallback'i `overlay-only` olarak işaretle
3. Bu dosyada sonucu güncelle ve tarih ekle
4. Başarısız senaryoyu GitHub issue olarak aç

## Notlar

- iOS testleri gerçek cihazda yapılmalıdır (Simulator çalışmaz)
- Android testleri emülatörde yapılabilir ama gerçek cihaz tercih edilir
- Her test sonrası bu dosya güncellenmelidir
