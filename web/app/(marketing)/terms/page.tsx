"use client";

import { motion } from "framer-motion";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (i: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, delay: i * 0.1, ease: "easeOut" as const },
  }),
};

const stagger = {
  visible: { transition: { staggerChildren: 0.1 } },
};

export default function TermsPage() {
  return (
    <section className="relative py-32 sm:py-40">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial="hidden"
          animate="visible"
          variants={stagger}
        >
          <motion.h1
            variants={fadeUp}
            className="text-4xl font-bold tracking-tight text-zinc-900 sm:text-5xl"
          >
            Kullanım Koşulları
          </motion.h1>
          <motion.p
            variants={fadeUp}
            custom={1}
            className="mt-4 text-sm text-zinc-500"
          >
            Son güncelleme: 10 Mart 2026
          </motion.p>

          <motion.div
            variants={fadeUp}
            custom={2}
            className="prose prose-zinc mt-12 max-w-none prose-headings:font-semibold prose-headings:tracking-tight prose-p:leading-relaxed prose-p:text-zinc-600 prose-li:text-zinc-600"
          >
            <h2>1. Hizmet Şartları</h2>
            <p>
              Tıkla hizmetlerini kullanarak bu Kullanım Koşullarını kabul etmiş olursunuz.
              Bu koşulları kabul etmiyorsanız lütfen hizmetlerimizi kullanmayınız. Tıkla,
              bu koşulları önceden bildirimde bulunarak güncelleme hakkını saklı tutar.
            </p>

            <h2>2. Hesap Oluşturma ve Sorumluluklar</h2>
            <ul>
              <li>Hizmetlerimizi kullanmak için bir hesap oluşturmanız gerekmektedir</li>
              <li>Hesap bilgilerinizin doğruluğundan siz sorumlusunuz</li>
              <li>Hesap güvenliğiniz sizin sorumluluğunuzdadır; şifrenizi gizli tutmalısınız</li>
              <li>Hesabınız üzerinden gerçekleştirilen tüm etkinliklerden siz sorumlusunuz</li>
              <li>13 yaşından küçükseniz hizmetlerimizi kullanamazsınız</li>
            </ul>

            <h2>3. Kabul Edilebilir Kullanım</h2>
            <p>Tıkla hizmetlerini kullanırken aşağıdaki kurallara uymanız gerekmektedir:</p>
            <ul>
              <li>Yasalara aykırı içerik paylaşmamak</li>
              <li>Spam, phishing veya zararlı yazılım dağıtmamak</li>
              <li>Başkalarının fikri mülkiyet haklarını ihlal etmemek</li>
              <li>Nefret söylemi, şiddet veya taciz içeren içerik paylaşmamak</li>
              <li>Hizmeti kötüye kullanmamak veya aşırı yüklememeye çalışmak</li>
              <li>Sahte veya yanıltıcı bilgi paylaşmamak</li>
              <li>Diğer kullanıcıların hizmet deneyimini olumsuz etkileyecek davranışlarda bulunmamak</li>
            </ul>

            <h2>4. İçerik ve Fikri Mülkiyet</h2>
            <h3>4.1 Sizin İçerikleriniz</h3>
            <p>
              Tıkla üzerinde oluşturduğunuz içerikler (linkler, profil bilgileri, görseller)
              size aittir. Ancak hizmetlerimizi sunabilmemiz için bize bu içerikleri
              gösterme, dağıtma ve işleme konusunda sınırlı bir lisans vermiş olursunuz.
            </p>

            <h3>4.2 Tıkla İçerikleri</h3>
            <p>
              Tıkla markası, logosu, tasarımı ve yazılımı Tıkla&apos;ya aittir. Bu materyalleri
              izinsiz kopyalayamaz, değiştiremez veya dağıtamazsınız.
            </p>

            <h2>5. Ödeme ve Abonelikler</h2>
            <ul>
              <li>Ücretli planlar aylık veya yıllık olarak faturalandırılır</li>
              <li>Fiyatlar Türk Lirası (TRY) cinsinden belirtilir</li>
              <li>Aboneliğinizi istediğiniz zaman iptal edebilirsiniz</li>
              <li>İptal durumunda mevcut dönem sonuna kadar hizmetten yararlanmaya devam edersiniz</li>
              <li>İade politikamız, abonelik başlangıcından itibaren 14 gün içinde geçerlidir</li>
              <li>Tıkla, fiyat değişikliklerini 30 gün önceden bildirme hakkını saklı tutar</li>
            </ul>

            <h2>6. Hizmet Değişiklikleri ve Sonlandırma</h2>
            <p>
              Tıkla, hizmetlerini değiştirme, askıya alma veya sonlandırma hakkını saklı
              tutar. Kullanım koşullarını ihlal eden hesaplar uyarı verilmeksizin
              askıya alınabilir veya kapatılabilir.
            </p>

            <h2>7. Sorumluluk Sınırlaması</h2>
            <p>
              Tıkla hizmetleri &quot;olduğu gibi&quot; sunulmaktadır. Hizmetlerin kesintisiz veya
              hatasız çalışacağını garanti etmiyoruz. Yasaların izin verdiği azami ölçüde,
              Tıkla dolaylı, arızi, özel veya cezai zararlardan sorumlu tutulamaz.
            </p>

            <h2>8. Tazminat</h2>
            <p>
              Bu koşulların ihlali veya hizmetlerimizin kötüye kullanılması nedeniyle
              ortaya çıkan üçüncü taraf taleplerinden Tıkla&apos;i tazmin etmeyi kabul
              edersiniz.
            </p>

            <h2>9. Uygulanacak Hukuk</h2>
            <p>
              Bu Kullanım Koşulları Türkiye Cumhuriyeti yasalarına tabidir. Herhangi bir
              uyuşmazlık durumunda İstanbul Mahkemeleri ve İcra Daireleri yetkilidir.
            </p>

            <h2>10. İletişim</h2>
            <p>
              Bu Kullanım Koşulları hakkında sorularınız için{" "}
              <a href="mailto:destek@tikla.to" className="text-brand-600 hover:text-brand-700">
                destek@tikla.to
              </a>{" "}
              adresinden bize ulaşabilirsiniz.
            </p>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
