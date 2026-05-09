-- =============================================
-- 1) Önce blog_posts tablosunu oluştur (migration)
-- =============================================
-- Eğer tablo yoksa aşağıdaki CREATE komutlarını çalıştır:

CREATE TYPE "public"."blog_status" AS ENUM('draft', 'published');

CREATE TABLE "blog_posts" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "slug" text NOT NULL,
  "title" text NOT NULL,
  "excerpt" text,
  "content" text NOT NULL,
  "cover_image" text,
  "status" "blog_status" DEFAULT 'draft' NOT NULL,
  "tags" jsonb DEFAULT '[]'::jsonb,
  "meta_title" text,
  "meta_description" text,
  "published_at" timestamp,
  "created_at" timestamp DEFAULT now() NOT NULL,
  "updated_at" timestamp DEFAULT now() NOT NULL,
  CONSTRAINT "blog_posts_slug_unique" UNIQUE("slug")
);

CREATE INDEX "idx_blog_posts_slug" ON "blog_posts" USING btree ("slug");
CREATE INDEX "idx_blog_posts_status" ON "blog_posts" USING btree ("status");

-- =============================================
-- 2) Blog yazılarını ekle
-- =============================================

INSERT INTO blog_posts (slug, title, excerpt, content, status, tags, meta_title, meta_description, published_at) VALUES

-- Yazı 1
('bio-link-nedir-neden-onemli',
 'Bio Link Nedir? Neden Her İçerik Üreticisinin Bir Bio Link Sayfasına İhtiyacı Var?',
 'Bio link, tüm dijital varlıklarınızı tek bir bağlantıda toplayan güçlü bir araçtır. Instagram, TikTok ve YouTube gibi platformlarda tek link kuralını aşmanın en etkili yolu.',
 '<p>Sosyal medya platformlarının çoğu biyografi bölümünde yalnızca <strong>tek bir bağlantıya</strong> izin verir. Peki birden fazla projeniz, ürününüz veya platformunuz varsa ne yaparsınız? İşte burada <strong>bio link</strong> devreye girer.</p>

<h2>Bio Link Nedir?</h2>
<p>Bio link, tüm önemli bağlantılarınızı tek bir sayfa altında toplayan kişisel bir mikro web sitesidir. Instagram, TikTok, YouTube veya X (Twitter) profilinize bu tek bağlantıyı koyarak takipçilerinizi istediğiniz herhangi bir yere yönlendirebilirsiniz.</p>

<h2>Neden Gerekli?</h2>
<ul>
<li><strong>Tek link kuralını aşın:</strong> Instagram ve TikTok biyografinizde tek bir URL alanı var. Bio link ile bu tek URL''den düzinelerce bağlantıya erişim sağlarsınız.</li>
<li><strong>Profesyonel görünüm:</strong> Tüm dijital varlıklarınız düzenli ve şık bir sayfada yer alır.</li>
<li><strong>Trafik yönlendirme:</strong> Web siteniz, e-ticaret mağazanız, podcast''iniz, blog yazılarınız — hepsini tek sayfadan paylaşın.</li>
<li><strong>Analitik takibi:</strong> Hangi bağlantıya kaç kişi tıklıyor? Nereden geliyorlar? Bu verileri takip edebilirsiniz.</li>
</ul>

<h2>Kimler Kullanmalı?</h2>
<p>Bio link yalnızca influencer''lara özel değildir. <strong>Freelancer''lar, müzisyenler, küçük işletmeler, e-ticaret satıcıları, podcast''çiler</strong> ve kişisel markasını oluşturmak isteyen herkes bio link kullanabilir.</p>

<h2>Tıkla ile Farkı Yaşayın</h2>
<p>Tıkla, Türkiye''nin bio link platformudur. Özelleştirilebilir temalar, güçlü analitikler, deep link desteği ve daha fazlasıyla bağlantılarınızı bir üst seviyeye taşıyın. Ücretsiz başlayın ve farkı görün.</p>',
 'published',
 '["bio-link", "sosyal-medya", "içerik-üretici"]',
 'Bio Link Nedir? İçerik Üreticileri İçin Neden Önemli? | Tıkla Blog',
 'Bio link nedir, ne işe yarar? Instagram, TikTok ve YouTube için bio link sayfası oluşturmanın önemi ve avantajları.',
 NOW() - INTERVAL '6 days'),

-- Yazı 2
('instagram-bio-link-nasil-eklenir',
 'Instagram Biyografisine Link Nasıl Eklenir? Adım Adım Rehber (2026)',
 'Instagram profilinize bio link eklemenin en kolay yolu. Adım adım görsel rehber ile dakikalar içinde profesyonel bir bio link sayfası oluşturun.',
 '<p>Instagram, biyografi bölümünde yalnızca tek bir tıklanabilir bağlantıya izin verir. Bu bağlantıyı en verimli şekilde kullanmanın yolu bir <strong>bio link sayfası</strong> oluşturmaktır.</p>

<h2>Adım 1: Tıkla''da Hesap Oluşturun</h2>
<p><a href="https://tikla.to">tikla.to</a> adresine gidin ve ücretsiz bir hesap oluşturun. Kullanıcı adınızı seçin — bu sizin bio link URL''niz olacak: <strong>tikla.to/kullaniciadi</strong></p>

<h2>Adım 2: Bağlantılarınızı Ekleyin</h2>
<p>Dashboard''a giriş yapın ve "Link Ekle" butonuna tıklayın. YouTube kanalınızı, web sitenizi, online mağazanızı veya herhangi bir bağlantıyı ekleyebilirsiniz. Bağlantıları sürükle-bırak ile sıralayın.</p>

<h2>Adım 3: Sayfanızı Özelleştirin</h2>
<p>Hazır temalardan birini seçin veya kendi renk paletinizi oluşturun. Profil fotoğrafınızı ekleyin, bio yazınızı girin ve sosyal medya ikonlarınızı bağlayın.</p>

<h2>Adım 4: Instagram''a Bağlantıyı Ekleyin</h2>
<ol>
<li>Instagram uygulamasını açın</li>
<li>Profilinize gidin ve "Profili Düzenle" seçeneğine tıklayın</li>
<li>"Web Sitesi" alanına <strong>tikla.to/kullaniciadi</strong> yazın</li>
<li>Kaydedin!</li>
</ol>

<h2>Bonus: Deep Link Desteği</h2>
<p>Tıkla''nın deep link özelliği sayesinde, takipçileriniz bağlantıya tıkladığında doğrudan ilgili uygulamaya yönlendirilir. Örneğin bir Spotify bağlantısı, Spotify uygulamasını doğrudan açar — tarayıcıda değil.</p>

<h2>Sonuç</h2>
<p>Instagram biyografinize bio link eklemek 5 dakikadan kısa sürer ve dijital varlığınızı profesyonel bir seviyeye taşır. Bugün başlayın!</p>',
 'published',
 '["instagram", "bio-link", "rehber"]',
 'Instagram Bio Link Nasıl Eklenir? 2026 Rehberi | Tıkla',
 'Instagram biyografisine link ekleme rehberi. Adım adım bio link sayfası oluşturma ve Instagram profiline ekleme.',
 NOW() - INTERVAL '5 days'),

-- Yazı 3
('linktree-alternatifleri-2026',
 'En İyi Linktree Alternatifleri (2026): Ücretsiz ve Türkçe Seçenekler',
 'Linktree dışında kullanabileceğiniz en iyi bio link araçları. Türkçe arayüz, deep link desteği ve gelişmiş özelliklerle öne çıkan alternatifler.',
 '<p>Linktree, bio link alanının öncüsü olsa da artık çok daha gelişmiş alternatifler mevcut. Özellikle <strong>Türkçe arayüz</strong>, <strong>daha iyi özelleştirme</strong> ve <strong>uygun fiyat</strong> arayanlar için harika seçenekler var.</p>

<h2>Linktree''nin Eksikleri</h2>
<ul>
<li>Ücretsiz planda sınırlı özelleştirme</li>
<li>Türkçe dil desteği yok</li>
<li>Deep link desteği yok (uygulamalara doğrudan yönlendirme)</li>
<li>Pro plan nispeten pahalı (aylık $9)</li>
</ul>

<h2>1. Tıkla — Türkiye''nin Bio Link Platformu</h2>
<p><strong>Tıkla</strong>, Türk içerik üreticileri ve işletmeler için geliştirilmiş bir bio link platformudur. Öne çıkan özellikleri:</p>
<ul>
<li><strong>Tamamen Türkçe</strong> arayüz ve destek</li>
<li><strong>Deep link desteği:</strong> Spotify, YouTube, Instagram gibi uygulamaları doğrudan açar</li>
<li><strong>Gelişmiş temalar:</strong> Gradient, blur wallpaper, hero layout gibi premium tasarımlar</li>
<li><strong>Gerçek zamanlı analitik:</strong> Tıklama, ülke, cihaz ve referrer verileri</li>
<li><strong>Ücretsiz plan:</strong> Sınırsız link, temel özelleştirme dahil</li>
</ul>

<h2>2. Beacons</h2>
<p>Beacons, ücretsiz planıyla güçlü bir alternatif sunar. E-posta toplama, mağaza entegrasyonu gibi özellikleri vardır. Ancak Türkçe desteği yoktur.</p>

<h2>3. Campsite</h2>
<p>Minimalist tasarımı ve kolay kullanımıyla öne çıkar. Analitik özellikleri güçlüdür ancak premium planlar pahalıdır.</p>

<h2>4. Koji</h2>
<p>Mini uygulama desteğiyle farklılaşır. Oyunlar, formlar ve etkileşimli içerikler ekleyebilirsiniz.</p>

<h2>Hangi Aracı Seçmeli?</h2>
<p>Eğer Türkiye''deyseniz ve <strong>Türkçe arayüz, deep link desteği ve uygun fiyat</strong> istiyorsanız, Tıkla en mantıklı tercih. Profesyonel görünüm için premium planlara bile gerek kalmadan harika bir sayfa oluşturabilirsiniz.</p>',
 'published',
 '["linktree", "alternatif", "karşılaştırma"]',
 'Linktree Alternatifleri 2026: En İyi Ücretsiz Bio Link Araçları | Tıkla',
 'Linktree yerine kullanabileceğiniz en iyi bio link alternatifleri. Türkçe, ücretsiz ve gelişmiş özellikli seçenekler.',
 NOW() - INTERVAL '4 days'),

-- Yazı 4
('sosyal-medya-trafik-artirma',
 'Sosyal Medyadan Web Sitenize Trafik Çekmenin 7 Kanıtlanmış Yolu',
 'Instagram, TikTok ve YouTube üzerinden web sitenize organik trafik çekmenin etkili stratejileri. Pratik ipuçları ve uygulanabilir taktikler.',
 '<p>Sosyal medya, web sitenize trafik yönlendirmek için en güçlü kanallardan biri. Ancak doğru strateji olmadan binlerce takipçi bile web sitenize tek bir ziyaretçi kazandırmayabilir. İşte <strong>kanıtlanmış 7 yöntem</strong>:</p>

<h2>1. Bio Link''inizi Optimize Edin</h2>
<p>Profilinizdeki tek bağlantıyı bir bio link sayfasıyla güçlendirin. Tıkla gibi bir araç kullanarak en güncel ve önemli bağlantılarınızı düzenli şekilde sunun. Her bağlantıya açıklayıcı bir başlık ve dikkat çekici bir ikon ekleyin.</p>

<h2>2. CTA (Call-to-Action) Kullanın</h2>
<p>Her gönderide takipçilerinizi bir aksiyona yönlendirin: "Detaylar bio''daki linkte", "Bağlantıya tıklayın" gibi net yönlendirmeler yapın. Belirsiz mesajlar yerine <strong>spesifik ve aksiyon odaklı</strong> cümleler tercih edin.</p>

<h2>3. Story''lerde Link Sticker Kullanın</h2>
<p>Instagram Story''lerde link sticker özelliğini kullanın. Her story''ye bir bağlantı ekleyerek takipçilerinizi doğrudan web sitenize yönlendirin. Tıkla''nın deep link desteğiyle bağlantılar doğru uygulamada açılır.</p>

<h2>4. İçerik Serisi Oluşturun</h2>
<p>"Devamı blogda" stratejisi uygulayın. Sosyal medyada kısa ve merak uyandırıcı içerik paylaşın, detaylı versiyonu web sitenize yönlendirin. Bu yöntem özellikle <strong>eğitim içerikleri</strong> ve <strong>listeler</strong> için çok etkilidir.</p>

<h2>5. Video İçeriklerde Bağlantı Verin</h2>
<p>YouTube video açıklamalarına, TikTok biyografinize ve Reels açıklamalarına bağlantılar ekleyin. Video sonunda sözlü olarak da "linki bio''da bulabilirsiniz" demeyi unutmayın.</p>

<h2>6. Sosyal Kanıt Paylaşın</h2>
<p>Müşteri yorumları, başarı hikayeleri ve kullanıcı deneyimlerini sosyal medyada paylaşarak güven oluşturun. Bu paylaşımlardan web sitenize yönlendirme yapın.</p>

<h2>7. Analitikleri Takip Edin</h2>
<p>Hangi platform ve hangi içerik türünden en çok trafik geldiğini analiz edin. Tıkla''nın analitik paneli ile her bağlantının tıklama sayısını, ülke dağılımını ve cihaz verilerini takip ederek stratejinizi optimize edin.</p>

<h2>Sonuç</h2>
<p>Sosyal medyadan trafik çekmek sabır ve strateji gerektirir. Bu 7 yöntemi düzenli olarak uygulayarak organik trafiğinizi katlayabilirsiniz.</p>',
 'published',
 '["sosyal-medya", "trafik", "pazarlama"]',
 'Sosyal Medyadan Web Sitesine Trafik Çekmenin 7 Yolu | Tıkla Blog',
 'Sosyal medyadan web sitenize trafik yönlendirmenin kanıtlanmış yolları. Instagram, TikTok ve YouTube trafik stratejileri.',
 NOW() - INTERVAL '3 days'),

-- Yazı 5
('kisisel-marka-olusturma-rehberi',
 'Kişisel Marka Oluşturma: Dijital Dünyada Öne Çıkmanın 5 Adımı',
 'Kişisel markanızı dijital ortamda nasıl oluşturursunuz? Sosyal medya profilleri, bio link ve içerik stratejisi ile güçlü bir kişisel marka yaratın.',
 '<p>Dijital çağda kişisel marka, kariyerinizin en değerli varlığı haline geldi. İster freelancer olun, ister içerik üreticisi veya girişimci — <strong>güçlü bir kişisel marka</strong> sizi rekabetten ayırır.</p>

<h2>1. Tutarlı Bir Dijital Kimlik Oluşturun</h2>
<p>Tüm platformlarda aynı kullanıcı adı, profil fotoğrafı ve renk paleti kullanın. Bu tutarlılık, markanızın tanınırlığını artırır. Bio link sayfanız bu dijital kimliğin merkezi olmalıdır.</p>

<h2>2. Değer Odaklı İçerik Üretin</h2>
<p>Takipçilerinize sürekli değer sunun. Eğitici içerikler, sektör analizleri, kişisel deneyimler ve pratik ipuçları paylaşın. "Bu kişiyi takip etmem bana ne kazandırıyor?" sorusunun cevabını her içeriğinizde verin.</p>

<h2>3. Bio Link Sayfanızı Hub Olarak Kullanın</h2>
<p>Tıkla ile oluşturacağınız bio link sayfası, dijital varlığınızın <strong>merkez üssü</strong> olur. Tüm platformlarınız, projeleriniz ve iletişim bilgileriniz tek bir profesyonel sayfada yer alır. Özelleştirilebilir temalar ile markanızın renklerini yansıtın.</p>

<h2>4. Niche''inizi Belirleyin ve Sahiplenin</h2>
<p>Her şey hakkında konuşmaya çalışmak yerine belirli bir alanda uzmanlaşın. Fitness, teknoloji, yemek, finans — her ne ise, o alanda <strong>başvurulan isim</strong> olmayı hedefleyin.</p>

<h2>5. Ağınızı Genişletin ve İşbirliği Yapın</h2>
<p>Benzer niche''lerdeki içerik üreticileriyle işbirliği yapın. Ortak canlı yayınlar, konuk yazarlık ve karşılıklı paylaşımlar ile her iki tarafın da kitlesine ulaşın.</p>

<h2>Kişisel Markanızın Kontrol Listesi</h2>
<ul>
<li>Tüm platformlarda tutarlı kullanıcı adı ve profil görseli</li>
<li>Profesyonel bir bio link sayfası (tikla.to/kullaniciadi)</li>
<li>Haftalık düzenli içerik paylaşım takvimi</li>
<li>Net bir niş ve değer önerisi</li>
<li>Analitik takibi ile sürekli optimizasyon</li>
</ul>

<p>Kişisel markanızı bugün inşa etmeye başlayın. İlk adım olarak <a href="https://tikla.to">Tıkla</a>''da ücretsiz hesabınızı oluşturun ve dijital kimliğinizin temelini atın.</p>',
 'published',
 '["kişisel-marka", "dijital-pazarlama", "strateji"]',
 'Kişisel Marka Oluşturma Rehberi: 5 Adımda Dijital Marka | Tıkla',
 'Kişisel marka nasıl oluşturulur? Dijital dünyada öne çıkmak için 5 adımlık rehber. Bio link, içerik stratejisi ve sosyal medya ipuçları.',
 NOW() - INTERVAL '2 days'),

-- Yazı 6
('tiktok-bio-link-stratejileri',
 'TikTok Bio Link Stratejileri: Takipçileri Müşteriye Dönüştürmenin Yolları',
 'TikTok biyografinizden maksimum verim almak için bio link stratejileri. Takipçileri müşteriye veya sadık kitleye dönüştürmenin pratik yolları.',
 '<p>TikTok, organik erişim konusunda en güçlü sosyal medya platformlarından biri. Ancak bu erişimi <strong>somut sonuçlara</strong> dönüştürmek doğru bir bio link stratejisi gerektirir.</p>

<h2>TikTok''ta Bio Link Neden Kritik?</h2>
<p>TikTok videolarında tıklanabilir link paylaşamazsınız. Takipçilerinizi yönlendirebileceğiniz tek yer biyografinizdeki bağlantıdır. Bu bağlantıyı bir bio link sayfasıyla güçlendirmek, her videodan <strong>ölçülebilir sonuçlar</strong> almanızı sağlar.</p>

<h2>Strateji 1: Kampanya Bazlı Link Düzeni</h2>
<p>Yeni bir video serisi veya kampanya başlattığınızda, bio link sayfanızdaki bağlantıları güncelleyin. En güncel ve ilgili bağlantıyı en üste sabitleyin. Tıkla''nın pin özelliği bu iş için biçilmiş kaftan.</p>

<h2>Strateji 2: Video Açıklamalarında Yönlendirme</h2>
<p>Her videonun açıklamasına "Link bio''da" ifadesini ekleyin. Videoda da sözlü olarak bağlantıya yönlendirin. <strong>Net bir CTA</strong> (Call-to-Action) kullanın: "Ücretsiz rehber için bio''daki linke tıklayın."</p>

<h2>Strateji 3: Zamana Duyarlı İçerik</h2>
<p>Sınırlı süreli teklifler, erken erişim ve özel indirimler için bio link sayfanızı kullanın. "Sadece 48 saat" gibi aciliyet hissi yaratarak tıklama oranını artırın.</p>

<h2>Strateji 4: Deep Link ile Uygulama Yönlendirme</h2>
<p>Tıkla''nın deep link özelliği, TikTok takipçilerinizi doğrudan ilgili uygulamaya yönlendirir. Spotify''da müziğinizi dinletmek, YouTube''da videonuzu izletmek veya bir e-ticaret uygulamasına yönlendirmek için ideal.</p>

<h2>Strateji 5: Analitik ile Optimizasyon</h2>
<p>Hangi videolar en çok bio link tıklaması getiriyor? Tıkla''nın analitik panelinden trafik kaynağını, cihaz dağılımını ve en popüler bağlantılarınızı takip edin. Veriye dayalı kararlar alın.</p>

<h2>Pro İpuçları</h2>
<ul>
<li>Bio link sayfanızın mobilde mükemmel görünmesini sağlayın (TikTok trafiğinin %95+''i mobilden gelir)</li>
<li>Sayfa yükleme hızına dikkat edin — yavaş sayfalar tıklamayı öldürür</li>
<li>Bağlantı başlıklarını kısa ve dikkat çekici tutun</li>
<li>Sosyal kanıt ekleyin: takipçi sayıları, müşteri yorumları</li>
</ul>

<p>TikTok biyografinizi bir gelir kapısına dönüştürmek elinizde. <a href="https://tikla.to">Tıkla</a> ile profesyonel bio link sayfanızı oluşturun ve takipçilerinizi aksiyona dönüştürün.</p>',
 'published',
 '["tiktok", "bio-link", "dönüşüm", "strateji"]',
 'TikTok Bio Link Stratejileri: Takipçiyi Müşteriye Dönüştürme | Tıkla',
 'TikTok biyografisinde bio link nasıl kullanılır? Takipçileri müşteriye dönüştürmek için 5 etkili strateji.',
 NOW() - INTERVAL '1 day');
