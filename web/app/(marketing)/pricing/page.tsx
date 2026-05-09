"use client";

import { useState } from "react";
import Link from "next/link";
import { SignUpButton } from "@clerk/nextjs";
import { useMarketingAuth } from "../marketing-shell";
import { motion, AnimatePresence } from "framer-motion";
import {
  IconCheck,
  IconX,
  IconArrowRight,
  IconBolt,
  IconCrown,
  IconBuilding,
  IconChevronDown,
  IconHelpCircle,
  IconLink,
  IconChartBar,
  IconPalette,
  IconGlobe,
  IconQrcode,
  IconShield,
  IconUsers,
  IconCode,
  IconHeadphones,
} from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

/* ─── Animation variants ─── */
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

type BillingCycle = "monthly" | "yearly";

/* ─── Plan data ─── */
interface Plan {
  id: string;
  name: string;
  description: string;
  price: { monthly: number; yearly: number };
  icon: React.ElementType;
  highlighted: boolean;
  cta: string;
  badge?: string;
  features: string[];
}

const plans: Plan[] = [
  {
    id: "free",
    name: "Ücretsiz",
    description: "Başlamak için ideal",
    price: { monthly: 0, yearly: 0 },
    icon: IconBolt,
    highlighted: false,
    cta: "Hemen Başla",
    features: [
      "1 sayfa (tikla.to/kullaniciad)",
      "Sınırsız link",
      "3 tema",
      "7 günlük analitik",
      "Tıkla watermark",
    ],
  },
  {
    id: "pro",
    name: "Pro",
    description: "Dönüşümlerini artırmak isteyen içerik üreticileri için",
    price: { monthly: 79, yearly: 756 },
    icon: IconCrown,
    highlighted: true,
    cta: "Pro Al",
    badge: "En Popüler",
    features: [
      "3 sayfa (1 ana + 2 ek)",
      "Deep link desteği",
      "Tüm temalar",
      "90 günlük analitik",
      "Marka kaldırma",
      "Özel fontlar",
      "QR kod özelleştirme",
      "Ajansa katılma (davet ile)",
      "Öncelikli destek",
    ],
  },
  {
    id: "business",
    name: "İşletme",
    description: "Ajanslar ve birden fazla hesabı yöneten ekipler için",
    price: { monthly: 199, yearly: 1908 },
    icon: IconBuilding,
    highlighted: false,
    cta: "İşletme Al",
    features: [
      "Pro'daki her şey",
      "365 günlük analitik",
      "Özel CSS",
      "Ajans modu",
      "Çoklu profil yönetimi",
      "API erişimi",
      "Ekip yönetimi",
    ],
  },
];

/* ─── Feature comparison table data ─── */
interface ComparisonCategory {
  name: string;
  icon: React.ElementType;
  features: {
    name: string;
    tooltip?: string;
    free: string | boolean;
    pro: string | boolean;
    business: string | boolean;
  }[];
}

const comparisonData: ComparisonCategory[] = [
  {
    name: "Link Yönetimi",
    icon: IconLink,
    features: [
      { name: "Link sayısı", free: "Sınırsız", pro: "Sınırsız", business: "Sınırsız" },
      { name: "Sayfa sayısı", tooltip: "tikla.to/istediginiz-url formatında özel sayfalar oluşturun", free: "1", pro: "3", business: "3" },
      { name: "Özel sayfa URL'si", tooltip: "tikla.to/istediginiz-url formatında özel URL", free: false, pro: true, business: true },
      { name: "Zamanlı linkler", free: false, pro: true, business: true },
      { name: "Sabitlenmiş linkler", free: true, pro: true, business: true },
      { name: "Etkinlik kartları", free: true, pro: true, business: true },
      { name: "Müzik linkleri", free: true, pro: true, business: true },
      { name: "Harita kartları", free: true, pro: true, business: true },
      { name: "E-posta toplama formu", tooltip: "Profil sayfanızda e-posta bülteni abonelik formu gösterin", free: false, pro: true, business: true },
      { name: "Abone yönetimi & CSV export", free: false, pro: true, business: true },
    ],
  },
  {
    name: "Deep Link",
    icon: IconBolt,
    features: [
      { name: "Uygulama içi tarayıcı bypass", tooltip: "Linkler doğrudan Instagram, TikTok, YouTube gibi uygulamalarda açılır", free: true, pro: true, business: true },
      { name: "Standalone deep link URL", tooltip: "Herhangi bir URL için kısa deep link oluşturun", free: true, pro: true, business: true },
      { name: "Android Intent desteği", free: true, pro: true, business: true },
      { name: "iOS bounce page", free: true, pro: true, business: true },
      { name: "Deep link analitiği", free: true, pro: true, business: true },
      { name: "Otomatik UTM takibi", tooltip: "Tüm linklere otomatik UTM parametreleri eklenir — Google Analytics'te tikla.to trafiğini takip edin", free: false, pro: true, business: true },
    ],
  },
  {
    name: "Görünüm & Temalar",
    icon: IconPalette,
    features: [
      { name: "Kullanılabilir tema", free: "3", pro: "Tümü", business: "Tümü" },
      { name: "Özel renkler", free: true, pro: true, business: true },
      { name: "Özel fontlar", free: false, pro: true, business: true },
      { name: "Hero layout", free: false, pro: true, business: true },
      { name: "Profil videosu", free: false, pro: true, business: true },
      { name: "Özel CSS", tooltip: "Tam kontrol için kendi CSS kodunuzu yazın", free: false, pro: false, business: true },
    ],
  },
  {
    name: "Analitik",
    icon: IconChartBar,
    features: [
      { name: "Veri saklama süresi", free: "7 gün", pro: "90 gün", business: "365 gün" },
      { name: "Tıklama takibi", free: true, pro: true, business: true },
      { name: "Ziyaretçi sayısı", free: true, pro: true, business: true },
      { name: "Coğrafi analitik", free: false, pro: true, business: true },
      { name: "Cihaz dağılımı", free: false, pro: true, business: true },
      { name: "Referans kaynakları", free: false, pro: true, business: true },
    ],
  },
  {
    name: "QR Kod",
    icon: IconQrcode,
    features: [
      { name: "QR kod oluşturma", free: true, pro: true, business: true },
      { name: "QR kod özelleştirme", tooltip: "Logo, renk ve stil özelleştirme", free: false, pro: true, business: true },
      { name: "QR kod analitiği", free: false, pro: true, business: true },
    ],
  },
  {
    name: "Marka & SEO",
    icon: IconGlobe,
    features: [
      { name: "tikla.to/username URL", free: true, pro: true, business: true },
      { name: "Tıkla markasını kaldır", free: false, pro: true, business: true },
      { name: "SEO özelleştirme", free: false, pro: true, business: true },
      { name: "OG Image özelleştirme", free: false, pro: true, business: true },
    ],
  },
  {
    name: "Ekip & Ajans",
    icon: IconUsers,
    features: [
      { name: "Ajans oluşturma", tooltip: "Birden fazla müşteri profilini tek panelden yönetin", free: false, pro: false, business: true },
      { name: "Ajansa katılma", tooltip: "Davet ile bir ajansın üyesi olun", free: false, pro: true, business: true },
      { name: "Ekip üyeleri", free: false, pro: false, business: "30'a kadar" },
      { name: "Toplu link yönetimi", free: false, pro: false, business: true },
    ],
  },
  {
    name: "Destek & Entegrasyon",
    icon: IconHeadphones,
    features: [
      { name: "E-posta destek", free: true, pro: true, business: true },
      { name: "Öncelikli destek", free: false, pro: true, business: true },
      { name: "API erişimi", free: false, pro: false, business: true },
      { name: "Webhook desteği", free: false, pro: false, business: true },
      { name: "İletişim formu widget", free: true, pro: true, business: true },
    ],
  },
];

/* ─── Plan Card ─── */
function PlanCard({ plan, index, cycle }: { plan: Plan; index: number; cycle: BillingCycle }) {
  const isSignedIn = useMarketingAuth();
  const Icon = plan.icon;
  const isFree = plan.price.monthly === 0;
  const monthlyPrice = plan.price.monthly;
  const yearlyMonthly = !isFree ? Math.round(plan.price.yearly / 12) : 0;
  const displayPrice = cycle === "yearly" && !isFree ? yearlyMonthly : monthlyPrice;

  return (
    <motion.div variants={fadeUp} custom={index} className="flex flex-col">
      <div
        className={cn(
          "relative flex w-full flex-1 flex-col rounded-2xl border p-1 transition-all duration-300",
          plan.highlighted
            ? "border-transparent bg-gradient-to-b from-brand-600 to-brand-500 shadow-lg shadow-brand-500/20"
            : "border-transparent hover:border-zinc-200/50"
        )}
      >
        {plan.badge && (
          <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 z-10">
            <Badge className="bg-lime-400 text-zinc-900 border-0 px-3 py-1 text-xs font-bold shadow-md">
              {plan.badge}
            </Badge>
          </div>
        )}

        <Card className={cn("flex h-full flex-col p-6 sm:p-8 transition-shadow duration-300", plan.highlighted ? "shadow-xl" : "hover:shadow-lg")}>
          {/* Header */}
          <div className="flex items-center gap-3">
            <div className={cn(
              "flex h-10 w-10 items-center justify-center rounded-xl",
              plan.highlighted ? "bg-gradient-to-br from-brand-600 to-brand-500" : "bg-zinc-800"
            )}>
              <Icon className={cn("h-5 w-5", plan.highlighted ? "text-white" : "text-zinc-400")} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">{plan.name}</h2>
              <p className="text-xs text-zinc-500">{plan.description}</p>
            </div>
          </div>

          {/* Pricing */}
          <div className="mt-6">
            <div className="flex items-baseline gap-1">
              <span className="text-4xl font-extrabold text-white">
                {isFree ? "₺0" : `₺${displayPrice}`}
              </span>
              {!isFree && <span className="text-sm text-zinc-400">/ay</span>}
              {/* Yearly savings badge shown only in monthly view */}
              {cycle === "monthly" && !isFree && (
                <span className="ml-2 inline-flex items-center rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-400">
                  Yıllık alırsan ₺{yearlyMonthly}/ay
                </span>
              )}
            </div>
            {cycle === "yearly" && !isFree && (
              <p className="mt-1 text-xs text-zinc-500">
                ₺{plan.price.yearly}/yıl olarak faturalandırılır
              </p>
            )}
          </div>

          {/* CTA */}
          <div className="mt-6">
            {isSignedIn ? (
              <Link href="/dashboard/billing">
                <Button variant={plan.highlighted ? "accent" : "secondary"} size="md" className="w-full">
                  {plan.cta}
                  <IconArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            ) : (
              <SignUpButton mode="modal">
                <Button variant={plan.highlighted ? "accent" : "secondary"} size="md" className="w-full">
                  {plan.cta}
                  <IconArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </SignUpButton>
            )}
            {/* Trust text under CTAs */}
            {!isFree && (
              <p className="mt-2 text-center text-[11px] text-zinc-500">
                14 gün deneme · İstediğinde iptal
              </p>
            )}
            {isFree && (
              <p className="mt-2 text-center text-[11px] text-zinc-500">
                Hemen başla
              </p>
            )}
          </div>

          {/* Divider */}
          <div className="my-6 h-px bg-white/10" />

          {/* Features */}
          <ul className="flex-1 space-y-3">
            {plan.features.map((feature) => (
              <li key={feature} className="flex items-start gap-3">
                <div className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/15">
                  <IconCheck className="h-3 w-3 text-emerald-400" />
                </div>
                <span className="text-sm text-zinc-300">{feature}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </motion.div>
  );
}

/* ─── Shared cell renderer ─── */
function renderCell(value: string | boolean) {
  if (typeof value === "boolean") {
    return value ? (
      <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-500/15">
        <IconCheck className="h-3.5 w-3.5 text-emerald-400" />
      </div>
    ) : (
      <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-zinc-200">
        <IconX className="h-3.5 w-3.5 text-zinc-400" />
      </div>
    );
  }
  return <span className="text-sm text-zinc-500 font-medium">{value}</span>;
}

/* ─── Mobile comparison: plan tabs + feature list ─── */
const mobilePlanKeys: Array<"free" | "pro" | "business"> = ["free", "pro", "business"];
const mobilePlanLabels = ["Ücretsiz", "Pro", "İşletme"];

function MobileComparison() {
  const [activePlan, setActivePlan] = useState<"free" | "pro" | "business">("free");
  const [openCategories, setOpenCategories] = useState<Set<string>>(new Set(["Link Yönetimi"]));

  const toggleCategory = (name: string) => {
    setOpenCategories((prev) => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });
  };

  return (
    <div>
      {/* Plan selector tabs */}
      <div className="flex rounded-xl border border-zinc-200 bg-zinc-50 p-1 mb-6">
        {mobilePlanKeys.map((key, i) => (
          <button
            key={key}
            onClick={() => setActivePlan(key)}
            className={cn(
              "flex-1 rounded-lg py-2 text-xs font-semibold transition-all",
              activePlan === key
                ? key === "pro"
                  ? "bg-brand-600 text-white shadow-sm"
                  : "bg-white text-zinc-900 shadow-sm"
                : "text-zinc-500"
            )}
          >
            {mobilePlanLabels[i]}
          </button>
        ))}
      </div>

      {/* Feature categories */}
      <div className="divide-y divide-zinc-100 rounded-2xl border border-zinc-200 overflow-hidden">
        {comparisonData.map((category) => {
          const isOpen = openCategories.has(category.name);
          const CategoryIcon = category.icon;

          return (
            <div key={category.name}>
              <button
                onClick={() => toggleCategory(category.name)}
                className="flex w-full items-center justify-between bg-zinc-50/50 px-4 py-3.5 hover:bg-zinc-50 transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-zinc-100">
                    <CategoryIcon className="h-3.5 w-3.5 text-zinc-600" />
                  </div>
                  <span className="text-sm font-semibold text-zinc-900">{category.name}</span>
                </div>
                <motion.div animate={{ rotate: isOpen ? 180 : 0 }} transition={{ duration: 0.2 }}>
                  <IconChevronDown className="h-4 w-4 text-zinc-400" />
                </motion.div>
              </button>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: "auto" }}
                    exit={{ height: 0 }}
                    transition={{ duration: 0.2, ease: "easeInOut" }}
                    className="overflow-hidden"
                  >
                    {category.features.map((feature, fi) => (
                      <div
                        key={feature.name}
                        className={cn(
                          "flex items-center justify-between gap-3 px-4 py-3",
                          fi % 2 === 0 ? "bg-white" : "bg-zinc-50/40"
                        )}
                      >
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="text-sm text-zinc-700 leading-snug">{feature.name}</span>
                          {feature.tooltip && (
                            <span className="group relative">
                              <button
                                type="button"
                                aria-label={feature.tooltip}
                                className="inline-flex items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                              >
                                <IconHelpCircle className="h-3.5 w-3.5 shrink-0 text-zinc-400" />
                              </button>
                              <span role="tooltip" className="absolute bottom-full left-0 mb-2 w-56 rounded-lg bg-zinc-900 px-3 py-2 text-xs text-zinc-300 shadow-xl opacity-0 pointer-events-none group-hover:opacity-100 group-focus-within:opacity-100 group-focus-within:pointer-events-auto transition-opacity z-30">
                                {feature.tooltip}
                                <span className="absolute top-full left-4 border-4 border-transparent border-t-zinc-900" />
                              </span>
                            </span>
                          )}
                        </div>
                        <div className="shrink-0">{renderCell(feature[activePlan])}</div>
                      </div>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ─── Desktop comparison table (accordion grid) ─── */
function DesktopComparison() {
  const [openCategories, setOpenCategories] = useState<Set<string>>(new Set(["Link Yönetimi", "Deep Link"]));

  const toggleCategory = (name: string) => {
    setOpenCategories((prev) => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });
  };

  return (
    <div className="overflow-x-auto">
      <div className="min-w-[600px]">
        {/* Table header */}
        <div className="sticky top-[72px] z-20 bg-white/95 backdrop-blur-md border-b border-zinc-200 rounded-t-2xl">
          <div className="grid grid-cols-[1fr_repeat(3,minmax(80px,140px))] gap-2 px-4 py-4">
            <div />
            {["Ücretsiz", "Pro", "İşletme"].map((name, i) => (
              <div key={name} className="text-center">
                <span className={cn(
                  "text-xs font-bold uppercase tracking-wider",
                  i === 1 ? "text-brand-600" : "text-zinc-500"
                )}>
                  {name}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Accordion categories */}
        <div className="border border-zinc-200 rounded-b-2xl overflow-hidden divide-y divide-zinc-100">
          {comparisonData.map((category) => {
            const isOpen = openCategories.has(category.name);
            const CategoryIcon = category.icon;

            return (
              <div key={category.name}>
                <button
                  onClick={() => toggleCategory(category.name)}
                  className="flex w-full items-center justify-between px-4 py-4 bg-zinc-50/50 hover:bg-zinc-50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-100">
                      <CategoryIcon className="h-4 w-4 text-zinc-600" />
                    </div>
                    <span className="text-sm font-semibold text-zinc-900">{category.name}</span>
                    <span className="text-xs text-zinc-400">({category.features.length})</span>
                  </div>
                  <motion.div animate={{ rotate: isOpen ? 180 : 0 }} transition={{ duration: 0.2 }}>
                    <IconChevronDown className="h-4 w-4 text-zinc-400" />
                  </motion.div>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: "auto" }}
                      exit={{ height: 0 }}
                      transition={{ duration: 0.25, ease: "easeInOut" }}
                      className="overflow-hidden"
                    >
                      {category.features.map((feature, fi) => (
                        <div
                          key={feature.name}
                          className={cn(
                            "grid grid-cols-[1fr_repeat(3,minmax(80px,140px))] gap-2 px-4 py-3 items-center",
                            fi % 2 === 0 ? "bg-white" : "bg-zinc-50/30"
                          )}
                        >
                          <div className="flex items-center gap-2">
                            <span className="text-sm text-zinc-700">{feature.name}</span>
                            {feature.tooltip && (
                              <div className="group relative">
                                <button
                                  type="button"
                                  aria-label={feature.tooltip}
                                  className="inline-flex items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                                >
                                  <IconHelpCircle className="h-3.5 w-3.5 text-zinc-400 cursor-help" />
                                </button>
                                <div role="tooltip" className="absolute bottom-full left-0 mb-2 w-56 rounded-lg bg-zinc-900 px-3 py-2 text-xs text-zinc-300 shadow-xl opacity-0 pointer-events-none group-hover:opacity-100 group-focus-within:opacity-100 group-focus-within:pointer-events-auto transition-opacity z-30">
                                  {feature.tooltip}
                                  <div className="absolute top-full left-4 border-4 border-transparent border-t-zinc-900" />
                                </div>
                              </div>
                            )}
                          </div>
                          <div className="flex justify-center items-center">{renderCell(feature.free)}</div>
                          <div className="flex justify-center items-center">{renderCell(feature.pro)}</div>
                          <div className="flex justify-center items-center">{renderCell(feature.business)}</div>
                        </div>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ─── Comparison Table wrapper ─── */
function ComparisonTable() {
  return (
    <section className="py-24 sm:py-32 bg-gradient-to-b from-white via-zinc-50/50 to-white">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          variants={stagger}
          className="text-center mb-14"
        >
          <motion.div variants={fadeUp} custom={0} className="flex justify-center mb-5">
            <span className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white/80 backdrop-blur-sm px-4 py-2 text-sm text-zinc-600 shadow-sm font-medium">
              <IconChartBar className="h-4 w-4 text-brand-500" />
              Plan Karşılaştırma
            </span>
          </motion.div>
          <motion.h2 variants={fadeUp} custom={1} className="font-display text-3xl font-black tracking-tight text-zinc-900 sm:text-4xl">
            Detaylı karşılaştırma
          </motion.h2>
          <motion.p variants={fadeUp} custom={2} className="mt-4 text-lg text-zinc-500">
            Tüm özellikleri plan bazında karşılaştırın
          </motion.p>
        </motion.div>

        {/* Mobile: plan tabs + feature list */}
        <div className="sm:hidden">
          <MobileComparison />
        </div>

        {/* Desktop: accordion grid table */}
        <div className="hidden sm:block">
          <DesktopComparison />
        </div>
      </div>
    </section>
  );
}

/* ─── FAQ ─── */
import FAQComponent from "@/components/FAQ";
import FAQSchema from "@/components/FAQSchema";

function FAQSection() {
  return (
    <section className="py-24 sm:py-32 bg-gradient-to-b from-zinc-50 to-white">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          variants={stagger}
          className="text-center mb-14"
        >
          <motion.div variants={fadeUp} custom={0} className="flex justify-center mb-5">
            <span className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white/80 backdrop-blur-sm px-4 py-2 text-sm text-zinc-600 shadow-sm font-medium">
              <IconHelpCircle className="h-4 w-4 text-brand-500" />
              SSS
            </span>
          </motion.div>
          <motion.h2
            variants={fadeUp}
            custom={1}
            className="font-display text-3xl font-black tracking-tight text-zinc-900 sm:text-4xl"
          >
            Sıkça sorulan sorular
          </motion.h2>
          <motion.p
            variants={fadeUp}
            custom={2}
            className="mt-4 text-lg text-zinc-500"
          >
            Fiyatlandırma hakkında bilmeniz gereken her şey.
          </motion.p>
        </motion.div>

        <FAQComponent page="pricing" />
      </div>
      <FAQSchema page="pricing" />
    </section>
  );
}

/* ─── Enterprise Banner ─── */
function EnterpriseBanner() {
  return (
    <section className="py-20">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="rounded-2xl bg-zinc-950 p-10 sm:p-14"
        >
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
            <div>
              <Badge className="bg-brand-500/10 text-brand-400 border border-brand-500/20 px-3 py-1 mb-5">
                Enterprise
              </Badge>
              <h3 className="font-display text-2xl font-black text-white sm:text-3xl">
                Daha büyük ihtiyaçlarınız mı var?
              </h3>
              <p className="mt-4 text-zinc-400 leading-relaxed max-w-md">
                Kurumsal ihtiyaçlarınız için özel fiyatlandırma, SLA garantisi, özel entegrasyonlar ve
                dedike hesap yöneticisi ile Enterprise planımız hakkında konuşalım.
              </p>
              <div className="mt-8 flex items-center gap-4">
                <Link href="/contact">
                  <Button variant="accent" size="md" className="shadow-lg shadow-brand-500/25 hover:shadow-xl hover:shadow-brand-500/30 transition-all">
                    Demo Talep Et
                    <IconArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
                <Link href="mailto:enterprise@tikla.to" className="text-sm font-medium text-zinc-400 hover:text-white transition-colors">
                  enterprise@tikla.to
                </Link>
              </div>
            </div>
            <div className="hidden lg:flex justify-end">
              <div className="grid grid-cols-2 gap-4">
                {[
                  { icon: IconShield, label: "SLA Garantisi" },
                  { icon: IconUsers, label: "Dedike Yönetici" },
                  { icon: IconCode, label: "Özel API" },
                  { icon: IconGlobe, label: "Beyaz Etiket" },
                ].map((item) => (
                  <div key={item.label} className="rounded-2xl border border-white/[0.08] bg-gradient-to-b from-white/[0.06] to-white/[0.02] p-5 text-center hover:border-white/[0.12] transition-colors">
                    <item.icon className="h-6 w-6 text-brand-400 mx-auto mb-2.5" />
                    <p className="text-xs font-medium text-zinc-300">{item.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

/* ─── Bottom CTA ─── */
function BottomCTA() {
  const isSignedIn = useMarketingAuth();

  return (
    <section className="py-20 sm:py-24 border-t border-zinc-100">
      <div className="mx-auto max-w-2xl px-4 sm:px-6 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4 }}
        >
          <h2 className="font-display text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl">
            Hâlâ soruların mı var?
          </h2>
          <p className="mx-auto mt-3 max-w-md text-base text-zinc-500">
            Ekibimiz sana en uygun planı bulmana yardımcı olmak için burada.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            {isSignedIn ? (
              <Link href="/dashboard/my-tiklam">
                <Button variant="primary" size="lg">
                  Panele Git
                  <IconArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            ) : (
              <SignUpButton mode="modal">
                <Button variant="primary" size="lg">
                  Hemen Başla
                  <IconArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </SignUpButton>
            )}
            <Link href="/contact">
              <Button
                variant="secondary"
                size="lg"
                className="border-zinc-200 text-zinc-700 hover:text-zinc-900 hover:border-zinc-300 bg-white hover:bg-zinc-50"
              >
                Destek ile İletişime Geç
              </Button>
            </Link>
          </div>
          <div className="mt-6 flex items-center justify-center gap-5 text-sm text-zinc-400">
            <span>14 gün deneme</span>
            <span className="h-3.5 w-px bg-zinc-200" />
            <span>İstediğinde iptal</span>
            <span className="h-3.5 w-px bg-zinc-200" />
            <span>Hemen başla</span>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

/* ─── Page ─── */
export default function PricingPage() {
  const [cycle, setCycle] = useState<BillingCycle>("monthly");

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden pt-32 pb-20 sm:pt-40 sm:pb-24">
        <div className="absolute inset-0 bg-gradient-to-b from-brand-50/40 to-white" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={stagger}
            className="text-center"
          >
            <motion.div variants={fadeUp} className="flex justify-center mb-10">
              <span className="inline-flex items-center gap-2.5 rounded-full border border-lime-300/60 bg-white/90 backdrop-blur-sm px-5 py-2.5 text-sm text-zinc-600 shadow-sm">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-lime-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-lime-500" />
                </span>
                <span className="font-medium">Basit &amp; Şeffaf</span>
              </span>
            </motion.div>

            <motion.h1
              variants={fadeUp}
              custom={1}
              className="font-display text-4xl font-black tracking-tight text-zinc-900 sm:text-5xl lg:text-6xl lg:leading-[1.08]"
            >
              Seninle büyüyen planlar.
            </motion.h1>

            <motion.p
              variants={fadeUp}
              custom={2}
              className="mx-auto mt-6 max-w-2xl text-lg text-zinc-500 sm:text-xl leading-relaxed"
            >
              İhtiyacına uygun olanı seç, 14 gün dene.
            </motion.p>

            {/* Billing cycle toggle */}
            <motion.div variants={fadeUp} custom={3} className="mt-10 flex items-center justify-center">
              <div className="inline-flex items-center rounded-full border border-zinc-200 bg-white/90 backdrop-blur-sm p-1 shadow-sm">
                <button
                  onClick={() => setCycle("monthly")}
                  className={cn(
                    "rounded-full px-6 py-2.5 text-sm font-medium transition-all",
                    cycle === "monthly"
                      ? "bg-zinc-900 text-white shadow-sm"
                      : "text-zinc-500 hover:text-zinc-700"
                  )}
                >
                  Aylık
                </button>
                <button
                  onClick={() => setCycle("yearly")}
                  className={cn(
                    "rounded-full px-6 py-2.5 text-sm font-medium transition-all flex items-center gap-2",
                    cycle === "yearly"
                      ? "bg-zinc-900 text-white shadow-sm"
                      : "text-zinc-500 hover:text-zinc-700"
                  )}
                >
                  Yıllık
                  <span className={cn(
                    "rounded-full px-2 py-0.5 text-[10px] font-bold",
                    cycle === "yearly" ? "bg-emerald-500 text-white" : "bg-emerald-100 text-emerald-700"
                  )}>
                    %20 tasarruf
                  </span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Plan cards */}
      <section className="pb-20 relative">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-40px" }}
            variants={stagger}
            className="grid gap-6 md:grid-cols-3"
          >
            {plans.map((plan, i) => (
              <PlanCard key={plan.name} plan={plan} index={i} cycle={cycle} />
            ))}
          </motion.div>
        </div>
      </section>

      {/* Enterprise Banner */}
      <EnterpriseBanner />

      {/* Comparison Table */}
      <ComparisonTable />

      {/* FAQ */}
      <FAQSection />

      {/* Bottom CTA */}
      <BottomCTA />
    </>
  );
}
