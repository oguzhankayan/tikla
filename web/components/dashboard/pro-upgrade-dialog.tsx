"use client";

import { motion } from "framer-motion";
import {
  IconX,
  IconBolt,
  IconCheck,
  IconCrown,
  IconBuilding,
  IconArrowRight,
  IconLoader2,
} from "@tabler/icons-react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { PLAN_PRICES } from "@/lib/plan-limits";
import { trackPlanUpgrade } from "@/lib/analytics";
import { cn } from "@/lib/utils";
import { useToast } from "@/components/ui/toast";
import { DialogShell } from "@/components/dashboard/dialog-shell";

interface ProUpgradeDialogProps {
  open: boolean;
  onClose: () => void;
  defaultPlan?: "pro" | "business";
}

type BillingPeriod = "monthly" | "yearly";

interface PlanOption {
  id: "pro" | "business";
  name: string;
  description: string;
  icon: React.ElementType;
  highlighted: boolean;
  features: string[];
}

const planOptions: PlanOption[] = [
  {
    id: "pro",
    name: "Pro",
    description: "İçerik üreticileri ve affiliate link paylaşanlar için.",
    icon: IconCrown,
    highlighted: true,
    features: [
      "3 sayfa",
      "Tüm temalar",
      "90 günlük analitik",
      "Zamanlı linkler",
      "Tıkla logosunu kaldır",
      "Öncelikli destek",
    ],
  },
  {
    id: "business",
    name: "İşletme",
    description: "Ajanslar ve birden fazla hesabı yöneten ekipler için.",
    icon: IconBuilding,
    highlighted: false,
    features: [
      "Pro'daki her şey",
      "365 günlük analitik",
      "Özel CSS",
      "Ajans modu",
      "API erişimi",
      "Ekip yönetimi",
    ],
  },
];

export function ProUpgradeDialog({ open, onClose, defaultPlan = "pro" }: ProUpgradeDialogProps) {
  const [billing, setBilling] = useState<BillingPeriod>("yearly");
  const [selectedPlan, setSelectedPlan] = useState<"pro" | "business">(defaultPlan);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { toast } = useToast();
  const prices = PLAN_PRICES.tr;

  const getPrice = (planId: "pro" | "business") => {
    const p = prices[planId];
    if (billing === "yearly") {
      return `${p.currency}${Math.round(p.yearly / 12)}`;
    }
    return `${p.currency}${p.monthly}`;
  };

  const getPeriodLabel = () => "/ay";

  const getYearlyTotal = (planId: "pro" | "business") => {
    if (billing === "yearly") {
      const p = prices[planId];
      return `${p.currency}${p.yearly}/yıl`;
    }
    return null;
  };

  const getSavingsPct = (planId: "pro" | "business") => {
    const p = prices[planId];
    const annualIfMonthly = p.monthly * 12;
    return Math.round(((annualIfMonthly - p.yearly) / annualIfMonthly) * 100);
  };

  // Average savings across plans for the toggle label
  const avgSavings = Math.round(
    (getSavingsPct("pro") + getSavingsPct("business")) / 2
  );

  const handleCheckout = async () => {
    setLoading(true);
    try {
      trackPlanUpgrade(selectedPlan);

      const res = await fetch("/api/billing/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planId: selectedPlan, cycle: billing }),
      });

      if (!res.ok) {
        const data = await res.json();
        toast(data.error || "Yükseltme işlemi başarısız", "error");
        return;
      }

      const data = await res.json();
      if (data.checkoutFormContent) {
        // Navigate to billing page where the checkout form will be shown
        router.push("/dashboard/billing");
      }
    } catch {
      toast("Bağlantı hatası. Lütfen tekrar deneyin.", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <DialogShell open={open} onClose={onClose} size="lg" hideClose>
            {/* Gradient header */}
            <div className="relative px-6 pt-8 pb-10 overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-brand-600 via-brand-500 to-brand-700 pointer-events-none" />
              <div className="absolute inset-0 mesh-gradient opacity-30 pointer-events-none" />
              <button
                onClick={onClose}
                className="absolute top-4 right-4 z-20 rounded-full p-2.5 text-white/60 hover:text-white hover:bg-white/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
                aria-label="Kapat"
              >
                <IconX className="h-5 w-5" />
              </button>
              <div className="relative z-10 text-center">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 backdrop-blur-sm px-3 py-1 text-xs font-medium text-white/90 mb-4">
                  <IconBolt className="h-3 w-3" />
                  Yükselt
                </div>
                <h2 id="upgrade-dialog-title" className="text-2xl sm:text-3xl font-display font-bold text-white">
                  Tıkla&apos;ın tüm gücünü aç
                </h2>
                <p className="mt-2 text-sm text-white/70">
                  Sayfanı bir üst seviyeye taşıyacak plan seç.
                </p>
              </div>
            </div>

            <div className="bg-zinc-950 flex-1 overflow-y-auto">
              {/* Billing toggle */}
              <div className="px-6 pt-5 pb-2">
                <div className="flex items-center justify-center">
                  <div className="inline-flex rounded-full border border-white/10 bg-zinc-900 p-1">
                    <button
                      onClick={() => setBilling("monthly")}
                      className={cn(
                        "rounded-full px-4 py-1.5 text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500",
                        billing === "monthly"
                          ? "bg-white/10 text-white"
                          : "text-zinc-500 hover:text-zinc-300"
                      )}
                    >
                      Aylık
                    </button>
                    <button
                      onClick={() => setBilling("yearly")}
                      className={cn(
                        "rounded-full px-4 py-1.5 text-sm font-medium transition-all flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500",
                        billing === "yearly"
                          ? "bg-white/10 text-white"
                          : "text-zinc-500 hover:text-zinc-300"
                      )}
                    >
                      Yıllık
                      <span className="rounded-full bg-accent/20 text-accent px-2 py-0.5 text-[10px] font-bold">
                        %{avgSavings} TASARRUF
                      </span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Plan cards */}
              <div className="px-6 py-4 space-y-3">
                {planOptions.map((plan) => {
                  const isSelected = selectedPlan === plan.id;
                  const Icon = plan.icon;

                  return (
                    <button
                      key={plan.id}
                      onClick={() => setSelectedPlan(plan.id)}
                      className={cn(
                        "w-full rounded-2xl border-2 p-4 text-left transition-all",
                        isSelected && plan.highlighted
                          ? "border-brand-500 bg-brand-500/5 ring-1 ring-brand-500/20"
                          : isSelected
                            ? "border-accent bg-accent/5 ring-1 ring-accent/20"
                            : "border-white/10 bg-zinc-900 hover:border-white/20"
                      )}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <div
                            className={cn(
                              "flex h-10 w-10 items-center justify-center rounded-xl",
                              plan.highlighted
                                ? "bg-gradient-to-br from-brand-600 to-brand-500"
                                : "bg-zinc-800"
                            )}
                          >
                            <Icon className={cn("h-5 w-5", plan.highlighted ? "text-white" : "text-zinc-400")} />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <h3 className="text-base font-bold text-white">{plan.name}</h3>
                              {plan.highlighted && (
                                <span className="rounded-full bg-accent px-2 py-0.5 text-[10px] font-bold text-zinc-900">
                                  EN POPÜLER
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-zinc-500 mt-0.5">{plan.description}</p>
                          </div>
                        </div>
                        <div className="text-right flex-shrink-0 ml-3">
                          <div className="text-2xl font-bold text-white">
                            {getPrice(plan.id)}
                            <span className="text-sm font-medium text-zinc-500">{getPeriodLabel()}</span>
                          </div>
                          <div className="text-[11px] text-zinc-500">
                            {getYearlyTotal(plan.id) && (
                              <span className="text-zinc-600">
                                ({getYearlyTotal(plan.id)})
                              </span>
                            )}
                            {billing === "yearly" && (
                              <span className="block text-emerald-500 font-semibold mt-0.5">
                                %{getSavingsPct(plan.id)} tasarruf
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Features (shown when selected) */}
                      {isSelected && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          transition={{ duration: 0.2 }}
                          className="overflow-hidden"
                        >
                          <div className="mt-4 pt-3 border-t border-white/5">
                            <div className="grid grid-cols-2 gap-x-4 gap-y-2">
                              {plan.features.map((feature) => (
                                <div key={feature} className="flex items-center gap-2">
                                  <div className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-emerald-500/15">
                                    <IconCheck className="h-2.5 w-2.5 text-emerald-400" />
                                  </div>
                                  <span className="text-xs text-zinc-400">{feature}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* CTA */}
              <div className="px-6 pb-6 pt-2">
                <button
                  onClick={handleCheckout}
                  disabled={loading}
                  className="w-full rounded-2xl bg-accent hover:bg-accent-dark py-3.5 text-sm font-bold text-zinc-900 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {loading ? (
                    <IconLoader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <>
                      {selectedPlan === "business" ? "İşletme" : "Pro"} ile Devam Et
                      <IconArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>
                <p className="text-center text-xs text-zinc-600 mt-3">
                  İstediğin zaman iptal et. Güvenli ödeme.
                </p>
              </div>
            </div>
    </DialogShell>
  );
}
