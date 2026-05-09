"use client";

import { motion } from "framer-motion";
import {
  IconBolt,
  IconShoppingBag,
  IconCurrencyLira,
  IconUserCheck,
  IconDeviceMobile,
  IconArrowRight,
  IconQuote,
  IconShare,
} from "@tabler/icons-react";
import { SignUpButton } from "@clerk/nextjs";
import { useMarketingAuth } from "../marketing-shell";
import { ClaimLinkInput } from "../claim-link-input";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { cn } from "@/lib/utils";

/* ─── Animation variants ─── */
const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, delay: i * 0.1, ease: "easeOut" as const },
  }),
};

const stagger = {
  visible: { transition: { staggerChildren: 0.12 } },
};

/* ═══════════════════════════════════════════════════
   HERO
   ═══════════════════════════════════════════════════ */
function HeroSection() {
  return (
    <section className="relative min-h-[90vh] flex items-center overflow-hidden">
      {/* Subtle grid + radial glow */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(0,0,0,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(0,0,0,0.02)_1px,transparent_1px)] bg-[size:48px_48px]" />
      <div className="absolute top-[-20%] right-[-10%] w-[600px] h-[600px] rounded-full bg-brand-100/40 blur-[120px] pointer-events-none" />

      <div className="relative mx-auto max-w-6xl px-5 sm:px-6 py-32 sm:py-40">
        <motion.div
          initial="hidden"
          animate="visible"
          variants={stagger}
          className="max-w-2xl"
        >
          <motion.p
            variants={fadeUp}
            custom={0}
            className="text-sm font-semibold tracking-wide uppercase text-brand-600 mb-4"
          >
            İçerik üreticileri için
          </motion.p>

          <motion.h1
            variants={fadeUp}
            custom={1}
            className="font-display text-[2.75rem] sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-zinc-900 leading-[1.05]"
          >
            Bio Sayfan{" "}
            <span className="text-brand-600">Sana Benzesin</span>
          </motion.h1>

          <motion.p
            variants={fadeUp}
            custom={2}
            className="mt-6 text-lg sm:text-xl text-zinc-500 leading-relaxed max-w-lg"
          >
            Linklerini, ürünlerini ve içeriklerini tek sayfada topla.
            30 saniyede kur, hemen paylaş.
          </motion.p>

          <motion.div variants={fadeUp} custom={3} className="mt-10">
            <ClaimLinkInput />
            <p className="mt-3 text-sm text-zinc-400">
              Ücretsiz. Kredi kartı gerekmez.
            </p>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════
   PAIN POINTS
   ═══════════════════════════════════════════════════ */
const painPoints = [
  {
    problem: "Story'ye link koyuyorsun ama takipçin uygulama içi tarayıcıda takılıyor, mağazaya düşemiyor.",
    solution: "Deep link ile direkt uygulamaya yönlendir.",
  },
  {
    problem: "Bio'nda tek link var, her gün değiştiriyorsun.",
    solution: "Tüm linklerini tek sayfada topla.",
  },
  {
    problem: "Dolar bazlı ödeme yapıyorsun, arayüz İngilizce.",
    solution: "TL fiyat, %100 Türkçe arayüz.",
  },
];

function PainPointsSection() {
  return (
    <section className="py-24 sm:py-32 bg-zinc-950 text-white">
      <div className="mx-auto max-w-5xl px-5 sm:px-6">
        <motion.h2
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          variants={fadeUp}
          className="font-display text-3xl sm:text-4xl font-bold text-center"
        >
          Tanıdık geldi mi?
        </motion.h2>

        <div className="mt-16 space-y-6">
          {painPoints.map((item, i) => (
            <motion.div
              key={i}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeUp}
              custom={i}
              className="group relative"
            >
              <div className="flex flex-col sm:flex-row sm:items-start gap-4 sm:gap-8 rounded-2xl border border-white/[0.06] bg-white/[0.03] p-6 sm:p-8 transition-colors hover:bg-white/[0.05]">
                <div className="flex-shrink-0 flex items-center justify-center h-10 w-10 rounded-xl bg-rose-500/10 text-rose-400 text-lg font-bold">
                  {i + 1}
                </div>
                <div className="flex-1">
                  <p className="text-base sm:text-lg text-zinc-300 leading-relaxed">
                    {item.problem}
                  </p>
                  <p className="mt-3 text-sm font-semibold text-brand-400">
                    → {item.solution}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════
   FEATURES — asymmetric layout, not card grid
   ═══════════════════════════════════════════════════ */
const features = [
  {
    icon: IconBolt,
    tag: "Deep Link",
    title: "Takipçin uygulamada açsın",
    description:
      "Linke tıklayınca e-ticaret uygulaması tarayıcıda değil, direkt uygulamada açılsın. Giriş yapmış, sepete eklemesi tek tık. Dönüşüm oranını ciddi artırıyor.",
    accent: "brand",
  },
  {
    icon: IconShoppingBag,
    tag: "Ürün Kartları",
    title: "Linkleri güzel göster",
    description:
      "Ürün linkini yapıştır, Tıkla ürün kartını otomatik oluştursun. Görsel, fiyat, başlık — hepsi hazır. Affiliate linkin de deep link'e dönüşsün.",
    accent: "emerald",
  },
  {
    icon: IconCurrencyLira,
    tag: "TL Fiyat",
    title: "Dolar kuru düşünme",
    description:
      "₺0'dan başla. Pro geçmek istersen ₺79/ay. Türk Lirası ile öde, kur riski taşıma.",
    accent: "amber",
  },
];

const accentMap: Record<string, { bg: string; text: string; tagBg: string }> = {
  brand: { bg: "bg-brand-50", text: "text-brand-600", tagBg: "bg-brand-100 text-brand-700" },
  emerald: { bg: "bg-emerald-50", text: "text-emerald-600", tagBg: "bg-emerald-100 text-emerald-700" },
  amber: { bg: "bg-amber-50", text: "text-amber-600", tagBg: "bg-amber-100 text-amber-700" },
};

function FeaturesSection() {
  return (
    <section className="py-24 sm:py-32">
      <div className="mx-auto max-w-5xl px-5 sm:px-6">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          variants={fadeUp}
          className="text-center mb-16"
        >
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-zinc-900">
            Neden Tıkla?
          </h2>
        </motion.div>

        <div className="space-y-8">
          {features.map((feat, i) => {
            const colors = accentMap[feat.accent];
            const isReversed = i % 2 === 1;
            return (
              <motion.div
                key={feat.tag}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "-60px" }}
                variants={fadeUp}
                custom={i}
                className={cn(
                  "flex flex-col gap-6 rounded-3xl p-8 sm:p-10",
                  "sm:flex-row sm:items-center sm:gap-12",
                  isReversed && "sm:flex-row-reverse",
                  colors.bg
                )}
              >
                <div className={cn("flex-shrink-0 flex items-center justify-center w-16 h-16 rounded-2xl", colors.bg)}>
                  <feat.icon className={cn("h-8 w-8", colors.text)} />
                </div>
                <div className="flex-1">
                  <span className={cn("inline-block text-xs font-bold uppercase tracking-wider rounded-full px-3 py-1 mb-3", colors.tagBg)}>
                    {feat.tag}
                  </span>
                  <h3 className="text-xl sm:text-2xl font-bold text-zinc-900">
                    {feat.title}
                  </h3>
                  <p className="mt-2 text-zinc-600 leading-relaxed">
                    {feat.description}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════
   HOW IT WORKS — horizontal numbered steps
   ═══════════════════════════════════════════════════ */
const steps = [
  { icon: IconUserCheck, title: "Kaydol", text: "Kullanıcı adını seç, tikla.to/seninadin oluşsun." },
  { icon: IconDeviceMobile, title: "Ekle", text: "Linklerini, ürünlerini, sosyal hesaplarını ekle." },
  { icon: IconShare, title: "Paylaş", text: "Bio'na linkini koy, paylaşmaya başla." },
];

function HowItWorksSection() {
  return (
    <section className="py-24 sm:py-32 bg-zinc-50">
      <div className="mx-auto max-w-5xl px-5 sm:px-6">
        <motion.h2
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          variants={fadeUp}
          className="font-display text-3xl sm:text-4xl font-bold text-zinc-900 text-center mb-16"
        >
          3 Adımda Hazır
        </motion.h2>

        <div className="grid gap-8 sm:grid-cols-3">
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
              {/* Connector line on desktop */}
              {i < steps.length - 1 && (
                <div className="hidden sm:block absolute top-8 left-[60%] right-[-40%] h-px bg-zinc-300" />
              )}
              <div className="relative mx-auto flex items-center justify-center w-16 h-16 rounded-2xl bg-white border-2 border-zinc-200 shadow-sm mb-5">
                <step.icon className="h-7 w-7 text-brand-600" />
                <span className="absolute -top-2 -right-2 flex items-center justify-center w-6 h-6 rounded-full bg-brand-600 text-white text-xs font-bold">
                  {i + 1}
                </span>
              </div>
              <h3 className="text-lg font-bold text-zinc-900">{step.title}</h3>
              <p className="mt-2 text-sm text-zinc-500 leading-relaxed max-w-[240px] mx-auto">
                {step.text}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════
   SOCIAL PROOF
   ═══════════════════════════════════════════════════ */
const testimonials = [
  {
    name: "Elif K.",
    role: "Moda içerik üreticisi · 18K takipçi",
    quote: "Takipçilerim artık linklere tıklayınca direkt uygulamada açılıyor. Affiliate dönüşümüm ilk haftada arttı.",
  },
  {
    name: "Burak T.",
    role: "Teknoloji reviewer · 42K takipçi",
    quote: "Linktree'den geçtim. Türkçe arayüz, TL fiyat ve deep link — tam aradığım şeydi.",
  },
  {
    name: "Selin A.",
    role: "E-ticaret affiliate · 7K takipçi",
    quote: "Ürün kartları çok güzel görünüyor. Yapıştır, gerisini Tıkla hallediyor.",
  },
];

function SocialProofSection() {
  return (
    <section className="py-24 sm:py-32">
      <div className="mx-auto max-w-5xl px-5 sm:px-6">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          variants={fadeUp}
          className="text-center mb-12"
        >
          <p className="inline-flex items-center gap-2 rounded-full bg-brand-50 border border-brand-200/50 px-5 py-2 text-sm font-semibold text-brand-700">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-brand-500" />
            </span>
            500+ içerik üreticisi Tıkla kullanıyor
          </p>
        </motion.div>

        <div className="grid gap-6 sm:grid-cols-3">
          {testimonials.map((t, i) => (
            <motion.div
              key={t.name}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeUp}
              custom={i}
              className="relative rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm"
            >
              <IconQuote className="h-5 w-5 text-zinc-200 mb-3" />
              <p className="text-sm text-zinc-600 leading-relaxed">
                &ldquo;{t.quote}&rdquo;
              </p>
              <div className="mt-4 pt-4 border-t border-zinc-100">
                <p className="text-sm font-semibold text-zinc-900">{t.name}</p>
                <p className="text-xs text-zinc-400">{t.role}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════
   FINAL CTA
   ═══════════════════════════════════════════════════ */
function FinalCTASection() {
  const isSignedIn = useMarketingAuth();

  return (
    <section className="relative py-24 sm:py-32 bg-gradient-to-br from-brand-600 via-brand-700 to-indigo-800 overflow-hidden">
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.04)_1px,transparent_1px)] bg-[size:48px_48px]" />

      <div className="relative mx-auto max-w-2xl px-5 sm:px-6 text-center">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={stagger}
        >
          <motion.h2
            variants={fadeUp}
            custom={0}
            className="font-display text-3xl sm:text-4xl font-bold text-white"
          >
            Profilini oluşturmaya hazır mısın?
          </motion.h2>
          <motion.p
            variants={fadeUp}
            custom={1}
            className="mt-4 text-brand-200 text-lg"
          >
            30 saniyede kur. Kredi kartı gerekmez. İstediğin zaman iptal et.
          </motion.p>
          <motion.div
            variants={fadeUp}
            custom={2}
            className="mt-8 flex justify-center"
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
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════
   PAGE EXPORT
   ═══════════════════════════════════════════════════ */
export default function CreatorsLandingPage() {
  return (
    <>
      <HeroSection />
      <PainPointsSection />
      <FeaturesSection />
      <HowItWorksSection />
      <SocialProofSection />
      <FinalCTASection />
    </>
  );
}
