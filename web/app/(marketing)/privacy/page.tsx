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

export default function PrivacyPage() {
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
            Gizlilik Politikası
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
            <h2>1. Genel Bakış</h2>
            <p>
              Tıkla (&quot;biz&quot;, &quot;bize&quot; veya &quot;bizim&quot;) olarak kullanıcılarımızın
              gizliliğini ciddiye alıyoruz. Bu Gizlilik Politikası, tikla.to web sitesini
              ve Tıkla hizmetlerini kullandığınızda kişisel verilerinizi nasıl topladığımızı,
              kullandığımızı, sakladığımızı ve koruduğumuzu açıklar.
            </p>

            <h2>2. Topladığımız Bilgiler</h2>
            <h3>2.1 Doğrudan Sağladığınız Bilgiler</h3>
            <ul>
              <li>Hesap oluşturma sırasında ad, e-posta adresi ve kullanıcı adı</li>
              <li>Profil bilgileri (biyografi, profil fotoğrafı, sosyal medya bağlantıları)</li>
              <li>Oluşturduğunuz linkler ve içerik bilgileri</li>
              <li>Ödeme işlemleri için gerekli fatura bilgileri</li>
              <li>Destek taleplerinizde paylaştığınız bilgiler</li>
            </ul>

            <h3>2.2 Otomatik Olarak Toplanan Bilgiler</h3>
            <ul>
              <li>IP adresi, tarayıcı türü ve cihaz bilgileri</li>
              <li>Sayfa görüntüleme, tıklama ve etkileşim verileri (analitik)</li>
              <li>Çerezler ve benzeri izleme teknolojileri aracılığıyla toplanan veriler</li>
              <li>Coğrafi konum bilgisi (ülke/şehir düzeyinde)</li>
            </ul>

            <h2>3. Bilgileri Nasıl Kullanıyoruz</h2>
            <p>Topladığımız bilgileri şu amaçlarla kullanıyoruz:</p>
            <ul>
              <li>Hesabınızı oluşturmak ve yönetmek</li>
              <li>Hizmetlerimizi sunmak, sürdürmek ve iyileştirmek</li>
              <li>Link analitikleri ve istatistikler sağlamak</li>
              <li>Müşteri desteği sunmak</li>
              <li>Güvenlik tehditlerini tespit etmek ve önlemek</li>
              <li>Yasal yükümlülüklerimizi yerine getirmek</li>
              <li>Hizmet güncellemeleri ve bildirimler göndermek</li>
            </ul>

            <h2>4. Bilgi Paylaşımı</h2>
            <p>
              Kişisel verilerinizi üçüncü taraflarla satmayız. Ancak aşağıdaki durumlarda
              bilgi paylaşımı yapabiliriz:
            </p>
            <ul>
              <li>
                <strong>Hizmet sağlayıcılar:</strong> Hizmetlerimizi sunmamıza yardımcı olan
                güvenilir üçüncü taraf hizmet sağlayıcılarla (ödeme işlemcileri, hosting
                sağlayıcıları, analitik araçları)
              </li>
              <li>
                <strong>Yasal gereklilikler:</strong> Yasal bir zorunluluk veya geçerli bir
                hukuki talep olması durumunda
              </li>
              <li>
                <strong>İş transferleri:</strong> Birleşme, devralma veya varlık satışı
                durumunda
              </li>
              <li>
                <strong>Onayınızla:</strong> Açık izniniz olması halinde
              </li>
            </ul>

            <h2>5. Veri Güvenliği</h2>
            <p>
              Verilerinizi korumak için endüstri standardı güvenlik önlemleri uyguluyoruz.
              Bunlar arasında SSL/TLS şifreleme, güvenli sunucu altyapısı, düzenli güvenlik
              denetimleri ve erişim kontrolleri bulunmaktadır. Ancak internet üzerinden hiçbir
              veri iletimi veya depolama yöntemi %100 güvenli değildir.
            </p>

            <h2>6. Veri Saklama</h2>
            <p>
              Kişisel verilerinizi, hesabınız aktif olduğu sürece veya hizmet sunmak için
              gerekli olduğu süre boyunca saklarız. Hesabınızı sildiğinizde, kişisel
              verileriniz yasal yükümlülüklerimiz çerçevesinde makul bir süre içinde
              silinecektir.
            </p>

            <h2>7. Haklarınız</h2>
            <p>KVKK ve GDPR kapsamında aşağıdaki haklara sahipsiniz:</p>
            <ul>
              <li>Verilerinize erişim talep etme</li>
              <li>Verilerinizin düzeltilmesini isteme</li>
              <li>Verilerinizin silinmesini talep etme</li>
              <li>Veri işlemeye itiraz etme</li>
              <li>Veri taşınabilirliği talep etme</li>
              <li>Onayınızı geri çekme</li>
            </ul>
            <p>
              Bu haklarınızı kullanmak için{" "}
              <a href="mailto:destek@tikla.to" className="text-brand-600 hover:text-brand-700">
                destek@tikla.to
              </a>{" "}
              adresinden bize ulaşabilirsiniz.
            </p>

            <h2>8. Çocukların Gizliliği</h2>
            <p>
              Hizmetlerimiz 13 yaşın altındaki çocuklara yönelik değildir. Bilerek 13 yaşın
              altındaki çocuklardan kişisel bilgi toplamayız. Böyle bir durum tespit edilirse
              ilgili verileri derhal sileriz.
            </p>

            <h2>9. Politika Değişiklikleri</h2>
            <p>
              Bu Gizlilik Politikasını zaman zaman güncelleyebiliriz. Önemli değişiklikler
              olması halinde sizi e-posta veya hizmet içi bildirimle bilgilendireceğiz.
              Güncellenmiş politikayı kullanmaya devam etmeniz, değişiklikleri kabul ettiğiniz
              anlamına gelir.
            </p>

            <h2>10. İletişim</h2>
            <p>
              Bu Gizlilik Politikası hakkında sorularınız varsa, lütfen bizimle iletişime
              geçin:
            </p>
            <ul>
              <li>
                E-posta:{" "}
                <a href="mailto:destek@tikla.to" className="text-brand-600 hover:text-brand-700">
                  destek@tikla.to
                </a>
              </li>
              <li>Adres: İstanbul, Türkiye</li>
            </ul>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
