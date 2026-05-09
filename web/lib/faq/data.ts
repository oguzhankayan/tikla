export type FAQ = {
  id: string
  question: string
  answer: string
  category: 'pricing' | 'features' | 'general'
  showOn: ('pricing' | 'features' | 'faq')[]
}

export const faqs: FAQ[] = [
  // PRİCİNG SORULARI
  {
    id: 'what-is-deep-link',
    question: 'Deep link bypass nedir?',
    answer: 'Instagram, TikTok ve diğer sosyal uygulamalar, bio linklerini kendi içlerindeki kısıtlı bir tarayıcıda açar. Bu tarayıcı yavaş çalışır, çerezleri tanımaz ve kullanıcının tekrar giriş yapmasını gerektirir. tikla.to\'nun deep link teknolojisi bu tarayıcıyı atlayarak linki doğrudan kullanıcının telefonundaki gerçek tarayıcıda veya uygulamada açar. Sonuç: daha az kayıp, daha fazla dönüşüm.',
    category: 'pricing',
    showOn: ['pricing', 'faq']
  },
  {
    id: 'trial-ends',
    question: '14 günlük deneme bitince ne olur?',
    answer: 'Deneme süresi sonunda otomatik olarak ücretsiz plana geçersin. Otomatik ücretlendirme yapılmaz. Oluşturduğun sayfa ve linkler kaybolmaz, sadece Pro özellikleri (deep link, gelişmiş analytics, marka kaldırma) devre dışı kalır. Devam etmek istersen plan satın alabilirsin.',
    category: 'pricing',
    showOn: ['pricing', 'faq']
  },
  {
    id: 'credit-card',
    question: 'Ödeme nasıl yapılır?',
    answer: 'Pro veya İşletme planını başlatmak için kart doğrulama amacıyla ₺1 tahsil edilir. Deneme süresi sonunda otomatik ücretlendirme yapılmaz. İstediğin zaman iptal edebilirsin.',
    category: 'pricing',
    showOn: ['pricing', 'faq']
  },
  {
    id: 'cancel',
    question: 'İstediğim zaman iptal edebilir miyim?',
    answer: 'Evet, istediğin zaman tek tıkla iptal edebilirsin. İptal ettiğinde mevcut dönemin sonuna kadar Pro özelliklerini kullanmaya devam edersin. Gün ortasında iptal etsen bile o aya ait ücret iade edilmez ancak bir sonraki aydan itibaren ücret kesilmez.',
    category: 'pricing',
    showOn: ['pricing', 'faq']
  },
  {
    id: 'vs-linktree',
    question: 'Linktree\'den farkı ne?',
    answer: 'Linktree Türkçe arayüz sunmuyor, TL fiyatlandırması yok ve deep link teknolojisi bulunmuyor. tikla.to Türkiye\'ye özel: tam Türkçe arayüz, TL ile ödeme, iyzico entegrasyonu ve Instagram/TikTok\'un in-app tarayıcısını atlayan deep link desteği. E-ticaret affiliate linkleri için optimize edilmiş ürün kartı ve deep link desteği sunuyor.',
    category: 'pricing',
    showOn: ['pricing', 'faq']
  },
  {
    id: 'data-security',
    question: 'Verilerim güvende mi?',
    answer: 'Evet. Tüm veriler Türkiye\'de barındırılır, KVKK uyumludur. Ödeme işlemleri iyzico altyapısı üzerinden 3D Secure ile gerçekleştirilir. Kullanıcı verilerini üçüncü taraflarla paylaşmıyor veya satmıyoruz.',
    category: 'pricing',
    showOn: ['pricing', 'faq']
  },

  // FEATURES SORULARI
  {
    id: 'supported-apps',
    question: 'Deep link hangi uygulamaları destekliyor?',
    answer: 'Instagram, TikTok, YouTube, Spotify, Twitter/X, Twitch, Telegram, WhatsApp, Discord, Facebook dahil 50\'den fazla uygulama destekleniyor. Kullanıcı linke tıkladığında cihazında ilgili uygulama yüklüyse doğrudan uygulamada, yüklü değilse uygulama mağazasında açılır.',
    category: 'features',
    showOn: ['features', 'faq']
  },
  {
    id: 'multiple-pages',
    question: 'Birden fazla sayfa nasıl çalışıyor?',
    answer: 'Her sayfa tikla.to/istedigin-url formatında ayrı bir adrese sahip. Ana sayfanın yanına portfolyo, mağaza veya kampanya için bağımsız sayfalar oluşturabilirsin. Her sayfa ayrı analytics verisine sahip, ayrı QR kodu üretilebilir.',
    category: 'features',
    showOn: ['features', 'faq']
  },
  {
    id: 'qr-customization',
    question: 'QR kodumu özelleştirebilir miyim?',
    answer: 'Pro ve İşletme planlarında QR kodunun rengini, arka planını ve ortasına logo eklemeyi destekliyoruz. Oluşturulan QR kodlar PNG ve SVG formatında indirilebilir.',
    category: 'features',
    showOn: ['features', 'faq']
  },
  {
    id: 'analytics-retention',
    question: 'Analytics verileri ne kadar süre saklanıyor?',
    answer: 'Ücretsiz planda 7 gün, Pro planda 90 gün, İşletme planda 365 gün geriye dönük veri görüntülenebilir. Veriler silinmez — sadece görüntüleme aralığı plana göre değişir.',
    category: 'features',
    showOn: ['features', 'faq']
  },

  // GENEL SORULAR (sadece /faq'ta)
  {
    id: 'no-technical-knowledge',
    question: 'tikla.to\'yu kullanmak için teknik bilgi gerekiyor mu?',
    answer: 'Hayır. Kayıt olduktan sonra kullanıcı adını seç, linklerini ekle, hazır. Ortalama kurulum süresi 3 dakika.',
    category: 'general',
    showOn: ['faq']
  },
  {
    id: 'more-traffic',
    question: 'Sayfama nasıl daha fazla trafik çekebilirim?',
    answer: 'Instagram, TikTok ve diğer profillerin bio bölümüne tikla.to linkini ekle. Story ve Reels paylaşımlarında linki öne çıkar. QR kodunu fiziksel materyallere (kartvizit, afiş) ekleyebilirsin.',
    category: 'general',
    showOn: ['faq']
  },
  {
    id: 'link-limit',
    question: 'Ücretsiz planda kaç link ekleyebilirim?',
    answer: 'Tüm planlarda sınırsız link ekleyebilirsin. Ücretsiz plan ile ücretli planlar arasındaki fark link sayısı değil, deep link desteği, analytics derinliği ve marka kaldırma gibi özelliklerdir.',
    category: 'general',
    showOn: ['faq']
  },
  {
    id: 'affiliate-link-nasil-olusturulur',
    question: 'Affiliate linkimi nasıl oluştururum?',
    answer: 'İlgili e-ticaret platformunun affiliate programına katıl, ardından ürün sayfasında Paylaş veya Affiliate Linki Oluştur seçeneğini kullan. Kısa linkleri doğrudan yapıştırabilirsin — parametreler encode edilmiş olarak korunur.',
    category: 'general',
    showOn: ['faq']
  },
  {
    id: 'payments',
    question: 'tikla.to üzerinden ödeme alabilir miyim?',
    answer: 'Şu an doğrudan ödeme alma özelliği yol haritamızda. Mevcut durumda e-ticaret platformlarındaki mağazana veya harici ödeme sayfana deep link ile yönlendirme yapabilirsin.',
    category: 'general',
    showOn: ['faq']
  },
]
