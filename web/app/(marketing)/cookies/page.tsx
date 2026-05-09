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

export default function CookiesPage() {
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
            Çerez Politikası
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
            <h2>1. Çerez Nedir?</h2>
            <p>
              Çerezler, web sitelerinin tarayıcınıza yerleştirdiği küçük metin dosyalarıdır.
              Bu dosyalar, sizi tanımamıza, tercihlerinizi hatırlamamıza ve daha iyi bir
              deneyim sunmamıza yardımcı olur. Çerezler kişisel bilgisayarınıza zarar vermez
              ve virüs içermez.
            </p>

            <h2>2. Kullandığımız Çerez Türleri</h2>

            <h3>2.1 Zorunlu Çerezler</h3>
            <p>
              Bu çerezler web sitemizin düzgün çalışması için gereklidir. Oturum açma,
              form doldurma ve güvenlik ayarları gibi temel işlevleri sağlarlar. Bu
              çerezler devre dışı bırakılamaz.
            </p>
            <ul>
              <li><strong>Oturum çerezleri:</strong> Giriş durumunuzu korumak için</li>
              <li><strong>Güvenlik çerezleri:</strong> CSRF koruması ve güvenlik doğrulaması için</li>
              <li><strong>Yük dengeleme:</strong> Sunucu performansını optimize etmek için</li>
            </ul>

            <h3>2.2 Performans ve Analitik Çerezleri</h3>
            <p>
              Bu çerezler, ziyaretçilerin web sitemizi nasıl kullandığını anlamamıza
              yardımcı olur. Toplanan veriler anonim olup hizmetlerimizi iyileştirmek
              için kullanılır.
            </p>
            <ul>
              <li><strong>Sayfa görüntüleme analitikleri:</strong> Hangi sayfaların ziyaret edildiğini izlemek için</li>
              <li><strong>Link tıklama analitikleri:</strong> Link performansını ölçmek için</li>
              <li><strong>Hata izleme:</strong> Teknik sorunları tespit etmek için</li>
            </ul>

            <h3>2.3 İşlevsellik Çerezleri</h3>
            <p>
              Bu çerezler, tercihlerinizi (dil, tema, bölge gibi) hatırlamamızı sağlar
              ve daha kişiselleştirilmiş bir deneyim sunar.
            </p>

            <h3>2.4 Pazarlama Çerezleri</h3>
            <p>
              Bu çerezler, size ilgi alanlarınıza göre reklamlar göstermek için
              kullanılabilir. Üçüncü taraf hizmet sağlayıcılar tarafından
              yerleştirilebilir.
            </p>

            <h2>3. Üçüncü Taraf Çerezleri</h2>
            <p>Aşağıdaki üçüncü taraf hizmetleri çerez kullanabilir:</p>
            <ul>
              <li><strong>Clerk:</strong> Kimlik doğrulama ve oturum yönetimi</li>
              <li><strong>Analitik araçları:</strong> Kullanım istatistikleri ve performans izleme</li>
              <li><strong>Ödeme işlemcileri:</strong> Güvenli ödeme işlemleri</li>
            </ul>

            <h2>4. Çerezleri Yönetme</h2>
            <p>
              Çerezleri tarayıcı ayarlarınızdan kontrol edebilir ve yönetebilirsiniz.
              Çoğu tarayıcı aşağıdaki seçenekleri sunar:
            </p>
            <ul>
              <li>Tüm çerezleri kabul etme veya reddetme</li>
              <li>Belirli çerezleri silme</li>
              <li>Çerez yerleştirildiğinde bildirim alma</li>
              <li>Üçüncü taraf çerezlerini engelleme</li>
            </ul>
            <p>
              <strong>Not:</strong> Zorunlu çerezleri devre dışı bırakmanız halinde
              hizmetlerimizin bazı özellikleri düzgün çalışmayabilir.
            </p>

            <h3>Tarayıcılarda Çerez Ayarları</h3>
            <ul>
              <li><strong>Chrome:</strong> Ayarlar → Gizlilik ve Güvenlik → Çerezler</li>
              <li><strong>Firefox:</strong> Ayarlar → Gizlilik ve Güvenlik</li>
              <li><strong>Safari:</strong> Tercihler → Gizlilik</li>
              <li><strong>Edge:</strong> Ayarlar → Çerezler ve Site İzinleri</li>
            </ul>

            <h2>5. Çerez Saklama Süreleri</h2>
            <ul>
              <li><strong>Oturum çerezleri:</strong> Tarayıcı kapatıldığında silinir</li>
              <li><strong>Kalıcı çerezler:</strong> Belirli bir süre boyunca (genellikle 1-12 ay) saklanır</li>
              <li><strong>Analitik çerezleri:</strong> Maksimum 24 ay boyunca saklanır</li>
            </ul>

            <h2>6. Politika Güncellemeleri</h2>
            <p>
              Bu Çerez Politikasını gerektiğinde güncelleyebiliriz. Değişiklikler bu
              sayfada yayınlanacak ve önemli değişiklikler için bildirim gönderilecektir.
            </p>

            <h2>7. İletişim</h2>
            <p>
              Çerez kullanımımız hakkında sorularınız için{" "}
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
