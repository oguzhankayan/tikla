# AI Profil Oluşturucu — Fizibilite & Uygulama Planı

> Tarih: 2 Nisan 2026  
> Durum: Değerlendirme aşamasında

## Özet

Kullanıcının kendini anlattığı bir prompt + sosyal medya linklerinden yola çıkarak, AI ile otomatik profil oluşturma sistemi. Bio, link başlıkları, sosyal ikonlar, tema önerisi — hepsi tek akışta.

---

## Kullanıcı Akışı

```
1. Kullanıcı kayıt olur → Onboarding adımları biter
2. "Profilini AI ile oluştur" butonu → Dialog açılır
3. Kendini anlat: "Moda içerik üreticisiyim, 
   Instagram ve TikTok'ta paylaşım yapıyorum, 
   e-ticaret affiliate linkleri paylaşıyorum"
4. Sosyal medya linklerini yapıştır (opsiyonel)
5. "Oluştur" → 5-10 sn bekleme (streaming animasyonla)
6. Sonuç: Bio, başlıklar, linkler, tema önerisi — hepsi dolu
7. Kullanıcı beğenirse "Uygula", beğenmezse düzenler
```

---

## Teknik Mimari

```
Kullanıcı Girişi (prompt + linkler)
        │
        ▼
  /api/ai/generate-profile (Backend)
        │
        ▼
  Claude API (tool_use modunda)
        │
        ├──► tool: search_creator(name/username)
        │         → SerpAPI veya Google Custom Search
        │         → Sonuçlar Claude'a geri döner
        │
        ├──► tool: generate_profile(...)
        │         → Structured JSON output
        │
        ▼
  Sonuç:
  {
    bio: "Moda tutkunu, stil ilhamı & affiliate önerileri",
    socialIcons: [
      { platform: "instagram", url: "https://instagram.com/user" },
      { platform: "tiktok", url: "https://tiktok.com/@user" }
    ],
    links: [
      { title: "Son Videom", url: "...", size: "big" },
      { title: "Favori Ürünlerim", url: "...", size: "medium" }
    ],
    theme: {
      themeId: "coral",
      fontFamily: "Poppins"
    },
    suggestions: ["Spotify hesabını ekle", "YouTube kanalı bulunamadı"]
  }
```

### Claude API tool_use Şeması

```json
{
  "name": "generate_profile",
  "input_schema": {
    "type": "object",
    "required": ["bio", "links", "theme"],
    "properties": {
      "bio": {
        "type": "string",
        "description": "Max 160 karakter profil biyografisi"
      },
      "socialIcons": {
        "type": "array",
        "items": {
          "type": "object",
          "properties": {
            "platform": { "type": "string" },
            "url": { "type": "string" }
          }
        }
      },
      "links": {
        "type": "array",
        "items": {
          "type": "object",
          "properties": {
            "title": { "type": "string" },
            "url": { "type": "string" },
            "size": { "enum": ["big", "medium", "small"] }
          }
        }
      },
      "theme": {
        "type": "object",
        "properties": {
          "themeId": { "type": "string" },
          "fontFamily": { "type": "string" }
        }
      },
      "suggestions": {
        "type": "array",
        "items": { "type": "string" }
      }
    }
  }
}
```

---

## Mevcut Yapıya Entegrasyon

### Zaten var olan yapılar:
- **Onboarding wizard** (2 adım) → 3. adım olarak AI eklenebilir
- **21 tema preset** (3 free, 18 pro) → Claude'a sunulup en uygununu seçtirebiliriz
- **114 platform tanımı** → Claude'a platform listesi verip eşleştirme yaptırabiliriz
- **socialIcons JSONB** → Claude'un output'u direkt DB'ye yazılabilir
- **Link ekleme API'si** → Toplu link ekleme için batch endpoint

### Yeni yazılması gereken:
1. `/api/ai/generate-profile` — Claude API + opsiyonel arama entegrasyonu
2. `AIProfileDialog` component — kullanıcı giriş formu + sonuç önizleme
3. SerpAPI veya Google Custom Search entegrasyonu (Faz 2)
4. Streaming UI (sonuçları kademeli gösterme)

### Gerekli Environment Variables:
```
ANTHROPIC_API_KEY=sk-ant-...
SERPAPI_KEY=...           # Faz 2 için
GOOGLE_CSE_API_KEY=...    # Alternatif: Faz 2 için
GOOGLE_CSE_ID=...         # Alternatif: Faz 2 için
```

---

## Maliyet Analizi

### İstek Başı Token Tahmini

| Bileşen | Tahmini Token |
|---|---|
| System prompt (talimatlar, şema, tema listesi) | ~500-800 |
| Kullanıcı girişi (açıklama + linkler) | ~100-300 |
| Arama sonuçları (tool_use ile geri besleme) | ~500-2000 |
| Output (bio, başlıklar, tema JSON) | ~300-600 |
| **Toplam istek başı** | **~1,400-3,700 token** |

### Aylık Maliyet Tablosu

| Ölçek | Claude API (Haiku) | Claude API (Sonnet) | Arama API | Toplam |
|---|---|---|---|---|
| 1K profil/ay | ~$1-3 | ~$5-12 | ~$5-10 | **$6-22** |
| 10K profil/ay | ~$10-30 | ~$30-120 | ~$50-100 | **$60-220** |
| 100K profil/ay | ~$100-300 | ~$300-1,200 | ~$500-1,000 | **$600-2,200** |

### Model Seçimi
- **Geliştirme:** Claude Sonnet (kalite kontrolü için)
- **Production:** Claude Haiku ile benchmark yap — yeterliyse 5-10x daha ucuz ve 2-3x daha hızlı
- Bu görev nispeten basit (yapılandırılmış üretim), Haiku muhtemelen yeterli

---

## Plan Ayrımı

| Özellik | Free | Pro | Business |
|---|---|---|---|
| AI profil oluşturma | 1 kez | Sınırsız | Sınırsız |
| Web aramayla link keşfi | Yok | Var | Var |
| Tema önerisi | Temel (3 free tema) | Tüm temalar | Tüm temalar |
| Bio yeniden oluşturma | Yok | Var | Var |

---

## Uygulama Fazları

### Faz 1: Temel AI Profil Oluşturma (1-2 gün)

**Kapsam:** Arama yok, sadece kullanıcının yazdığı prompt + yapıştırdığı linklerden profil oluşturma.

- [ ] `/api/ai/generate-profile` backend endpoint
- [ ] Claude API entegrasyonu (tool_use ile structured output)
- [ ] `AIProfileDialog` — input formu (prompt textarea + link yapıştırma alanı)
- [ ] Sonuç önizleme ekranı (bio, linkler, tema)
- [ ] "Uygula" butonu — profili güncelle, linkleri ekle, temayı uygula
- [ ] Streaming UI (kademeli yükleme animasyonu)
- [ ] Rate limiting (free: 1/gün, pro: 10/gün)
- [ ] Dashboard'a "AI ile oluştur" butonu ekleme

### Faz 2: Web Arama Entegrasyonu (3-5 gün)

**Kapsam:** Kullanıcı adını/username'ini web'de arayıp eksik linkleri keşfetme.

- [ ] SerpAPI veya Google Custom Search entegrasyonu
- [ ] Claude tool_use loop — arama çağrısı yapma, sonuçları yorumlama
- [ ] Bulunan linkleri onay için listeleme (checkbox'lu)
- [ ] Platform eşleştirme (arama sonuçlarından platform tespiti)
- [ ] Pro/Business plan kontrolü

### Faz 3: Gelişmiş Özellikler (ilerisi)

- [ ] "Bio'mu yeniden yaz" inline butonu (mevcut profil üzerinden)
- [ ] "Link başlığını iyileştir" önerisi
- [ ] Rakip analizi: "Bu alandaki popüler creator'lar şunları kullanıyor..."
- [ ] A/B test önerisi: "Bu iki bio'dan hangisi daha iyi?"
- [ ] Periyodik profil optimizasyon önerileri (email/bildirim)

---

## Riskler ve Çözümler

| Risk | Çözüm |
|---|---|
| Claude yanlış/uygunsuz bio üretir | "Öneri" olarak göster, kullanıcı onaylasın/düzenlesin |
| Arama yanlış kişiyi bulur | Bulunan linkleri onay için listele, otomatik ekleme yok |
| Maliyet kontrolden çıkar | Per-user rate limit + plan bazlı kota |
| Latency yüksek (5-15sn) | Streaming + kademeli animasyon + Haiku modeli |
| Claude API kesintisi | Basit template-based fallback generator |
| Kötü niyetli prompt injection | System prompt'ta sıkı talimatlar + output validasyonu |

---

## Rekabet Analizi

| Rakip | AI Özelliği | Bizim Farkımız |
|---|---|---|
| Linktree | AI Link Titles (sadece başlık önerisi) | Tam profil oluşturma |
| Beacons.ai | AI Bio Generator (sadece bio) | Bio + linkler + tema + arama |
| Later | AI içerik önerisi (sınırlı) | Kapsamlı profil kurulumu |
| Durable.co | AI web sitesi oluşturma | Link-in-bio'ya özel optimize |
| **tikla.to** | **Arama + profil + tema + linkler** | **Tek akışta tam profil** |

**Hiçbir rakip** arama + profil oluşturma + tema önerisi'ni tek akışta yapmıyor. Bu ciddi bir farklılaştırıcı.

---

## Notlar

- Anthropic API key gerekecek (`ANTHROPIC_API_KEY`)
- Haiku ile başlayıp kaliteyi test et, gerekirse Sonnet'e geç
- Free kullanıcılara 1 hak ver — conversion hook olarak çalışır
- Onboarding'e entegre et: "3 adımda hazır" → "AI ile 30 saniyede hazır"
