"use client";

import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import {
  IconArrowRight,
  IconCheck,
  IconX,
  IconMinus,
  IconBolt,
  IconShoppingBag,
  IconCurrencyLira,
  IconUserCheck,
  IconDeviceMobile,
  IconChevronDown,
  IconShare,
} from "@tabler/icons-react";
import { SignUpButton } from "@clerk/nextjs";
import { useMarketingAuth } from "../marketing-shell";
import { ClaimLinkInput } from "../claim-link-input";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { cn } from "@/lib/utils";

/* ─── Animation helpers ─── */
const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (i: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, delay: i * 0.08, ease: "easeOut" as const },
  }),
};

function SecondaryCtaLink() {
  const isSignedIn = useMarketingAuth();

  if (isSignedIn) {
    return (
      <Link href="/dashboard/my-tiklam" className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 hover:text-brand-700 transition-colors">
        Panele git <IconArrowRight className="h-3.5 w-3.5" />
      </Link>
    );
  }

  return (
    <SignUpButton mode="modal">
      <button className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 hover:text-brand-700 transition-colors">
        Ücretsiz dene <IconArrowRight className="h-3.5 w-3.5" />
      </button>
    </SignUpButton>
  );
}

/* ═══════════════════════════════════════════════════
   SECTION 1 — Hero (light, matching homepage)
   ═══════════════════════════════════════════════════ */
function HeroSection() {
  return (
    <section className="relative pt-32 pb-24 sm:pt-40 sm:pb-32 overflow-hidden">
      {/* Light gradient background */}
      <div className="absolute inset-0 bg-gradient-to-b from-brand-50/50 via-brand-50/20 to-white" />
      <div className="absolute inset-0 bg-[linear-gradient(rgba(0,0,0,0.015)_1px,transparent_1px),linear-gradient(90deg,rgba(0,0,0,0.015)_1px,transparent_1px)] bg-[size:64px_64px] [mask-image:radial-gradient(ellipse_80%_60%_at_50%_40%,black_40%,transparent_100%)]" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:gap-16 xl:gap-24">
          {/* Left column — text */}
          <motion.div className="flex-1 text-center lg:text-left" initial="hidden" animate="visible">
            <motion.div variants={fadeUp} custom={0} className="flex justify-center lg:justify-start mb-8">
              <span className="inline-flex items-center gap-2.5 rounded-full border border-brand-200/60 bg-white/90 backdrop-blur-sm px-5 py-2.5 text-sm text-zinc-600 shadow-sm">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-brand-500" />
                </span>
                <span className="font-medium">Linktree&apos;nin Türkçe alternatifi</span>
              </span>
            </motion.div>

            <motion.h1
              variants={fadeUp}
              custom={1}
              className="font-display text-4xl font-extrabold tracking-tight text-zinc-900 leading-[1.1] sm:text-5xl lg:text-[3.25rem] xl:text-5xl"
            >
              Linktree Türkçe{" "}
              <br className="hidden sm:block" />
              Alternatifi:{" "}
              <span className="text-brand-600">Tıkla</span>
            </motion.h1>

            <motion.p
              variants={fadeUp}
              custom={2}
              className="mt-6 max-w-xl text-lg text-zinc-500 leading-relaxed mx-auto lg:mx-0"
            >
              Türkiye için sıfırdan tasarlandı. Deep link desteği, TL fiyatlandırma,{" "}
              <span className="text-zinc-900 font-semibold">e-ticaret affiliate entegrasyonu.</span>
            </motion.p>

            <motion.div variants={fadeUp} custom={3} className="mt-10 flex flex-col items-center lg:items-start gap-4">
              <ClaimLinkInput />
              <div className="flex items-center gap-4 text-sm text-zinc-400">
                <span className="flex items-center gap-1.5">
                  <IconCheck className="h-3.5 w-3.5 text-emerald-500" /> 30 saniye kurulum
                </span>
                <span className="flex items-center gap-1.5">
                  <IconCheck className="h-3.5 w-3.5 text-emerald-500" /> Kredi kartı gerekmez
                </span>
              </div>
            </motion.div>
          </motion.div>

          {/* Right column — phone mockup */}
          <motion.div
            className="relative mt-16 lg:mt-0 flex justify-center lg:flex-shrink-0"
            initial={{ opacity: 0, y: 60, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 1, delay: 0.6, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="relative w-[260px] sm:w-[280px] lg:w-[300px]">
              <Image
                src="https://res.cloudinary.com/dbigp1qvl/image/upload/v1774875044/iphone-mockup_rsf1ds.png"
                alt="Tıkla bio link sayfası"
                width={300}
                height={612}
                className="relative z-10 w-full h-auto pointer-events-none select-none"
                priority
              />
              {/* Screen content */}
              <div className="absolute z-0 inset-[3.8%] top-[2.2%] bottom-[2.2%] rounded-[12.5%] overflow-hidden bg-gradient-to-b from-rose-50 via-white to-orange-50/30">
                <div className="flex flex-col items-center px-4 pt-10 pb-6">
                  <div className="relative h-14 w-14 rounded-full overflow-hidden shadow-md ring-2 ring-white bg-gradient-to-br from-brand-400 to-pink-400">
                    <Image src="/avatars/avatar-3.jpg" alt="" fill sizes="56px" className="object-cover" />
                  </div>
                  <p className="mt-2 text-[12px] font-bold text-zinc-900">Cem Aydın</p>
                  <p className="mt-0.5 text-[9px] text-zinc-400 font-medium">Content Creator</p>
                  <div className="mt-4 w-full space-y-2">
                    <div className="flex items-center gap-2.5 rounded-xl bg-gradient-to-r from-orange-500 to-pink-500 px-3 py-2 shadow-sm">
                      <span className="text-[10px] font-semibold text-white">Son Videom</span>
                    </div>
                    <div className="flex items-center gap-2.5 rounded-xl bg-brand-600 px-3 py-2 shadow-sm">
                      <span className="text-[10px] font-semibold text-white">Favori Ürünlerim</span>
                    </div>
                    <div className="flex items-center gap-2.5 rounded-xl border-2 border-zinc-800 bg-white px-3 py-2">
                      <span className="text-[10px] font-semibold text-zinc-800">Blog Yazılarım</span>
                    </div>
                    <div className="flex items-center gap-2.5 rounded-xl bg-emerald-600 px-3 py-2 shadow-sm">
                      <span className="text-[10px] font-semibold text-white">Online Kurs</span>
                    </div>
                  </div>
                  <div className="mt-4 flex items-center gap-1 opacity-40">
                    <span className="text-[8px] font-medium text-zinc-400">tikla.to/cemaydin</span>
                  </div>
                </div>
              </div>
              <div className="absolute -inset-4 -z-10 rounded-[3rem] bg-zinc-200/40 blur-2xl" />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════
   SECTION 2 — Karşılaştırma Tablosu
   ═══════════════════════════════════════════════════ */
const comparisonRows: { feature: string; tikla: string; linktree: string; status: "win" | "neutral" | "lose" }[] = [
  { feature: "Türkçe arayüz", tikla: "Tam Türkçe", linktree: "Sadece İngilizce", status: "win" },
  { feature: "TL fiyatlandırma", tikla: "Türk Lirası", linktree: "Dolar bazlı", status: "win" },
  { feature: "Deep link desteği", tikla: "Uygulamaya direkt yönlendirme", linktree: "Yok", status: "win" },
  { feature: "E-ticaret affiliate entegrasyonu", tikla: "Ürün kartı + deep link", linktree: "Yok", status: "win" },
  { feature: "Ücretsiz plan", tikla: "Cömert ücretsiz plan", linktree: "Çok kısıtlı", status: "win" },
  { feature: "Kurulum süresi", tikla: "30 saniye", linktree: "~2 dakika", status: "win" },
  { feature: "Mobil uyumluluk", tikla: "Mobil öncelikli", linktree: "Var", status: "neutral" },
  { feature: "Global marka bilinirliği", tikla: "Türkiye odaklı", linktree: "Dünya çapında tanınır", status: "neutral" },
];

function ComparisonSection() {
  return (
    <section className="py-20 sm:py-28 bg-white">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          variants={fadeUp}
          custom={0}
          className="text-center"
        >
          <h2 className="font-display text-3xl font-bold text-zinc-900 sm:text-4xl">
            Neden Linktree Yerine Tıkla?
          </h2>
          <p className="mt-3 text-zinc-500 max-w-xl mx-auto">
            Özellik karşılaştırmasına kendin bak.
          </p>
        </motion.div>

        {/* Desktop Table */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          variants={fadeUp}
          custom={1}
          className="mt-12 hidden sm:block"
        >
          <div className="overflow-hidden rounded-2xl border border-zinc-200 shadow-sm">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-zinc-200 bg-zinc-50">
                  <th className="px-6 py-4 font-semibold text-zinc-500">Özellik</th>
                  <th className="px-6 py-4 font-semibold text-brand-600">Tıkla</th>
                  <th className="px-6 py-4 font-semibold text-zinc-400">Linktree</th>
                </tr>
              </thead>
              <tbody>
                {comparisonRows.map((row, i) => (
                  <tr key={row.feature} className={cn("border-b border-zinc-100", i % 2 === 0 ? "bg-white" : "bg-zinc-50/50")}>
                    <td className="px-6 py-4 font-medium text-zinc-900">{row.feature}</td>
                    <td className="px-6 py-4 text-emerald-600">
                      <span className="flex items-center gap-2">
                        <IconCheck className="h-4 w-4 shrink-0" /> {row.tikla}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-zinc-400">
                      <span className="flex items-center gap-2">
                        {row.status === "win" ? (
                          <IconX className="h-4 w-4 shrink-0 text-zinc-300" />
                        ) : (
                          <IconMinus className="h-4 w-4 shrink-0 text-zinc-300" />
                        )}
                        {row.linktree}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>

        {/* Mobile Cards */}
        <div className="mt-12 space-y-3 sm:hidden">
          {comparisonRows.map((row, i) => (
            <motion.div
              key={row.feature}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeUp}
              custom={i * 0.5}
              className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm"
            >
              <p className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-3">{row.feature}</p>
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2 text-sm text-emerald-600">
                  <IconCheck className="h-4 w-4 shrink-0" />
                  <span>{row.tikla}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-zinc-400">
                  {row.status === "win" ? <IconX className="h-3.5 w-3.5 shrink-0 text-zinc-300" /> : <IconMinus className="h-3.5 w-3.5 shrink-0 text-zinc-300" />}
                  <span>{row.linktree}</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeUp}
          custom={2}
          className="mt-10"
        >
          <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-6 sm:p-8">
            <p className="text-sm text-zinc-500 leading-relaxed">
              Linktree iyi bir araç — ama ABD pazarı için tasarlandı. Türkiye&apos;de
              dolar fiyatıyla ödeme yapmak, İngilizce arayüzle uğraşmak ve e-ticaret
              linkini düz URL olarak yapıştırmak zorunda kalmak gerçek sorunlar.{" "}
              <span className="text-zinc-900 font-medium">Tıkla bunları çözmek için var.</span>
            </p>
          </div>
          <div className="mt-6 text-center">
            <SecondaryCtaLink />
          </div>
        </motion.div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════
   SECTION 3 — 3 Temel Fark
   ═══════════════════════════════════════════════════ */
const features = [
  {
    icon: IconBolt,
    title: "Takipçin ürünü tarayıcıda değil, uygulamada açsın",
    description: (
      <>
        Normal bir link takipçini tarayıcıya atar. Giriş yapması, sayfayı bulması gerekir — çoğu
        yarıda bırakır.{" "}
        <span className="text-zinc-900 font-medium">Deep link ise direkt uygulamayı açar.</span> E-ticaret
        uygulamasında zaten giriş yapmış, sepete eklemesi tek tık. Türkiye&apos;de
        alışveriş uygulamadan yapılır — deep link bu gerçeği kullanır ve dönüşümünü artırır.
      </>
    ),
    iconBg: "bg-brand-100",
    iconColor: "text-brand-600",
  },
  {
    icon: IconShoppingBag,
    title: "Affiliate linklerini güzel göster, daha çok kazan",
    description: (
      <>
        E-ticaret affiliate programlarındaki 50.000+ içerik üreticisi için: affiliate linkini düz URL
        olarak yapıştırmak yerine, Tıkla&apos;da{" "}
        <span className="text-zinc-900 font-medium">ürün kartı olarak göster.</span> Görsel, fiyat, marka — hepsi
        otomatik. Tüm popüler e-ticaret platformları destekleniyor — takipçilerine doğru yoldan ulaş.
      </>
    ),
    iconBg: "bg-emerald-100",
    iconColor: "text-emerald-600",
  },
  {
    icon: IconCurrencyLira,
    title: "Dolar kuruna göre ödeme yok",
    description: (
      <>
        Linktree Pro ayda $15 — güncel kurla 500+ TL. Tıkla&apos;nın planları{" "}
        <span className="text-zinc-900 font-medium">TL bazlı</span> ve Türk içerik üreticisinin ekonomisine uygun
        fiyatlı. Ücretsiz planla başla, büyüdükçe yükselt. Kur riski sende değil.
      </>
    ),
    iconBg: "bg-amber-100",
    iconColor: "text-amber-600",
  },
];

function FeaturesSection() {
  return (
    <section className="py-20 sm:py-28 bg-gradient-to-b from-white via-zinc-50/50 to-white">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          variants={fadeUp}
          custom={0}
          className="text-center"
        >
          <h2 className="font-display text-3xl font-bold text-zinc-900 sm:text-4xl">
            Tıkla&apos;nın 3 Temel Farkı
          </h2>
          <p className="mt-3 text-zinc-500">
            Neden sıradan bir bio link aracı değil?
          </p>
        </motion.div>

        <div className="mt-14 space-y-6">
          {features.map((feat, i) => (
            <motion.div
              key={feat.title}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-60px" }}
              variants={fadeUp}
              custom={i}
              className="rounded-2xl border border-zinc-200 bg-white p-6 sm:p-8 shadow-sm"
            >
              <div className="flex items-start gap-4 sm:gap-6">
                <div className={cn("flex h-12 w-12 shrink-0 items-center justify-center rounded-xl", feat.iconBg)}>
                  <feat.icon className={cn("h-6 w-6", feat.iconColor)} />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-zinc-900 sm:text-xl">{feat.title}</h3>
                  <p className="mt-3 text-sm text-zinc-500 leading-relaxed sm:text-base">
                    {feat.description}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="mt-10 text-center">
          <SecondaryCtaLink />
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════
   SECTION 4 — Kimler İçin?
   ═══════════════════════════════════════════════════ */
const personas = [
  {
    emoji: "📸",
    title: "Instagram İçerik Üreticisi",
    text: "Bio'ndaki tek linki en verimli şekilde kullan. Tüm platformlarını, affiliate linklerini ve içeriklerini tek sayfada topla.",
  },
  {
    emoji: "🛍️",
    title: "E-Ticaret Affiliate'i",
    text: "Affiliate linklerini ürün kartı olarak göster. Deep link ile takipçini direkt uygulamaya yönlendir, dönüşümünü artır.",
  },
  {
    emoji: "🎵",
    title: "TikTok İçerik Üreticisi",
    text: "TikTok Türkiye'de Creator Rewards ödemesi yapmıyor. Gelirini affiliate ve marka işbirlikleriyle kendin oluştur — Tıkla senin gelir sayfan.",
  },
  {
    emoji: "🌱",
    title: "Mikro / Nano Creator (1K–50K)",
    text: "Henüz küçük bir kitlen mi var? Ücretsiz planla profesyonel bir bio sayfası oluştur. Büyüdükçe Tıkla seninle büyüsün.",
  },
];

function PersonasSection() {
  return (
    <section className="relative py-20 sm:py-28 bg-zinc-950">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          variants={fadeUp}
          custom={0}
          className="text-center"
        >
          <h2 className="font-display text-3xl font-bold text-white sm:text-4xl">
            Kimler İçin?
          </h2>
          <p className="mt-3 text-zinc-400">
            Sana uygun çözüm
          </p>
        </motion.div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2">
          {personas.map((p, i) => (
            <motion.div
              key={p.title}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeUp}
              custom={i}
              className="rounded-2xl border border-white/[0.06] bg-zinc-900/60 p-6"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.06] text-xl">
                {p.emoji}
              </div>
              <h3 className="mt-4 text-base font-bold text-white">{p.title}</h3>
              <p className="mt-2 text-sm text-zinc-400 leading-relaxed">{p.text}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════
   SECTION 5 — Nasıl Çalışır?
   ═══════════════════════════════════════════════════ */
const steps = [
  {
    icon: IconUserCheck,
    number: "1",
    title: "Kaydol",
    text: "30 saniyede ücretsiz hesabını oluştur.",
  },
  {
    icon: IconDeviceMobile,
    number: "2",
    title: "Linklerini ekle",
    text: "Sosyal medya, affiliate, web sitesi — hepsini tek sayfada topla. E-ticaret linkleri için deep link otomatik.",
  },
  {
    icon: IconShare,
    number: "3",
    title: "Paylaş",
    text: "Bio'na tikla.to/senin-adın linkini ekle. Bitti.",
  },
];

function HowItWorksSection() {
  return (
    <section className="py-20 sm:py-28 bg-zinc-50/80">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          variants={fadeUp}
          custom={0}
          className="text-center"
        >
          <h2 className="font-display text-3xl font-bold text-zinc-900 sm:text-4xl">
            Nasıl Çalışır?
          </h2>
          <p className="mt-3 text-zinc-500">3 adımda hazır.</p>
        </motion.div>

        <div className="relative mt-14 grid gap-8 sm:grid-cols-3">
          {/* Connecting line (desktop only) */}
          <div className="hidden sm:block absolute top-7 left-[calc(16.67%+28px)] right-[calc(16.67%+28px)] h-px bg-zinc-300" />

          {steps.map((step, i) => (
            <motion.div
              key={step.title}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeUp}
              custom={i}
              className="relative text-center"
            >
              <div className="relative mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-white border-2 border-brand-200 shadow-sm z-10">
                <span className="text-lg font-bold text-brand-600">{step.number}</span>
              </div>
              <h3 className="mt-4 text-base font-bold text-zinc-900">{step.title}</h3>
              <p className="mt-2 text-sm text-zinc-500 leading-relaxed">{step.text}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════
   SECTION 6 — FAQ
   ═══════════════════════════════════════════════════ */
const faqItems = [
  {
    q: "Tıkla gerçekten ücretsiz mi?",
    a: "Evet, ücretsiz planla sınırsız link ekleyebilir, bio sayfanı oluşturabilirsin. Ücretli planlar gelişmiş analitik, deep link ve özel özellikler sunar.",
  },
  {
    q: "Linktree'den Tıkla'ya geçiş zor mu?",
    a: "Hayır. Linklerini kopyala-yapıştır ile taşıyabilirsin. 5 dakikada geçiş tamamlanır.",
  },
  {
    q: "Deep link ne demek?",
    a: "Normal link tarayıcıyı açar. Deep link ise direkt uygulamayı açar. Mesela bir e-ticaret ürün linki deep link ile açılırsa, takipçin ürünü doğrudan uygulamada görür — giriş yapmış, sepete eklemesi tek tık. Bu dönüşüm oranını ciddi şekilde artırır.",
  },
  {
    q: "Affiliate linklerimi Tıkla'da kullanabilir miyim?",
    a: "Evet. E-ticaret affiliate linkini Tıkla'ya eklediğinde, otomatik olarak ürün kartı ve deep link oluşturulur. Popüler e-ticaret platformları destekleniyor.",
  },
  {
    q: "Verilerim güvende mi?",
    a: "Tıkla Türkiye'de barındırılır ve KVKK uyumludur. Verilerinin güvenliği bizim önceliğimiz.",
  },
];

function FAQSection() {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <section className="py-20 sm:py-28 bg-white">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          variants={fadeUp}
          custom={0}
          className="text-center"
        >
          <h2 className="font-display text-3xl font-bold text-zinc-900 sm:text-4xl">
            Sık Sorulan Sorular
          </h2>
        </motion.div>

        <div className="mt-12 space-y-3">
          {faqItems.map((item, i) => (
            <motion.div
              key={i}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeUp}
              custom={i * 0.3}
              className="rounded-xl border border-zinc-200 bg-zinc-50/50 overflow-hidden"
            >
              <button
                onClick={() => setOpen(open === i ? null : i)}
                className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left"
              >
                <span className="text-sm font-semibold text-zinc-900 sm:text-base">{item.q}</span>
                <IconChevronDown
                  className={cn(
                    "h-5 w-5 shrink-0 text-zinc-400 transition-transform duration-300",
                    open === i && "rotate-180"
                  )}
                />
              </button>
              <AnimatePresence initial={false}>
                {open === i && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.25, ease: "easeInOut" as const }}
                    className="overflow-hidden"
                  >
                    <p className="px-6 pb-4 text-sm text-zinc-500 leading-relaxed">{item.a}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>
      </div>

      {/* FAQ JSON-LD */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: faqItems.map((item) => ({
              "@type": "Question",
              name: item.q,
              acceptedAnswer: {
                "@type": "Answer",
                text: item.a,
              },
            })),
          }),
        }}
      />
    </section>
  );
}

/* ═══════════════════════════════════════════════════
   SECTION 7 — Son CTA
   ═══════════════════════════════════════════════════ */
function FinalCTASection() {
  const isSignedIn = useMarketingAuth();

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-brand-800 via-brand-700 to-brand-800 py-24 sm:py-32">
      {/* Subtle grid overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:64px_64px]" />

      <div className="relative mx-auto max-w-2xl px-4 text-center sm:px-6">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          variants={fadeUp}
          custom={0}
        >
          <h2 className="font-display text-3xl font-bold text-white sm:text-4xl">
            Bio linkin sana benzesin.
          </h2>
          <p className="mt-4 text-brand-200 text-lg">
            Ücretsiz hesabını oluştur, 30 saniyede bio sayfanı kur.
          </p>
        </motion.div>

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeUp}
          custom={1}
          className="mt-10 flex flex-col items-center gap-4"
        >
          {isSignedIn ? (
            <Link href="/dashboard/my-tiklam">
              <Button size="lg" className="rounded-2xl bg-white text-brand-700 font-bold px-8 py-6 text-base hover:bg-zinc-100 shadow-lg">
                Panele Git <IconArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          ) : (
            <SignUpButton mode="modal">
              <Button size="lg" className="rounded-2xl bg-white text-brand-700 font-bold px-8 py-6 text-base hover:bg-zinc-100 shadow-lg">
                Ücretsiz Başla <IconArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </SignUpButton>
          )}
          <p className="text-xs text-brand-300">Kredi kartı gerekmez. Hemen başla.</p>
        </motion.div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════
   PAGE — WebPage JSON-LD + all sections
   ═══════════════════════════════════════════════════ */
export default function LinktreeTurkceAlternatifiPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebPage",
            name: "Linktree Türkçe Alternatifi — Tıkla",
            url: "https://tikla.to/linktree-turkce-alternatifi",
            description:
              "Linktree'nin Türkçe alternatifini arıyorsan doğru yerdesin. TL fiyatlandırma, e-ticaret affiliate entegrasyonu, deep link desteği.",
            publisher: {
              "@type": "Organization",
              name: "Tıkla",
              url: "https://tikla.to",
              logo: {
                "@type": "ImageObject",
                url: "https://tikla.to/icon.svg",
              },
            },
            inLanguage: "tr",
          }),
        }}
      />
      <HeroSection />
      <ComparisonSection />
      <FeaturesSection />
      <PersonasSection />
      <HowItWorksSection />
      <FAQSection />
      <FinalCTASection />
    </>
  );
}
