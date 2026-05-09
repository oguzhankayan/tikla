import { IconCrown, IconBuilding, IconBolt } from "@tabler/icons-react";

// ─── Plan Definitions ───

export const PLANS = [
  {
    id: "free" as const,
    name: "Ücretsiz",
    icon: IconBolt,
    description: "Başlamak için ideal",
    price: { monthly: 0, yearly: 0 },
    popular: false,
    features: ["1 sayfa", "Sınırsız link", "Deep link desteği", "3 tema", "7 günlük analitik", "Tıkla logosu görünür"],
    iconBg: "bg-zinc-500/15",
    iconColor: "text-zinc-400",
    checkColor: "text-zinc-500",
  },
  {
    id: "pro" as const,
    name: "Pro",
    icon: IconCrown,
    description: "İçerik üreticileri için",
    price: { monthly: 79, yearly: 756 },
    popular: true,
    features: ["3 sayfa", "Tüm temalar", "90 günlük analitik", "Zamanlı linkler", "Otomatik UTM takibi", "Tıkla logosunu kaldır"],
    iconBg: "bg-brand-500/15",
    iconColor: "text-brand-400",
    checkColor: "text-brand-400",
  },
  {
    id: "business" as const,
    name: "İşletme",
    icon: IconBuilding,
    description: "Ajanslar ve ekipler için",
    price: { monthly: 199, yearly: 1908 },
    popular: false,
    features: ["Pro'daki her şey", "365 günlük analitik", "Özel CSS", "Ajans modu", "API erişimi", "Ekip yönetimi"],
    iconBg: "bg-amber-500/15",
    iconColor: "text-amber-400",
    checkColor: "text-amber-400",
  },
] as const;

export type PlanId = (typeof PLANS)[number]["id"];

// ─── Price Helpers ───

/** Get price as a number for a plan + cycle */
export function getPlanPrice(planId: string, cycle: string): number {
  const plan = PLANS.find((p) => p.id === planId);
  if (!plan) return 0;
  return cycle === "yearly" ? plan.price.yearly : plan.price.monthly;
}

/** Get formatted price string (e.g. "79", "1.908") */
export function getFormattedPrice(planId: string, cycle: string): string {
  const price = getPlanPrice(planId, cycle);
  return price.toLocaleString("tr-TR");
}

/** Get price with cycle label (e.g. "79/ay", "756/yıl") */
export function getPriceWithCycle(planId: string, cycle: string): string {
  const price = getFormattedPrice(planId, cycle);
  return `${price}/${cycle === "yearly" ? "yıl" : "ay"}`;
}

/** Get display name for a plan */
export function getPlanDisplayName(planId: string): string {
  if (planId === "business") return "İşletme";
  if (planId === "pro" || planId === "starter") return "Pro";
  return "Ücretsiz";
}

/** Get cycle display label */
export function getCycleLabel(cycle: string): string {
  return cycle === "yearly" ? "yıllık" : "aylık";
}

// ─── Cancel Consequences ───

const BASE_CONSEQUENCES = [
  "Ücretsiz plana geçersin",
  "Analitik geçmişin 7 güne düşer",
  "Tıkla logosu profilde görünür",
];

const PRO_CONSEQUENCES = [
  ...BASE_CONSEQUENCES,
  "Zamanlı link desteği kapanır",
  "Tema seçeneklerin kısıtlanır",
];

const BUSINESS_CONSEQUENCES = [
  ...PRO_CONSEQUENCES,
  "API erişimi kapanır",
  "Özel CSS desteği kapanır",
  "Ajans modu kapanır",
];

export function getCancelConsequences(planId: string): string[] {
  if (planId === "business") return BUSINESS_CONSEQUENCES;
  return PRO_CONSEQUENCES;
}
