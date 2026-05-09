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

export default function DeliveryReturnsPage() {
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
            Teslimat ve İade Şartları
          </motion.h1>
          <motion.p
            variants={fadeUp}
            custom={1}
            className="mt-4 text-sm text-zinc-500"
          >
            Son güncelleme: 21 Mart 2026
          </motion.p>

          <motion.div
            variants={fadeUp}
            custom={2}
            className="prose prose-zinc mt-12 max-w-none prose-headings:font-semibold prose-headings:tracking-tight prose-p:leading-relaxed prose-p:text-zinc-600 prose-li:text-zinc-600"
          >
            <h2>1. Hizmetin Niteliği</h2>
            <p>
              Tıkla (tikla.to), dijital bir SaaS (Software as a Service) hizmetidir. Sunduğumuz
              hizmetler tamamen dijital ortamda sağlanmakta olup fiziksel bir ürün teslimatı
              bulunmamaktadır. Hizmetlerimiz, ödemenizin onaylanmasının ardından anında
              dijital olarak kullanımınıza sunulur.
            </p>

            <h2>2. Teslimat Koşulları</h2>
            <p>
              Tıkla hizmetleri dijital olarak sunulmaktadır. Hizmet teslimatı aşağıdaki
              şekilde gerçekleşir:
            </p>
            <ul>
              <li>
                <strong>Ücretsiz Plan:</strong> Kayıt işleminin tamamlanmasının ardından
                hizmet anında aktif hale gelir.
              </li>
              <li>
                <strong>Ücretli Planlar (Pro, Business):</strong> Ödemenin başarıyla
                gerçekleştirilmesinin ardından abonelik özellikleri anında hesabınıza
                tanımlanır.
              </li>
              <li>
                <strong>Teslimat Süresi:</strong> Dijital hizmet olması sebebiyle teslimat
                süresi bulunmamaktadır. Ödeme onayının ardından hizmet anında kullanılabilir
                hale gelir.
              </li>
            </ul>

            <h2>3. İade Koşulları</h2>
            <p>
              Tıkla olarak müşteri memnuniyetini ön planda tutuyoruz. İade koşullarımız
              aşağıdaki gibidir:
            </p>
            <ul>
              <li>
                <strong>14 Günlük İade Hakkı:</strong> Ücretli plana geçiş yaptığınız
                tarihten itibaren 14 gün içinde herhangi bir gerekçe belirtmeksizin iade
                talebinde bulunabilirsiniz.
              </li>
              <li>
                <strong>İade Talebi:</strong> İade taleplerinizi{" "}
                <a href="mailto:destek@tikla.to" className="text-brand-600 hover:text-brand-700">
                  destek@tikla.to
                </a>{" "}
                adresine e-posta göndererek veya{" "}
                <a href="/contact" className="text-brand-600 hover:text-brand-700">
                  iletişim sayfamız
                </a>{" "}
                üzerinden iletebilirsiniz.
              </li>
              <li>
                <strong>İade Süreci:</strong> İade talebiniz onaylandıktan sonra ödemeniz,
                ödeme yaptığınız yönteme 14 iş günü içinde iade edilir.
              </li>
              <li>
                <strong>Kısmi İade:</strong> 14 günlük süreyi aşan ancak abonelik dönemi
                içinde yapılan iade taleplerinde, kullanılmayan süreye karşılık gelen tutar
                oranında kısmi iade yapılabilir.
              </li>
            </ul>

            <h2>4. İade Yapılamayacak Durumlar</h2>
            <ul>
              <li>Abonelik süresinin tamamen kullanılmış olması halinde iade yapılmaz.</li>
              <li>
                Kullanım koşullarının ihlali nedeniyle hesabın askıya alınması veya
                kapatılması durumunda iade yapılmaz.
              </li>
              <li>
                Ücretsiz deneme süresi sona erdikten sonra otomatik olarak başlayan
                abonelikler için, ilk 14 gün içinde iptal edilmemesi halinde iade
                yapılmayabilir.
              </li>
            </ul>

            <h2>5. Abonelik İptali</h2>
            <p>
              Aboneliğinizi istediğiniz zaman iptal edebilirsiniz. İptal işlemi sonrasında:
            </p>
            <ul>
              <li>Mevcut abonelik döneminizin sonuna kadar tüm özelliklerinizi kullanmaya devam edersiniz.</li>
              <li>Abonelik dönemi sona erdiğinde hesabınız otomatik olarak ücretsiz plana geçirilir.</li>
              <li>Verileriniz, hesabınızı tamamen silmediğiniz sürece korunur.</li>
            </ul>

            <h2>6. Ödeme Yöntemleri</h2>
            <p>
              Tıkla üzerinden yapılan ödemeler, iyzico ödeme altyapısı aracılığıyla
              güvenli bir şekilde işlenmektedir. Kabul edilen ödeme yöntemleri:
            </p>
            <ul>
              <li>Visa ve MasterCard kredi/banka kartları</li>
              <li>iyzico ile ödeme</li>
            </ul>

            <h2>7. İletişim</h2>
            <p>
              Teslimat ve iade ile ilgili sorularınız için bizimle iletişime geçebilirsiniz:
            </p>
            <ul>
              <li>
                E-posta:{" "}
                <a href="mailto:destek@tikla.to" className="text-brand-600 hover:text-brand-700">
                  destek@tikla.to
                </a>
              </li>
              <li>
                İletişim Formu:{" "}
                <a href="/contact" className="text-brand-600 hover:text-brand-700">
                  tikla.to/contact
                </a>
              </li>
            </ul>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
