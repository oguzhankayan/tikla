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

export default function DistanceSalesPage() {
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
            Mesafeli Satış Sözleşmesi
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
            <h2>1. Taraflar</h2>
            <p>
              İşbu Mesafeli Satış Sözleşmesi, aşağıdaki taraflar arasında, 6502 sayılı
              Tüketicinin Korunması Hakkında Kanun ve Mesafeli Sözleşmeler Yönetmeliği
              hükümleri uyarınca düzenlenmiştir.
            </p>
            <p><strong>Satıcı (Hizmet Sağlayıcı):</strong></p>
            <ul>
              <li>Unvan: Tıkla</li>
              <li>Adres: İstanbul, Türkiye</li>
              <li>E-posta: destek@tikla.to</li>
              <li>Web Sitesi: tikla.to</li>
            </ul>
            <p>
              <strong>Alıcı (Tüketici):</strong> Tıkla hizmetlerini satın alan ve üyelik
              esnasında bilgilerini beyan eden kişidir.
            </p>

            <h2>2. Sözleşmenin Konusu</h2>
            <p>
              İşbu sözleşmenin konusu, Alıcı&apos;nın tikla.to web sitesi üzerinden
              elektronik ortamda sipariş verdiği dijital hizmetin satışı ve teslimine
              ilişkin 6502 sayılı Tüketicinin Korunması Hakkında Kanun ve Mesafeli
              Sözleşmeler Yönetmeliği hükümlerine göre tarafların hak ve yükümlülüklerinin
              belirlenmesidir.
            </p>

            <h2>3. Hizmet Bilgileri</h2>
            <p>Tıkla tarafından sunulan dijital hizmetler:</p>
            <ul>
              <li>
                <strong>Ücretsiz Plan:</strong> Temel link-in-bio hizmetleri, sınırlı
                özelliklerle ücretsiz olarak sunulur.
              </li>
              <li>
                <strong>Pro Plan:</strong> Gelişmiş özellikler, özel temalar, detaylı
                analitik ve öncelikli destek içerir. Aylık veya yıllık abonelik ile
                sunulur.
              </li>
              <li>
                <strong>Business Plan:</strong> Kurumsal özellikler, ajans yönetimi, API
                erişimi ve özel destek içerir. Aylık veya yıllık abonelik ile sunulur.
              </li>
            </ul>
            <p>
              Hizmet bedelleri, güncel fiyat listesi üzerinden tikla.to/pricing sayfasında
              Türk Lirası (TRY) cinsinden belirtilmektedir. Tüm fiyatlara KDV dahildir.
            </p>

            <h2>4. Ödeme Şekli</h2>
            <p>
              Alıcı, hizmet bedelini iyzico ödeme altyapısı aracılığıyla kredi kartı veya
              banka kartı ile ödeyebilir. Kabul edilen kart markaları: Visa ve MasterCard.
            </p>
            <p>
              Ödeme işlemi sırasında kart bilgileri Tıkla sunucularında saklanmaz;
              tüm ödeme işlemleri iyzico&apos;nun güvenli altyapısı üzerinden
              gerçekleştirilir.
            </p>

            <h2>5. Hizmetin Teslimi</h2>
            <p>
              Tıkla hizmetleri dijital ortamda sunulmaktadır. Ödemenin onaylanmasının
              ardından hizmet anında kullanıma açılır. Fiziksel bir teslimat söz konusu
              değildir.
            </p>

            <h2>6. Cayma Hakkı</h2>
            <p>
              Alıcı, hizmetin satın alındığı tarihten itibaren 14 (on dört) gün içinde
              herhangi bir gerekçe göstermeksizin ve cezai şart ödemeksizin cayma hakkına
              sahiptir.
            </p>
            <p>Cayma hakkının kullanılması için:</p>
            <ul>
              <li>
                14 günlük süre içinde{" "}
                <a href="mailto:destek@tikla.to" className="text-brand-600 hover:text-brand-700">
                  destek@tikla.to
                </a>{" "}
                adresine yazılı bildirimde bulunulması yeterlidir.
              </li>
              <li>
                Cayma hakkının kullanılması halinde, ödenen bedel 14 iş günü içinde
                Alıcı&apos;nın ödeme aracına iade edilir.
              </li>
            </ul>
            <p>
              Ancak, Alıcı&apos;nın onayı ile cayma hakkı süresi içinde hizmetin ifasına
              başlanmış ve hizmet tamamen ifa edilmişse cayma hakkı kullanılamaz (Mesafeli
              Sözleşmeler Yönetmeliği Madde 15/ğ).
            </p>

            <h2>7. Genel Hükümler</h2>
            <ul>
              <li>
                Alıcı, tikla.to web sitesinde yer alan hizmetin temel nitelikleri, satış
                fiyatı ve ödeme şekli ile teslimata ilişkin tüm ön bilgileri okuyup
                bilgi sahibi olduğunu ve elektronik ortamda gerekli teyidi verdiğini kabul
                ve beyan eder.
              </li>
              <li>
                Alıcı, bu sözleşmeyi elektronik ortamda onaylamakla, mesafeli sözleşmelerin
                akdinden önce Satıcı tarafından tüketiciye verilmesi gereken ön bilgileri
                doğru ve eksiksiz olarak edindiğini kabul eder.
              </li>
              <li>
                Satıcı, sipariş konusu hizmetin sözleşmede belirtilen niteliklere uygun
                olarak ifa edilmesinden sorumludur.
              </li>
            </ul>

            <h2>8. Uyuşmazlık Çözümü</h2>
            <p>
              İşbu sözleşmeden doğan uyuşmazlıklarda Türkiye Cumhuriyeti kanunları
              uygulanır. Uyuşmazlıkların çözümünde Tüketici Hakem Heyetleri ve Tüketici
              Mahkemeleri yetkilidir.
            </p>
            <p>
              Tüketici, şikâyet ve itirazları konusunda Ticaret Bakanlığı tarafından
              ilan edilen değere kadar Tüketici Hakem Heyetlerine, bu değeri aşan
              durumlarda Tüketici Mahkemelerine başvurabilir.
            </p>

            <h2>9. Yürürlük</h2>
            <p>
              İşbu sözleşme, Alıcı tarafından elektronik ortamda onaylandığı tarihte
              yürürlüğe girer. Sözleşmenin bir örneği Alıcı&apos;nın kayıtlı e-posta
              adresine gönderilir.
            </p>

            <h2>10. İletişim</h2>
            <p>
              Sözleşme ile ilgili her türlü soru ve talepleriniz için:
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
