# Güvenlik Politikası

## Desteklenen sürümler

Aktif olarak desteklenen ve güvenlik yaması yayınladığımız sürümler:

| Sürüm | Destek |
| ----- | ------ |
| `main` (latest) | ✅ |
| Diğer | ❌ |

## Güvenlik açığı bildirme

Tıkla'da bir güvenlik açığı bulduysan, lütfen **GitHub'da public bir issue açma**. Bunun yerine sorumlu açıklama (responsible disclosure) süreciyle iletişime geç:

📧 **security@tikla.to**

Bildirimde lütfen şunları ekle:

- Açığın türü (XSS, SQL injection, IDOR, vb.)
- Etkilenen dosyalar/endpoint'ler
- Yeniden üretme adımları (PoC veya exploit kodu)
- Potansiyel etki
- (Opsiyonel) Önerdiğin düzeltme

### Süreç

1. **24 saat içinde** raporu aldığımızı onaylarız
2. **72 saat içinde** doğrulama ve önem derecesi belirleme
3. **30 gün içinde** kritik açıklar için yama
4. Yama yayınlandıktan sonra (kararlaştırılırsa) seni `SECURITY.md`'de teşekkürler bölümünde anabiliriz

### Kapsam

✅ Kapsam içinde:
- `tikla.to` ve `*.tikla.to` domain'leri
- iOS uygulaması (App Store sürümü)
- Bu repodaki kod

❌ Kapsam dışında:
- Üçüncü parti servisler (Clerk, Neon, Resend, vb.) — onlara doğrudan bildir
- Sosyal mühendislik / fiziksel saldırılar
- Self-hosted kurulumlar
- DoS/spam (ayrı bir kategoride değerlendirilir)

## Güvenli geliştirme

Bu projeye katkı sağlarken:

- **Asla** gerçek API key, token, password commit etme
- `.env*` dosyaları `.gitignore`'da, gerçek değerlerle paylaşma
- `git log`'a sızdırılmış secret bulursan derhal rapor et
- Bağımlılıkları düzenli güncelle (`npm audit`, `swift package update`)

Teşekkürler — Tıkla'yı güvenli tuttuğun için 🙏
