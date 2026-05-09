/**
 * Blog post seed data — run via: npx tsx lib/blog/seed-posts.ts
 * Or insert directly through the admin panel.
 */
import { db } from "@/lib/db";
import { blogPosts } from "@/lib/db/schema";

const posts = [
  {
    title: "Link-in-Bio Nedir? İçerik Üreticileri İçin Eksiksiz Rehber",
    slug: "link-in-bio-nedir-rehber",
    excerpt:
      "Sosyal medyada tek link ile tüm içeriklerinizi paylaşmanın en etkili yolu: Link-in-bio araçları. Bu rehberde A'dan Z'ye her şeyi öğrenin.",
    status: "published" as const,
    tags: ["rehber", "link-in-bio", "sosyal-medya"],
    metaTitle: "Link-in-Bio Nedir? İçerik Üreticileri İçin Eksiksiz Rehber | Tıkla",
    metaDescription:
      "Link-in-bio nedir, nasıl kullanılır, neden önemlidir? İçerik üreticileri ve markalar için kapsamlı rehber.",
    content: `<div class="prose prose-lg max-w-none">

<p>Sosyal medya platformlarında profil bölümünüze yalnızca <strong>tek bir link</strong> ekleyebilirsiniz. Instagram, TikTok, YouTube — hepsi aynı kısıtlamayı uyguluyor. Peki birden fazla içeriği, ürünü veya sayfayı paylaşmak istediğinizde ne yaparsınız?</p>

<p>İşte tam burada <strong>link-in-bio</strong> araçları devreye giriyor.</p>

<h2>Link-in-Bio Tam Olarak Ne İşe Yarar?</h2>

<p>Link-in-bio, sosyal medya profilinize koyduğunuz tek linkin arkasında çalışan bir <strong>mikro landing page</strong>'dir. Bu sayfa üzerinden istediğiniz kadar bağlantıyı düzenli ve görsel olarak çekici bir şekilde paylaşabilirsiniz:</p>

<ul>
  <li>YouTube videolarınız</li>
  <li>Blog yazılarınız</li>
  <li>E-ticaret ürünleriniz</li>
  <li>Podcast'leriniz</li>
  <li>İletişim formunuz</li>
  <li>Diğer sosyal medya hesaplarınız</li>
</ul>

<h2>Neden Önemli?</h2>

<p>Rakamlar her şeyi anlatıyor:</p>

<ul>
  <li>Instagram kullanıcılarının <strong>%75'i</strong> bio'daki linke tıklıyor</li>
  <li>Birden fazla link sunmak dönüşüm oranını <strong>%40'a kadar</strong> artırabiliyor</li>
  <li>Link-in-bio kullanan içerik üreticileri, kullanmayanlara göre <strong>3 kat daha fazla</strong> trafik yönlendiriyor</li>
</ul>

<h2>İyi Bir Link-in-Bio Aracında Olması Gerekenler</h2>

<h3>1. Özelleştirilebilir Temalar</h3>
<p>Markanızla uyumlu renkler, fontlar ve düzenler seçebilmelisiniz. Tıkla'da düzinelerce hazır tema ve tam özelleştirme seçenekleri sunuyoruz.</p>

<h3>2. Analitik ve İstatistikler</h3>
<p>Hangi linkinize ne kadar tıklanıyor? Ziyaretçileriniz nereden geliyor? Bu verileri takip edebilmek, stratejinizi şekillendirmek için kritik.</p>

<h3>3. Deep Link Desteği</h3>
<p>Ziyaretçilerinizi doğrudan Instagram, Spotify veya YouTube uygulamasında açmak istediğiniz sayfaya yönlendirebilmelisiniz. Tarayıcıda açılmak yerine uygulamada açılmak, kullanıcı deneyimini çok daha iyi hale getirir.</p>

<h3>4. Mobil Uyumluluk</h3>
<p>Trafiğinizin büyük çoğunluğu mobil cihazlardan gelecek. Sayfanız her ekran boyutunda mükemmel görünmeli.</p>

<h3>5. Hız</h3>
<p>Yavaş yüklenen bir sayfa, ziyaretçilerinizin %53'ünü kaybetmenize neden olur. Sayfanız milisaniyeler içinde yüklenmeli.</p>

<h2>Tıkla ile Farkı Yaşayın</h2>

<p>Tıkla, Türkiye'nin ilk ve tek <strong>deep link destekli</strong> link-in-bio platformudur. Süper hızlı, göz alıcı temalar ve kapsamlı analitikler ile içeriklerinizi bir üst seviyeye taşıyın.</p>

<p><a href="/sign-up">Hemen ücretsiz hesap oluşturun</a> ve farkı kendiniz görün.</p>

</div>`,
  },
  {
    title: "Instagram Bio'nuzu Optimize Etmenin 7 Altın Kuralı",
    slug: "instagram-bio-optimizasyon-7-kural",
    excerpt:
      "Instagram bio'nuz dijital kartvizitinizdir. Bu 7 strateji ile profilinizi ziyaretçi çeken bir makineye dönüştürün.",
    status: "published" as const,
    tags: ["instagram", "optimizasyon", "ipuçları"],
    metaTitle: "Instagram Bio Optimizasyonu: 7 Altın Kural | Tıkla",
    metaDescription:
      "Instagram bio'nuzu nasıl optimize edersiniz? Daha fazla takipçi ve tıklama için 7 kanıtlanmış strateji.",
    content: `<div class="prose prose-lg max-w-none">

<p>Instagram bio'nuz, profilinize gelen birinin gördüğü <strong>ilk şeydir</strong>. 150 karakter sınırında kendinizi, markanızı ve değer teklifinizi anlatmanız gerekir. İşte bunu en etkili şekilde yapmanın 7 yolu:</p>

<h2>1. Net Bir Değer Teklifi Yazın</h2>

<p>Ziyaretçi, bio'nuzu okuduktan sonra "Bu kişiyi neden takip etmeliyim?" sorusunun cevabını bulmalı. Belirsiz ifadeler yerine spesifik olun:</p>

<p><strong>Kötü:</strong> "Hayatın tadını çıkarıyorum 🌍✨"<br />
<strong>İyi:</strong> "Haftalık bütçe dostu tarif videoları 🍳 | 50K+ tarif denendi"</p>

<h2>2. Anahtar Kelimeleri Kullanın</h2>

<p>Instagram'ın arama algoritması bio'nuzdaki kelimeleri indeksler. Hedef kitlenizin arayacağı terimleri doğal bir şekilde ekleyin. "Dijital pazarlama uzmanı" veya "El yapımı takı tasarımcısı" gibi.</p>

<h2>3. Harekete Geçirici Bir CTA Ekleyin</h2>

<p>Bio'nuzun son satırı bir eylem çağrısı olmalı:</p>
<ul>
  <li>"👇 Yeni koleksiyonu keşfet"</li>
  <li>"🔗 Tüm linklerim aşağıda"</li>
  <li>"📩 İş birlikleri için DM"</li>
</ul>

<h2>4. Link-in-Bio Aracı Kullanın</h2>

<p>Tek bir link ile onlarca sayfaya yönlendirme yapabilirsiniz. Tıkla gibi bir araç kullanarak YouTube, blog, mağaza ve diğer tüm platformlarınıza tek noktadan erişim sağlayın.</p>

<h2>5. İletişim Bilgilerinizi Görünür Kılın</h2>

<p>İşletme hesabıysa e-posta, telefon ve adres butonlarını aktif edin. Kişisel hesapsa bio'da iletişim yönteminizi belirtin.</p>

<h2>6. Hikaye Öne Çıkanlarını Stratejik Kullanın</h2>

<p>Öne çıkanlar (highlights), bio'nuzun hemen altında görünür ve kategorize edilmiş içerik sunmanın harika bir yoludur. SSS, Ürünler, Müşteri Yorumları gibi başlıklar oluşturun.</p>

<h2>7. Düzenli Olarak Güncelleyin</h2>

<p>Bio'nuz statik bir metin değil, yaşayan bir alan olmalı. Yeni kampanya, ürün lansmanı veya etkinlik varsa bio'nuzu güncelleyin. Tıkla'nın zamanlı link özelliği ile kampanya linklerinizi otomatik açıp kapatabilirsiniz.</p>

<h2>Sonuç</h2>

<p>Instagram bio'nuz küçük bir alan gibi görünse de, doğru optimize edildiğinde ciddi bir trafik ve dönüşüm kaynağına dönüşür. Bu 7 kuralı uygulayın ve farkı görün.</p>

<p><a href="/sign-up">Tıkla ile hemen link-in-bio sayfanızı oluşturun →</a></p>

</div>`,
  },
  {
    title: "Deep Link Nedir? Mobilde Kullanıcı Deneyimini Nasıl Değiştirir?",
    slug: "deep-link-nedir-mobil-deneyim",
    excerpt:
      "Deep link teknolojisi, kullanıcılarınızı doğrudan uygulamaya yönlendirir. Dönüşüm oranlarınızı katlayacak bu teknolojiyi keşfedin.",
    status: "published" as const,
    tags: ["deep-link", "mobil", "teknoloji"],
    metaTitle: "Deep Link Nedir? Mobil Deneyimi Nasıl Değiştirir? | Tıkla",
    metaDescription:
      "Deep link nedir, nasıl çalışır? Mobil uygulamalarda kullanıcı deneyimini iyileştirmenin ve dönüşüm oranlarını artırmanın yolu.",
    content: `<div class="prose prose-lg max-w-none">

<p>Bir Instagram hikayesinde gördüğünüz ürüne tıklıyorsunuz. Tarayıcı açılıyor, site yükleniyor, ürünü bulmanız gerekiyor... Muhtemelen yarısında vazgeçtiniz. Peki ya o tıklama sizi <strong>doğrudan uygulamadaki ürün sayfasına</strong> götürseydi?</p>

<p>İşte <strong>deep link</strong> tam olarak bunu yapar.</p>

<h2>Deep Link Nasıl Çalışır?</h2>

<p>Deep link, bir URL'nin arkasında çalışan akıllı bir yönlendirme sistemidir. Kullanıcının cihazını ve yüklü uygulamalarını algılar ve en uygun hedefe yönlendirir:</p>

<ol>
  <li><strong>Uygulama yüklüyse:</strong> Doğrudan uygulamadaki ilgili sayfayı açar</li>
  <li><strong>Uygulama yüklü değilse:</strong> App Store veya Play Store'a yönlendirir</li>
  <li><strong>Masaüstündeyse:</strong> Web versiyonunu açar</li>
</ol>

<h2>Deep Link Türleri</h2>

<h3>URL Scheme</h3>
<p>En basit deep link türü. <code>spotify://track/123</code> gibi özel bir protokol kullanır. Dezavantajı: uygulama yüklü değilse çalışmaz.</p>

<h3>Universal Links (iOS) / App Links (Android)</h3>
<p>Modern deep link standardı. Normal bir HTTPS URL'si gibi görünür ama uygulama yüklüyse otomatik olarak uygulamada açılır. En güvenilir yöntem.</p>

<h3>Deferred Deep Links</h3>
<p>Uygulama henüz yüklü olmasa bile, kullanıcı uygulamayı indirip açtığında doğru sayfaya yönlendirilir. Pazarlama kampanyaları için ideal.</p>

<h2>Rakamlarla Deep Link Etkisi</h2>

<ul>
  <li>Deep link kullanan kampanyalar <strong>2x daha yüksek</strong> dönüşüm oranı gösteriyor</li>
  <li>Uygulama içi açılma, <strong>%70 daha düşük</strong> bounce rate sağlıyor</li>
  <li>Kullanıcı memnuniyeti <strong>%60</strong> artıyor</li>
</ul>

<h2>İçerik Üreticileri İçin Deep Link Kullanım Alanları</h2>

<h3>Müzik Paylaşımı</h3>
<p>Yeni şarkınızı paylaştığınızda, dinleyicileriniz otomatik olarak Spotify, Apple Music veya YouTube Music uygulamasında açar. Tarayıcıda kaybolmak yok.</p>

<h3>E-ticaret</h3>
<p>Ürün linklerinizi paylaştığınızda müşterileriniz doğrudan uygulamadaki ürün sayfasını görür. Satın alma sürtünmesi minimum.</p>

<h3>Sosyal Medya Çapraz Tanıtım</h3>
<p>TikTok'tan Instagram'a, Instagram'dan YouTube'a — takipçilerinizi platform uygulamalarında açarak yönlendirin.</p>

<h2>Tıkla'da Deep Link Nasıl Kullanılır?</h2>

<p>Tıkla, Türkiye'de deep link desteği sunan <strong>ilk link-in-bio platformudur</strong>. Kullanımı çok basit:</p>

<ol>
  <li>Dashboard'dan yeni bir link ekleyin</li>
  <li>URL'yi yapıştırın — Tıkla platformu otomatik algılar</li>
  <li>Deep link otomatik olarak yapılandırılır</li>
  <li>Ziyaretçileriniz artık doğrudan uygulamada açılır!</li>
</ol>

<p>Spotify, YouTube, Instagram, TikTok, Apple Music ve daha onlarca platform desteklenmektedir.</p>

<p><a href="/sign-up">Deep link deneyimini ücretsiz deneyin →</a></p>

</div>`,
  },
  {
    title: "2026'da İçerik Üreticileri İçin En İyi Monetizasyon Stratejileri",
    slug: "2026-icerik-uretici-monetizasyon-stratejileri",
    excerpt:
      "Takipçi sayınızdan bağımsız olarak gelir elde edebileceğiniz kanıtlanmış 5 strateji. Mikro-influencer'lar için bile geçerli.",
    status: "published" as const,
    tags: ["monetizasyon", "içerik-üretici", "strateji"],
    metaTitle:
      "2026 İçerik Üretici Monetizasyon Stratejileri | Tıkla",
    metaDescription:
      "İçerik üreticileri için 2026'nın en etkili gelir stratejileri. Dijital ürünler, affiliate, sponsorluk ve daha fazlası.",
    content: `<div class="prose prose-lg max-w-none">

<p>İçerik üretmek tutku işi olabilir, ama sürdürülebilir olması için <strong>gelir modeli</strong> şart. 2026'da içerik üreticilerinin kullanabileceği en etkili monetizasyon stratejilerini derledik.</p>

<h2>1. Dijital Ürünler Satın</h2>

<p>E-kitaplar, şablonlar, preset paketleri, online kurslar... Dijital ürünler, <strong>sıfır stok maliyeti</strong> ile sınırsız satış potansiyeli sunar.</p>

<p>Örnekler:</p>
<ul>
  <li>Fotoğrafçı: Lightroom preset paketi (49₺)</li>
  <li>Fitness koçu: 12 haftalık antrenman programı PDF (99₺)</li>
  <li>Tasarımcı: Canva şablon koleksiyonu (29₺)</li>
  <li>Müzisyen: Sample pack veya beat paketi (149₺)</li>
</ul>

<p>Tıkla'nın dijital ürün özelliği ile ürünlerinizi doğrudan profil sayfanızdan satabilirsiniz.</p>

<h2>2. Affiliate (Satış Ortaklığı) Programları</h2>

<p>Kullandığınız ve sevdiğiniz ürünlerin affiliate linklerini paylaşarak komisyon kazanın. Güvenilirliğiniz en büyük sermayeniz.</p>

<p><strong>İpucu:</strong> Affiliate linklerinizi Tıkla sayfanızda düzenli tutun. Kategorize edin: "Kullandığım Ekipmanlar", "Sevdiğim Kitaplar", "Önerdiğim Araçlar" gibi.</p>

<h2>3. Marka İş Birlikleri ve Sponsorluklar</h2>

<p>Mikro-influencer'lar (1K-50K takipçi) bile marka iş birlikleri alabilir. Önemli olan takipçi sayısından çok <strong>etkileşim oranı</strong> ve <strong>niş uzmanlık</strong>.</p>

<p>Profesyonel bir medya kiti hazırlayın ve Tıkla sayfanıza ekleyin. Markalar sizi araştırdığında her şeyi tek sayfada görsün.</p>

<h2>4. Topluluk ve Üyelik Modeli</h2>

<p>Discord sunucusu, Telegram grubu veya özel bir üyelik platformu ile aylık gelir elde edin. Topluluk, en sadık takipçilerinizi monetize etmenin en organik yoludur.</p>

<h2>5. Canlı Etkinlikler ve Workshop'lar</h2>

<p>Online veya fiziksel workshop'lar düzenleyin. Bilgi ve deneyiminizi doğrudan paylaşarak hem gelir elde edin hem de topluluğunuzu güçlendirin.</p>

<h2>Hepsini Bir Arada Yönetin</h2>

<p>Bu stratejilerin ortak noktası: hepsini yönetebileceğiniz <strong>tek bir merkez</strong> gerektiği. Tıkla sayfanız tam olarak bu merkez olabilir:</p>

<ul>
  <li>Dijital ürünlerinizi sergileyin</li>
  <li>Affiliate linklerinizi düzenleyin</li>
  <li>Medya kitinizi paylaşın</li>
  <li>Topluluk davet linkinizi ekleyin</li>
  <li>Workshop kayıt formunuzu bağlayın</li>
  <li>Tüm bunların analitiğini tek panelden takip edin</li>
</ul>

<p><a href="/sign-up">Tıkla ile monetizasyon yolculuğunuza başlayın →</a></p>

</div>`,
  },
  {
    title: "QR Kod ile Offline'dan Online'a: Fiziksel Dünyayı Dijitale Bağlayın",
    slug: "qr-kod-offline-online-baglanti",
    excerpt:
      "Kartvizitler, menüler, afişler... QR kodları doğru kullanarak fiziksel dünyadan dijital varlığınıza köprü kurun.",
    status: "published" as const,
    tags: ["qr-kod", "offline-marketing", "ipuçları"],
    metaTitle: "QR Kod ile Offline'dan Online'a Köprü Kurun | Tıkla",
    metaDescription:
      "QR kodları nasıl etkili kullanılır? Fiziksel materyallerden dijital varlığınıza trafik yönlendirmenin yolları.",
    content: `<div class="prose prose-lg max-w-none">

<p>QR kodlar pandemiyle birlikte günlük hayatımıza tam anlamıyla yerleşti. Restoran menülerinden ödeme sistemlerine kadar her yerde karşımıza çıkıyor. Ama içerik üreticileri ve markalar için QR kodların potansiyeli bunun çok ötesinde.</p>

<h2>QR Kod Neden Hâlâ Güçlü?</h2>

<ul>
  <li>Akıllı telefonların <strong>%95'i</strong> QR kodu doğrudan kamera ile okuyabiliyor</li>
  <li>QR kod tarama oranları her yıl <strong>%25</strong> artıyor</li>
  <li>Fiziksel ve dijital dünya arasındaki en hızlı köprü</li>
</ul>

<h2>İçerik Üreticileri İçin Kullanım Alanları</h2>

<h3>Kartvizit 2.0</h3>
<p>Klasik kartvizite QR kod ekleyin. Taratıldığında Tıkla sayfanız açılsın: tüm sosyal medya hesaplarınız, portföyünüz, iletişim bilgileriniz tek yerde.</p>

<h3>Etkinlik ve Konferanslar</h3>
<p>Sunum slaytlarınıza veya stand materyallerinize QR kod koyun. Katılımcılar anında sizi takip edebilsin, kaynaklara erişebilsin.</p>

<h3>Ürün Ambalajları</h3>
<p>Fiziksel ürün satıyorsanız, ambalaja QR kod ekleyin. Müşteriler taratıp kullanım videolarınıza, garanti bilgilerine veya yorum sayfanıza ulaşsın.</p>

<h3>Mağaza ve Restoran</h3>
<p>Fiziksel mekânınıza QR kod yerleştirin. Müşteriler menünüzü, sosyal medya hesaplarınızı ve değerlendirme sayfanızı anında görsün.</p>

<h3>Poster ve Afiş</h3>
<p>Sokak reklamlarınıza veya kampanya afişlerinize QR kod ekleyin. Geçenler telefonunu tutup taratabilsin.</p>

<h2>Etkili QR Kod Kullanım İpuçları</h2>

<ol>
  <li><strong>Hedefi net belirleyin:</strong> QR kod nereye yönlendiriyor? Belirsiz bir ana sayfa yerine spesifik bir landing page olsun.</li>
  <li><strong>CTA ekleyin:</strong> QR kodun yanına "Beni tarat" veya "Menü için tarat" gibi bir yönerge koyun.</li>
  <li><strong>Boyutu doğru ayarlayın:</strong> Minimum 2x2 cm olmalı. Uzaktan taranacaksa daha büyük.</li>
  <li><strong>Test edin:</strong> Basılmadan önce farklı cihazlarla test edin.</li>
  <li><strong>Analitik takip edin:</strong> Kaç kişi tarattı? Nereden tarattı? Bu verileri takip edin.</li>
</ol>

<h2>Tıkla ile QR Kod Oluşturun</h2>

<p>Tıkla'nın dahili QR kod oluşturucusu ile:</p>
<ul>
  <li>Profil sayfanız için anında QR kod üretin</li>
  <li>Özel linkleriniz için ayrı QR kodlar oluşturun</li>
  <li>QR kodları indirip basılı materyallerinizde kullanın</li>
  <li>Tarama istatistiklerini dashboard'dan takip edin</li>
</ul>

<p><a href="/sign-up">Hemen QR kodunuzu oluşturun →</a></p>

</div>`,
  },
];

async function seed() {
  for (const post of posts) {
    await db.insert(blogPosts).values({
      ...post,
      publishedAt: new Date(),
    });
    console.log(`✓ Created: ${post.title}`);
  }
  console.log(`\nDone — ${posts.length} posts created.`);
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed error:", err);
  process.exit(1);
});
