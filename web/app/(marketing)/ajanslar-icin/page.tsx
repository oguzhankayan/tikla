"use client";

import { motion } from "framer-motion";
import {
  IconUsers,
  IconChartBar,
  IconBolt,
  IconCurrencyLira,
  IconPalette,
  IconArrowRight,
  IconBuilding,
  IconCheck,
} from "@tabler/icons-react";
import { SignUpButton } from "@clerk/nextjs";
import { useMarketingAuth } from "../marketing-shell";
import { ClaimLinkInput } from "../claim-link-input";
import { Button } from "@/components/ui/button";
import Link from "next/link";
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
   HERO — professional, dark intro
   ═══════════════════════════════════════════════════ */
function HeroSection() {
  const isSignedIn = useMarketingAuth();

  return (
    <section className="relative min-h-[90vh] flex items-center bg-zinc-950 overflow-hidden">
      {/* Abstract geometric accent */}
      <div className="absolute top-20 right-10 w-72 h-72 rounded-full border border-brand-500/10 opacity-40" />
      <div className="absolute bottom-20 left-10 w-48 h-48 rounded-full border border-brand-500/5 opacity-30" />
      <div className="absolute top-1/2 right-[15%] w-96 h-96 bg-brand-600/5 rounded-full blur-[100px]" />

      <div className="relative mx-auto max-w-6xl px-5 sm:px-6 py-32 sm:py-40">
        <motion.div
          initial="hidden"
          animate="visible"
          variants={stagger}
          className="max-w-2xl"
        >
          <motion.div
            variants={fadeUp}
            custom={0}
            className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 mb-6"
          >
            <IconBuilding className="h-4 w-4 text-brand-400" />
            <span className="text-sm font-medium text-zinc-400">Ajanslar ve markalar için</span>
          </motion.div>

          <motion.h1
            variants={fadeUp}
            custom={1}
            className="font-display text-[2.5rem] sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.08]"
          >
            Müşterilerinizin bio sayfalarını{" "}
            <span className="text-brand-400">tek panelden</span>{" "}
            yönetin
          </motion.h1>

          <motion.p
            variants={fadeUp}
            custom={2}
            className="mt-6 text-lg text-zinc-400 leading-relaxed max-w-lg"
          >
            Birden fazla marka, tek dashboard. Deep link desteği
            ve e-ticaret entegrasyonu dahil.
          </motion.p>

          <motion.div variants={fadeUp} custom={3} className="mt-10 flex flex-col sm:flex-row gap-4">
            <ClaimLinkInput />
          </motion.div>
          <motion.p variants={fadeUp} custom={4} className="mt-3 text-sm text-zinc-500">
            İşletme planı ₺199/ay · 14 gün ücretsiz deneme
          </motion.p>
        </motion.div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════
   AGENCY PROBLEMS — left border accent cards
   ═══════════════════════════════════════════════════ */
const problems = [
  {
    number: "01",
    title: "Çoklu hesap kabusu",
    text: "Her müşteri ayrı platform, ayrı giriş, ayrı fatura. Yönetmesi zor, ölçeklendirmesi imkansız.",
  },
  {
    number: "02",
    title: "Performans kaybı",
    text: "Müşteriniz e-ticaret affiliate yapıyor ama bio link aracı deep link desteklemiyor. Dönüşüm kaybediyorsunuz.",
  },
  {
    number: "03",
    title: "Dağınık raporlama",
    text: "Raporlama için 3 ayrı araca girip screenshot alıyorsunuz. Zaman ve müşteri güveni kaybediyorsunuz.",
  },
];

function ProblemsSection() {
  return (
    <section className="py-24 sm:py-32">
      <div className="mx-auto max-w-5xl px-5 sm:px-6">
        <motion.h2
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          variants={fadeUp}
          className="font-display text-3xl sm:text-4xl font-bold text-zinc-900 text-center"
        >
          Her müşteri için ayrı hesap mı açıyorsunuz?
        </motion.h2>

        <div className="mt-16 grid gap-6 sm:grid-cols-3">
          {problems.map((p, i) => (
            <motion.div
              key={p.number}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeUp}
              custom={i}
              className="relative rounded-2xl border border-zinc-200 p-6 pl-8 bg-white"
            >
              <div className="absolute left-0 top-6 bottom-6 w-1 rounded-full bg-brand-500" />
              <span className="text-xs font-bold text-brand-600 tracking-wider">{p.number}</span>
              <h3 className="mt-2 text-lg font-bold text-zinc-900">{p.title}</h3>
              <p className="mt-2 text-sm text-zinc-500 leading-relaxed">{p.text}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════
   AGENCY FEATURES — 2x2 grid with large icons
   ═══════════════════════════════════════════════════ */
const agencyFeatures = [
  {
    icon: IconUsers,
    title: "Çoklu hesap yönetimi",
    description: "Tek panelden tüm müşterilerinizin bio sayfalarını yönetin. Her hesap izole, yönetim tek yerden.",
  },
  {
    icon: IconPalette,
    title: "Marka uyumlu tasarım",
    description: "Her müşteri için farklı tema, renk ve font. Profesyonel görünüm, ajans kalitesi.",
  },
  {
    icon: IconBolt,
    title: "Deep link + e-ticaret",
    description: "Müşterilerinizin ürünleri uygulamada açılsın. Affiliate komisyonları artsın.",
  },
  {
    icon: IconChartBar,
    title: "Birleşik analytics",
    description: "Tüm müşterilerinizin performansını tek ekrandan takip edin. Rapor oluşturma kolaylaşsın.",
  },
];

function AgencyFeaturesSection() {
  return (
    <section className="py-24 sm:py-32 bg-zinc-50">
      <div className="mx-auto max-w-5xl px-5 sm:px-6">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          variants={fadeUp}
          className="text-center mb-16"
        >
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-zinc-900">
            Ajansınız için tasarlandı
          </h2>
        </motion.div>

        <div className="grid gap-6 sm:grid-cols-2">
          {agencyFeatures.map((f, i) => (
            <motion.div
              key={f.title}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeUp}
              custom={i}
              className="group flex gap-5 rounded-2xl border border-zinc-200 bg-white p-7 transition-shadow hover:shadow-md"
            >
              <div className="flex-shrink-0 flex items-center justify-center w-12 h-12 rounded-xl bg-brand-50 group-hover:bg-brand-100 transition-colors">
                <f.icon className="h-6 w-6 text-brand-600" />
              </div>
              <div>
                <h3 className="text-base font-bold text-zinc-900">{f.title}</h3>
                <p className="mt-1.5 text-sm text-zinc-500 leading-relaxed">{f.description}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════
   PRICING HIGHLIGHT
   ═══════════════════════════════════════════════════ */
const planFeatures = [
  "Sınırsız müşteri sayfası",
  "Deep link desteği",
  "Gelişmiş analytics (365 gün)",
  "Ajans modu — tek panelden yönet",
  "Öncelikli destek",
  "Marka kaldırma",
];

function PricingSection() {
  const isSignedIn = useMarketingAuth();

  return (
    <section className="py-24 sm:py-32">
      <div className="mx-auto max-w-xl px-5 sm:px-6">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          variants={stagger}
          className="rounded-3xl border-2 border-brand-200 bg-white p-8 sm:p-10 shadow-lg shadow-brand-100/30"
        >
          <motion.div variants={fadeUp} custom={0} className="text-center">
            <span className="inline-block text-xs font-bold uppercase tracking-wider text-brand-600 bg-brand-50 px-3 py-1 rounded-full">
              İşletme Planı
            </span>
            <div className="mt-4 flex items-baseline justify-center gap-1">
              <span className="font-display text-5xl font-extrabold text-zinc-900">₺199</span>
              <span className="text-zinc-400">/ay</span>
            </div>
            <p className="mt-2 text-sm text-zinc-400">14 gün ücretsiz deneme dahil</p>
          </motion.div>

          <motion.ul variants={fadeUp} custom={1} className="mt-8 space-y-3">
            {planFeatures.map((f) => (
              <li key={f} className="flex items-center gap-3 text-sm text-zinc-700">
                <IconCheck className="h-4 w-4 text-brand-500 flex-shrink-0" />
                {f}
              </li>
            ))}
          </motion.ul>

          <motion.div variants={fadeUp} custom={2} className="mt-8">
            {isSignedIn ? (
              <Link href="/dashboard/billing" className="block">
                <Button variant="accent" size="lg" className="w-full rounded-2xl py-6 text-base font-bold">
                  İşletme Planına Geç <IconArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
            ) : (
              <SignUpButton mode="modal">
                <Button variant="accent" size="lg" className="w-full rounded-2xl py-6 text-base font-bold">
                  Ücretsiz Dene <IconArrowRight className="ml-2 h-5 w-5" />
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
   FINAL CTA
   ═══════════════════════════════════════════════════ */
function FinalCTASection() {
  const isSignedIn = useMarketingAuth();

  return (
    <section className="py-24 sm:py-32 bg-zinc-950">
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
            Müşterilerinize daha iyi bir deneyim sunmaya hazır mısınız?
          </motion.h2>
          <motion.div variants={fadeUp} custom={1} className="mt-8 flex justify-center">
            {isSignedIn ? (
              <Link href="/dashboard/my-tiklam">
                <Button size="lg" className="rounded-2xl bg-brand-500 text-white font-bold px-8 py-6 text-base hover:bg-brand-600 shadow-lg shadow-brand-500/30">
                  Panele Git <IconArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
            ) : (
              <SignUpButton mode="modal">
                <Button size="lg" className="rounded-2xl bg-brand-500 text-white font-bold px-8 py-6 text-base hover:bg-brand-600 shadow-lg shadow-brand-500/30">
                  Ücretsiz Başla <IconArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </SignUpButton>
            )}
          </motion.div>
          <motion.p variants={fadeUp} custom={2} className="mt-4 text-sm text-zinc-500">
            14 gün ücretsiz · Kredi kartı gerekmez
          </motion.p>
        </motion.div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════
   PAGE
   ═══════════════════════════════════════════════════ */
export default function AgencyLandingPage() {
  return (
    <>
      <HeroSection />
      <ProblemsSection />
      <AgencyFeaturesSection />
      <PricingSection />
      <FinalCTASection />
    </>
  );
}
