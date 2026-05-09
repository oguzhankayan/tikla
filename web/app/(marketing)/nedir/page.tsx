"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  IconCamera,
  IconBriefcase,
  IconPencil,
  IconShoppingCart,
  IconGlobe,
  IconCurrencyLira,
  IconBolt,
  IconArrowRight,
  IconUserCheck,
  IconDeviceMobile,
  IconShare,
} from "@tabler/icons-react";
import { SignUpButton } from "@clerk/nextjs";
import { useMarketingAuth } from "../marketing-shell";
import { ClaimLinkInput } from "../claim-link-input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/* ─── Animations ─── */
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
   HERO — clean, centered, with phone mockup below
   ═══════════════════════════════════════════════════ */
function HeroSection() {
  return (
    <section className="relative pt-32 pb-16 sm:pt-40 sm:pb-24 overflow-hidden">
      {/* Warm radial glow */}
      <div className="absolute top-[-10%] left-1/2 -translate-x-1/2 w-[800px] h-[600px] rounded-full bg-gradient-to-b from-brand-100/50 to-transparent blur-[80px] pointer-events-none" />

      <div className="relative mx-auto max-w-3xl px-5 sm:px-6 text-center">
        <motion.div initial="hidden" animate="visible" variants={stagger}>
          <motion.h1
            variants={fadeUp}
            custom={0}
            className="font-display text-[2.5rem] sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-zinc-900 leading-[1.08]"
          >
            Tüm Linklerin.{" "}
            <br className="hidden sm:block" />
            Tek Sayfa.{" "}
            <span className="text-brand-600">Sana Özel.</span>
          </motion.h1>

          <motion.p
            variants={fadeUp}
            custom={1}
            className="mt-6 text-lg sm:text-xl text-zinc-500 leading-relaxed max-w-xl mx-auto"
          >
            tikla.to ile sosyal medya hesaplarını, ürün linklerini ve
            içeriklerini tek bir sayfada topla. Türkiye için tasarlandı.
          </motion.p>

          <motion.div variants={fadeUp} custom={2} className="mt-10 flex justify-center">
            <ClaimLinkInput />
          </motion.div>
          <motion.p variants={fadeUp} custom={3} className="mt-3 text-sm text-zinc-400">
            Ücretsiz. Kredi kartı gerekmez. 30 saniye.
          </motion.p>
        </motion.div>
      </div>

      {/* Phone mockup */}
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="relative mt-16 flex justify-center"
      >
        <div className="relative w-[220px] sm:w-[260px]">
          <Image
            src="https://res.cloudinary.com/dbigp1qvl/image/upload/v1774875044/iphone-mockup_rsf1ds.png"
            alt="Tıkla bio link sayfası örneği"
            width={260}
            height={530}
            className="w-full h-auto pointer-events-none select-none"
            priority
          />
          {/* Fake screen content */}
          <div className="absolute inset-[3.8%] top-[2.2%] bottom-[2.2%] rounded-[12.5%] overflow-hidden bg-gradient-to-b from-brand-50 via-white to-orange-50/30">
            <div className="flex flex-col items-center px-4 pt-10 pb-6">
              <div className="h-12 w-12 rounded-full bg-gradient-to-br from-brand-400 to-pink-400" />
              <p className="mt-2 text-[11px] font-bold text-zinc-900">Zeynep Yılmaz</p>
              <p className="mt-0.5 text-[8px] text-zinc-400 font-medium">İçerik Üreticisi</p>
              <div className="mt-4 w-full space-y-2">
                <div className="rounded-xl bg-brand-600 px-3 py-2">
                  <span className="text-[9px] font-semibold text-white">Son Videom</span>
                </div>
                <div className="rounded-xl bg-gradient-to-r from-orange-500 to-pink-500 px-3 py-2">
                  <span className="text-[9px] font-semibold text-white">Favori Ürünlerim</span>
                </div>
                <div className="rounded-xl border-2 border-zinc-800 bg-white px-3 py-2">
                  <span className="text-[9px] font-semibold text-zinc-800">Blog Yazılarım</span>
                </div>
              </div>
              <p className="mt-3 text-[7px] text-zinc-400">tikla.to/zeynep</p>
            </div>
          </div>
          <div className="absolute -inset-4 -z-10 rounded-[3rem] bg-zinc-200/40 blur-2xl" />
        </div>
      </motion.div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════
   WHAT IS BIO LINK? — storytelling section
   ═══════════════════════════════════════════════════ */
function WhatIsBioLinkSection() {
  return (
    <section className="py-24 sm:py-32 bg-zinc-950 text-white">
      <div className="mx-auto max-w-3xl px-5 sm:px-6">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          variants={stagger}
          className="text-center"
        >
          <motion.h2
            variants={fadeUp}
            custom={0}
            className="font-display text-3xl sm:text-4xl font-bold"
          >
            Bio Link Nedir?
          </motion.h2>
          <motion.p
            variants={fadeUp}
            custom={1}
            className="mt-6 text-base sm:text-lg text-zinc-400 leading-relaxed"
          >
            Instagram, TikTok, YouTube bio&apos;suna{" "}
            <span className="text-white font-medium">tek link</span> koyabilirsin.
            O linke tıklayanlar senin kişisel sayfana düşer. Orada tüm
            linklerini, ürünlerini, iletişim bilgilerini görebilirler.
          </motion.p>
          <motion.p
            variants={fadeUp}
            custom={2}
            className="mt-4 text-base sm:text-lg text-zinc-400 leading-relaxed"
          >
            <span className="text-brand-400 font-semibold">Tıkla</span> bunu yapıyor —
            ama Türkiye için, Türkçe, TL fiyatla.
          </motion.p>
        </motion.div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════
   WHO USES IT — persona cards with icons
   ═══════════════════════════════════════════════════ */
const personas = [
  {
    icon: IconCamera,
    title: "İçerik Üreticisi",
    text: "Takipçilerine tüm platformlarını tek linkle göster.",
    accent: "bg-pink-50 text-pink-600",
  },
  {
    icon: IconBriefcase,
    title: "Girişimci / Küçük İşletme",
    text: "Ürünlerini ve iletişim bilgilerini tek sayfada topla.",
    accent: "bg-blue-50 text-blue-600",
  },
  {
    icon: IconPencil,
    title: "Freelancer",
    text: "Portfolyon, iletişim formun ve sosyal medyan bir arada.",
    accent: "bg-violet-50 text-violet-600",
  },
  {
    icon: IconShoppingCart,
    title: "E-ticaret Satıcısı",
    text: "Ürünlerini deep link ile paylaş, takipçin uygulamada açsın.",
    accent: "bg-emerald-50 text-emerald-600",
  },
];

function PersonasSection() {
  return (
    <section className="py-24 sm:py-32">
      <div className="mx-auto max-w-5xl px-5 sm:px-6">
        <motion.h2
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          variants={fadeUp}
          className="font-display text-3xl sm:text-4xl font-bold text-zinc-900 text-center mb-16"
        >
          Kimler Kullanıyor?
        </motion.h2>

        <div className="grid gap-6 sm:grid-cols-2">
          {personas.map((p, i) => (
            <motion.div
              key={p.title}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeUp}
              custom={i}
              className="flex items-start gap-5 rounded-2xl border border-zinc-200 bg-white p-6 transition-shadow hover:shadow-md"
            >
              <div className={cn("flex-shrink-0 flex items-center justify-center w-12 h-12 rounded-xl", p.accent.split(" ")[0])}>
                <p.icon className={cn("h-6 w-6", p.accent.split(" ")[1])} />
              </div>
              <div>
                <h3 className="text-base font-bold text-zinc-900">{p.title}</h3>
                <p className="mt-1.5 text-sm text-zinc-500 leading-relaxed">{p.text}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════
   WHY TIKLA — horizontal text blocks, no cards
   ═══════════════════════════════════════════════════ */
const reasons = [
  {
    icon: IconGlobe,
    title: "Türkçe arayüz",
    text: "Ayar yaparken çeviri derdine girme.",
  },
  {
    icon: IconCurrencyLira,
    title: "TL fiyat",
    text: "Dolar kuru düşünme. ₺0'dan başla.",
  },
  {
    icon: IconBolt,
    title: "Deep link",
    text: "Takipçin uygulamaya düşsün, tarayıcıda takılmasın.",
  },
];

function WhyTiklaSection() {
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
          Neden Tıkla?
        </motion.h2>

        <div className="grid gap-10 sm:grid-cols-3">
          {reasons.map((r, i) => (
            <motion.div
              key={r.title}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeUp}
              custom={i}
              className="text-center"
            >
              <div className="mx-auto flex items-center justify-center w-14 h-14 rounded-2xl bg-white border border-zinc-200 shadow-sm mb-4">
                <r.icon className="h-7 w-7 text-brand-600" />
              </div>
              <h3 className="text-lg font-bold text-zinc-900">{r.title}</h3>
              <p className="mt-2 text-sm text-zinc-500 leading-relaxed">{r.text}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════
   HOW TO START — numbered steps
   ═══════════════════════════════════════════════════ */
const steps = [
  { icon: IconUserCheck, title: "Kaydol", text: "tikla.to'ya git, kullanıcı adını seç." },
  { icon: IconDeviceMobile, title: "Düzenle", text: "Linklerini ve profilini düzenle." },
  { icon: IconShare, title: "Paylaş", text: "Bio'na linkini yapıştır, bitti." },
];

function HowToStartSection() {
  return (
    <section className="py-24 sm:py-32">
      <div className="mx-auto max-w-4xl px-5 sm:px-6">
        <motion.h2
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          variants={fadeUp}
          className="font-display text-3xl sm:text-4xl font-bold text-zinc-900 text-center mb-16"
        >
          Nasıl Başlarım?
        </motion.h2>

        <div className="relative">
          {/* Vertical line */}
          <div className="hidden sm:block absolute left-1/2 top-0 bottom-0 w-px bg-zinc-200 -translate-x-1/2" />

          <div className="space-y-12 sm:space-y-16">
            {steps.map((step, i) => {
              const isLeft = i % 2 === 0;
              return (
                <motion.div
                  key={step.title}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  variants={fadeUp}
                  custom={i}
                  className={cn(
                    "relative flex flex-col items-center text-center",
                    "sm:flex-row sm:text-left sm:items-start",
                    isLeft ? "sm:flex-row" : "sm:flex-row-reverse"
                  )}
                >
                  {/* Number badge - center on desktop */}
                  <div className="sm:absolute sm:left-1/2 sm:-translate-x-1/2 z-10 flex items-center justify-center w-10 h-10 rounded-full bg-brand-600 text-white text-sm font-bold shadow-md mb-4 sm:mb-0">
                    {i + 1}
                  </div>

                  {/* Content */}
                  <div className={cn("sm:w-[calc(50%-2rem)]", isLeft ? "sm:pr-4 sm:text-right" : "sm:pl-4")}>
                    <div className={cn("inline-flex items-center justify-center w-12 h-12 rounded-xl bg-brand-50 mb-3", isLeft ? "sm:ml-auto" : "")}>
                      <step.icon className="h-6 w-6 text-brand-600" />
                    </div>
                    <h3 className="text-lg font-bold text-zinc-900">{step.title}</h3>
                    <p className="mt-1 text-sm text-zinc-500">{step.text}</p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════
   FINAL CTA
   ═══════════════════════════════════════════════════ */
function FinalCTASection() {
  return (
    <section className="relative py-24 sm:py-32 bg-gradient-to-br from-brand-600 via-brand-700 to-indigo-800 overflow-hidden">
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:48px_48px]" />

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
            Bio sayfanı oluşturmaya hazır mısın?
          </motion.h2>

          <motion.div variants={fadeUp} custom={1} className="mt-8 flex justify-center">
            <ClaimLinkInput />
          </motion.div>

          <motion.div
            variants={fadeUp}
            custom={2}
            className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-sm text-brand-200"
          >
            <span>Ücretsiz</span>
            <span className="text-brand-400">·</span>
            <span>30 saniyede hazır</span>
            <span className="text-brand-400">·</span>
            <span>Kredi kartı gerekmez</span>
          </motion.div>

          <motion.p variants={fadeUp} custom={3} className="mt-6 text-xs text-brand-300">
            500+ içerik üreticisi · Türkiye&apos;de üretildi
          </motion.p>
        </motion.div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════
   PAGE
   ═══════════════════════════════════════════════════ */
export default function NedirLandingPage() {
  return (
    <>
      <HeroSection />
      <WhatIsBioLinkSection />
      <PersonasSection />
      <WhyTiklaSection />
      <HowToStartSection />
      <FinalCTASection />
    </>
  );
}
