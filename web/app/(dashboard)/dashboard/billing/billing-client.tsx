"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import {
  IconCheck,
  IconReceipt,
  IconArrowRight,
  IconSparkles,
  IconTrendingUp,
  IconClock,
  IconLoader2,
  IconCircleX,
  IconCreditCard,
  IconAlertTriangle,
  IconRotate,
} from "@tabler/icons-react";
import { Header } from "@/components/dashboard/header";
import { trackPlanUpgrade } from "@/lib/analytics";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { useToast } from "@/components/ui/toast";
import { PLANS, getFormattedPrice, getPlanDisplayName, getCycleLabel, getCancelConsequences, getPlanPrice } from "@/lib/plans";

type BillingCycle = "monthly" | "yearly";

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.08 } },
};
const item = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

interface BillingProps {
  currentPlan: string;
  subscription: {
    provider: string;
    status: string;
    currentPeriodEnd: string | null;
    cancelAtPeriodEnd: boolean;
    iyzicoSubscriptionRef: string | null;
    iyzicoCustomerRef: string | null;
    cycle: string | null;
  } | null;
  trial: {
    active: boolean;
    daysRemaining: number;
  } | null;
}

interface IyzicoDetails {
  status: string;
  trialDays: number;
  trialEndDate: string | null;
  startDate: string | null;
  createdDate: string | null;
  pricingPlanRef: string;
  planName: string;
  nextPayment: {
    date: string;
    amount: number;
    status: string;
  } | null;
  orders: Array<{
    referenceCode: string;
    date: string;
    amount: number;
    status: string;
  }>;
}

export function BillingClient({ currentPlan, subscription, trial }: BillingProps) {
  const { toast } = useToast();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [cycle, setCycle] = useState<BillingCycle>("monthly");
  const [cancelling, setCancelling] = useState(false);
  const [reactivating, setReactivating] = useState(false);
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [downgradeDialogOpen, setDowngradeDialogOpen] = useState(false);
  const [downgradeTarget, setDowngradeTarget] = useState<string | null>(null);
  const [upgradeDialogOpen, setUpgradeDialogOpen] = useState(false);
  const [upgradeTarget, setUpgradeTarget] = useState<"pro" | "business" | null>(null);
  const [upgrading, setUpgrading] = useState(false);
  const [iyzicoData, setIyzicoData] = useState<IyzicoDetails | null>(null);
  const [iyzicoLoading, setIyzicoLoading] = useState(false);

  const effectivePlan = currentPlan === "starter" ? "pro" : currentPlan;
  const currentPlanData = PLANS.find((p) => p.id === effectivePlan) ?? PLANS[0];
  const planDisplayName = getPlanDisplayName(effectivePlan);
  const subCycle = subscription?.cycle || "monthly";
  const subCycleLabel = getCycleLabel(subCycle);

  // Derived states
  const isTrial = !!trial?.active;
  const isCancelled = !!subscription?.cancelAtPeriodEnd;
  const isUnpaid = subscription?.status === "unpaid";
  const isActive = subscription?.status === "active" && !isCancelled;
  const hasSub = !!subscription;

  // Use iyzico data for price/dates when available, fallback to hardcoded
  const nextPaymentAmount = iyzicoData?.nextPayment?.amount;
  const nextPaymentDate = iyzicoData?.nextPayment?.date;
  const trialEndFromIyzico = iyzicoData?.trialEndDate;
  const subPrice = nextPaymentAmount != null
    ? String(nextPaymentAmount)
    : getFormattedPrice(effectivePlan, subCycle);

  const firstPaymentDateStr = trialEndFromIyzico || nextPaymentDate || subscription?.currentPeriodEnd;
  const firstPaymentDateLabel = firstPaymentDateStr
    ? new Date(firstPaymentDateStr).toLocaleDateString("tr-TR", { day: "numeric", month: "long" })
    : null;

  // Fetch live data from iyzico
  useEffect(() => {
    if (!subscription?.iyzicoSubscriptionRef) return;
    setIyzicoLoading(true);
    fetch("/api/billing/details")
      .then((res) => res.json())
      .then((data) => {
        if (data.subscription) setIyzicoData(data.subscription);
      })
      .catch(() => {})
      .finally(() => setIyzicoLoading(false));
  }, [subscription?.iyzicoSubscriptionRef]);

  // Handle callback query params
  useEffect(() => {
    const success = searchParams.get("success");
    const error = searchParams.get("error");

    if (success === "true") {
      toast("Aboneliğin başarıyla aktif edildi!", "success");
      router.replace("/dashboard/billing");
    } else if (error) {
      const detail = searchParams.get("detail");
      const errorMessages: Record<string, string> = {
        no_token: "Ödeme doğrulaması başarısız oldu.",
        checkout_failed: "Ödeme işlemi tamamlanamadı.",
        missing_params: "Eksik bilgi. Lütfen tekrar deneyin.",
        user_not_found: "Kullanıcı bulunamadı.",
        invalid_session: "Oturum bilgisi geçersiz.",
        internal: detail ? `Hata: ${detail}` : "Ödeme işlenirken bir sorun oluştu. Lütfen tekrar dene.",
      };
      toast(errorMessages[error] || (detail ? `Hata: ${detail}` : "Ödeme işlenirken bir sorun oluştu."), "error");
      router.replace("/dashboard/billing");
    }
  }, [searchParams, toast, router]);

  const handleUpgrade = (planId: "pro" | "business") => {
    // During trial, block upgrade — iyzico charges immediately on upgrade
    if (isTrial) {
      const daysLeft = trial?.daysRemaining ?? 0;
      toast(`Deneme süren devam ediyor (${daysLeft} gün kaldı). Deneme bittikten sonra planını yükseltebilirsin.`, "error");
      return;
    }

    // Show confirmation dialog before any upgrade
    if (subscription?.iyzicoSubscriptionRef && isActive) {
      setUpgradeTarget(planId);
      setUpgradeDialogOpen(true);
      return;
    }

    // No active subscription — go to checkout
    goToCheckout(planId, cycle, "checkout");
  };

  const confirmUpgrade = async () => {
    if (!upgradeTarget) return;
    trackPlanUpgrade(upgradeTarget);
    setUpgrading(true);
    try {
      const res = await fetch("/api/billing/upgrade", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planId: upgradeTarget, cycle }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.redirect) {
          goToCheckout(upgradeTarget, cycle, "checkout");
          return;
        }
        toast(data.error || "Plan değişikliği yapılamadı.", "error");
        return;
      }
      toast(data.message || "Planın güncellendi!", "success");
      setUpgradeDialogOpen(false);
      router.refresh();
    } catch {
      toast("Bağlantı hatası. Lütfen tekrar dene.", "error");
    } finally {
      setUpgrading(false);
    }
  };

  const handleCancel = async () => {
    setCancelling(true);
    try {
      const res = await fetch("/api/billing/cancel", { method: "POST" });
      if (!res.ok) {
        const data = await res.json();
        toast(data.error || "İptal işlemi başarısız. Tekrar deneyin.", "error");
        return;
      }
      setCancelDialogOpen(false);
      toast(`Aboneliğin iptal edildi. Dönem sonuna kadar ${planDisplayName} özelliklerini kullanmaya devam edebilirsin.`, "info");
      router.refresh();
    } catch {
      toast("Bağlantı hatası. Lütfen tekrar deneyin.", "error");
    } finally {
      setCancelling(false);
    }
  };

  const handleReactivate = async () => {
    setReactivating(true);
    try {
      const res = await fetch("/api/billing/reactivate", { method: "POST" });
      if (!res.ok) {
        const data = await res.json();
        toast(data.error || "Yeniden aktifleştirme başarısız.", "error");
        return;
      }
      toast("Aboneliğin yeniden aktif edildi!", "success");
      router.refresh();
    } catch {
      toast("Bağlantı hatası. Lütfen tekrar deneyin.", "error");
    } finally {
      setReactivating(false);
    }
  };

  const handleCardUpdate = () => {
    goToCheckout(effectivePlan, subCycle, "card-update");
  };

  const goToCheckout = (planId: string, billingCycle: string, mode: "checkout" | "trial" | "card-update") => {
    window.location.href = `/checkout?plan=${planId}&cycle=${billingCycle}&mode=${mode}`;
  };

  return (
    <div>
      <Header title="Faturalandırma" subtitle="Plan ve abonelik yönetimi" />

      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="p-4 sm:p-6 lg:p-8 space-y-8 max-w-5xl"
      >
        {/* Payment failed warning */}
        {isUnpaid && (
          <motion.div variants={item}>
            <div role="alert" className="relative rounded-2xl border border-red-500/20 bg-red-500/5 overflow-hidden">
              <div className="relative p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-500/15">
                  <IconAlertTriangle className="h-5 w-5 text-red-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white">
                    Ödeme başarısız oldu
                  </p>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    Son ödeme alınamadı. Aboneliğin devam etmesi için kart bilgilerini güncelle.
                  </p>
                </div>
                <Button
                  variant="primary"
                  size="sm"
                  className="shrink-0 bg-red-600 hover:bg-red-500 shadow-lg shadow-red-600/20"
                  onClick={handleCardUpdate}
                >
                  <IconCreditCard className="h-4 w-4" />
                  Kartı Güncelle
                </Button>
              </div>
            </div>
          </motion.div>
        )}

        {/* Cancelled warning — reactivation */}
        {isCancelled && !isUnpaid && (
          <motion.div variants={item}>
            <div role="status" className="relative rounded-2xl border border-amber-500/20 bg-amber-500/5 overflow-hidden">
              <div className="relative p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/15">
                  <IconTrendingUp className="h-5 w-5 text-amber-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white">
                    Aboneliğin iptal edildi
                  </p>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    {subscription?.currentPeriodEnd
                      ? `${new Date(subscription.currentPeriodEnd).toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" })} tarihine kadar ${planDisplayName} özelliklerini kullanmaya devam edebilirsin.`
                      : `Dönem sonuna kadar ${planDisplayName} özelliklerini kullanmaya devam edebilirsin.`}
                  </p>
                </div>
                <Button
                  variant="secondary"
                  size="sm"
                  className="shrink-0 gap-1.5"
                  onClick={handleReactivate}
                  disabled={reactivating}
                >
                  {reactivating ? (
                    <IconLoader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <>
                      <IconRotate className="h-4 w-4" />
                      Yeniden Aktif Et
                    </>
                  )}
                </Button>
              </div>
            </div>
          </motion.div>
        )}

        {/* Trial banner */}
        {isTrial && hasSub && !isCancelled && (
          <motion.div variants={item}>
            <div role="status" className="relative rounded-2xl border border-brand-500/20 bg-brand-500/5 overflow-hidden">
              <div className="relative p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-500/15">
                  <IconClock className="h-5 w-5 text-brand-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white">
                    Deneme süresinin bitmesine {trial.daysRemaining} gün kaldı
                  </p>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    {firstPaymentDateLabel ? `${firstPaymentDateLabel} tarihinde ` : ""}
                    ₺{subPrice} {subCycleLabel} olarak ilk ödemen alınacak. İptal etmek istersen aşağıdan yapabilirsin.
                  </p>
                </div>
                <Badge variant="brand" className="font-semibold shrink-0 text-base px-3 py-1">
                  {trial.daysRemaining} gün
                </Badge>
              </div>
            </div>
          </motion.div>
        )}

        {/* Start trial CTA for free users without trial */}
        {effectivePlan === "free" && !isTrial && (
          <motion.div variants={item}>
            <div className="relative rounded-2xl border border-brand-500/20 bg-brand-500/5 overflow-hidden">
              <div className="relative p-5 sm:p-6">
                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                  <div className="flex-1">
                    <p className="text-base font-semibold text-white">
                      ✨ Pro&apos;yu 14 gün ücretsiz dene
                    </p>
                    <p className="text-sm text-zinc-400 mt-1">
                      Kredi kartını girerek Pro aboneliğini başlat. İlk 14 gün ücretsiz.
                      Deneme sonunda ₺{getFormattedPrice("pro", cycle)}/{cycle === "yearly" ? "yıl" : "ay"} otomatik olarak çekilir.
                      İstediğin zaman iptal edebilirsin.
                    </p>
                  </div>
                  <Button
                    variant="primary"
                    size="sm"
                    className="shrink-0 gap-1.5 shadow-lg shadow-brand-600/20"
                    onClick={() => goToCheckout("pro", cycle, "trial")}
                  >
                    Denemeyi Başlat
                    <IconArrowRight className="h-4 w-4" />
                  </Button>
                </div>
                <p className="text-xs text-zinc-600 mt-3">
                  Kart doğrulama için ₺1 çekilir ve hemen iade edilir. 14 gün içinde iptal edersen ücret alınmaz.
                </p>
              </div>
            </div>
          </motion.div>
        )}

        {/* Current plan overview */}
        <motion.div variants={item}>
          <div className="rounded-2xl border border-white/6 bg-zinc-900/80 overflow-hidden">
            <div className="p-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/4">
                    <currentPlanData.icon className="h-6 w-6 text-brand-400" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-lg font-semibold text-white">Mevcut Planın</h3>
                      <Badge variant="brand" className="font-semibold">
                        {currentPlanData.name}
                        {isTrial && " (Deneme)"}
                      </Badge>
                    </div>
                    <p className="text-sm text-zinc-400 mt-0.5">
                      {effectivePlan === "free" && !isTrial
                        ? "Gelişmiş özellikler için planını yükselt veya ücretsiz dene"
                        : "Tüm premium özelliklerine erişebilirsin"}
                    </p>
                  </div>
                </div>
                {hasSub && (subscription.currentPeriodEnd || iyzicoData) && (
                  <div className="sm:text-right">
                    {isTrial && !isCancelled ? (
                      <>
                        <p className="text-xs text-zinc-500">İlk ödeme tarihi</p>
                        <p className="text-sm text-zinc-300 font-medium mt-0.5">
                          {new Date(trialEndFromIyzico || nextPaymentDate || subscription.currentPeriodEnd!).toLocaleDateString("tr-TR", {
                            day: "numeric",
                            month: "long",
                            year: "numeric",
                          })}
                        </p>
                        <p className="text-xs text-zinc-500 mt-1">
                          ₺{subPrice} {subCycleLabel} olarak faturalandırılacak
                        </p>
                      </>
                    ) : isCancelled ? (
                      <>
                        <p className="text-xs text-zinc-500">Erişim bitiş tarihi</p>
                        <p className="text-sm text-amber-400 font-medium mt-0.5">
                          {new Date(subscription.currentPeriodEnd!).toLocaleDateString("tr-TR", {
                            day: "numeric",
                            month: "long",
                            year: "numeric",
                          })}
                        </p>
                      </>
                    ) : isUnpaid ? (
                      <>
                        <p className="text-xs text-red-400">Ödeme bekliyor</p>
                        <p className="text-sm text-zinc-300 font-medium mt-0.5">
                          Kartını güncelle
                        </p>
                      </>
                    ) : (
                      <>
                        <p className="text-xs text-zinc-500">Sonraki fatura</p>
                        <p className="text-sm text-zinc-300 font-medium mt-0.5">
                          {new Date(nextPaymentDate || subscription.currentPeriodEnd!).toLocaleDateString("tr-TR", {
                            day: "numeric",
                            month: "long",
                            year: "numeric",
                          })}
                        </p>
                        {nextPaymentAmount != null && (
                          <p className="text-xs text-zinc-500 mt-1">₺{nextPaymentAmount} {subCycleLabel}</p>
                        )}
                      </>
                    )}
                  </div>
                )}
              </div>

              {/* Action buttons */}
              {hasSub && (isActive || isTrial || isUnpaid) && (
                <div className="mt-4 pt-4 border-t border-white/6 flex items-center gap-4">
                  <button
                    onClick={handleCardUpdate}
                    className="text-sm text-zinc-300 hover:text-brand-400 transition-colors flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-900 rounded-lg px-1 -mx-1"
                  >
                    <IconCreditCard className="h-4 w-4" />
                    Kart bilgilerini güncelle
                  </button>
                  <button
                    onClick={() => setCancelDialogOpen(true)}
                    className="text-xs text-zinc-500 hover:text-zinc-400 transition-colors flex items-center gap-1.5 opacity-60 hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-900 rounded-lg px-1 -mx-1 focus-visible:opacity-100"
                  >
                    <IconCircleX className="h-3 w-3" />
                    Aboneliği iptal et
                  </button>
                </div>
              )}
            </div>
          </div>
        </motion.div>

        {/* Billing cycle toggle */}
        <motion.div variants={item} className="flex items-center justify-center gap-3">
          <div className="flex items-center rounded-xl border border-white/6 bg-zinc-900/90 p-1">
            <button
              onClick={() => setCycle("monthly")}
              className={cn(
                "rounded-lg px-5 py-2 text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500",
                cycle === "monthly"
                  ? "bg-white text-zinc-900 shadow-sm"
                  : "text-zinc-400 hover:text-zinc-200"
              )}
            >
              Aylık
            </button>
            <button
              onClick={() => setCycle("yearly")}
              className={cn(
                "rounded-lg px-5 py-2 text-sm font-medium transition-all duration-200 flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500",
                cycle === "yearly"
                  ? "bg-white text-zinc-900 shadow-sm"
                  : "text-zinc-400 hover:text-zinc-200"
              )}
            >
              Yıllık
              <span className={cn(
                "rounded-full px-2 py-0.5 text-[10px] font-bold",
                cycle === "yearly"
                  ? "bg-emerald-600 text-white"
                  : "bg-emerald-500/15 text-emerald-400"
              )}>
                -20%
              </span>
            </button>
          </div>
        </motion.div>

        {/* Plan cards */}
        <motion.div variants={item} className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {PLANS.map((plan) => {
            const isPlanCurrent = plan.id === effectivePlan;
            const price = cycle === "monthly" ? plan.price.monthly : plan.price.yearly;
            const perMonth = cycle === "yearly" && plan.price.yearly > 0
              ? Math.round((plan.price.yearly / 12) * 100) / 100
              : plan.price.monthly;

            const planOrder = { free: 0, pro: 1, business: 2 };
            const currentOrder = planOrder[effectivePlan as keyof typeof planOrder] ?? 0;
            const targetOrder = planOrder[plan.id as keyof typeof planOrder] ?? 0;
            const isDowngrade = targetOrder < currentOrder && plan.id !== "free";
            const isUpgradeAction = targetOrder > currentOrder;

            return (
              <motion.div
                key={plan.id}
                whileHover={{ y: -4 }}
                transition={{ duration: 0.2 }}
                className={cn(
                  "relative rounded-2xl border flex flex-col overflow-hidden",
                  plan.popular
                    ? "border-brand-500/30 ring-1 ring-brand-500/15 bg-zinc-900/90"
                    : "border-white/6 bg-zinc-950/80",
                  isPlanCurrent && "border-white/10 ring-1 ring-white/6"
                )}
              >
                {/* Pro top accent bar */}
                {plan.popular && !isPlanCurrent && (
                  <div className="h-[2px] bg-gradient-to-r from-brand-500/0 via-brand-500 to-brand-500/0" />
                )}
                {plan.popular && !isPlanCurrent && (
                  <div className="absolute top-4 right-4">
                    <span className="flex items-center gap-1 rounded-full bg-brand-500/15 border border-brand-500/20 px-2.5 py-1 text-[10px] font-bold text-brand-400 uppercase tracking-wider">
                      <IconSparkles className="h-3 w-3" />
                      Popüler
                    </span>
                  </div>
                )}

                {isPlanCurrent && (
                  <div className="absolute top-4 right-4">
                    <span className="flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-500/20 px-2.5 py-1 text-[10px] font-bold text-emerald-400 uppercase tracking-wider">
                      <IconCheck className="h-3 w-3" />
                      Mevcut Plan
                    </span>
                  </div>
                )}

                <div className="p-6 flex flex-col flex-1">
                  <div className="flex items-center gap-2.5 mb-1">
                    <div className={cn("flex h-9 w-9 items-center justify-center rounded-xl", plan.iconBg)}>
                      <plan.icon className={cn("h-5 w-5", plan.iconColor)} />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-white">{plan.name}</h3>
                    </div>
                  </div>

                  <p className="text-xs text-zinc-500 mb-5">{plan.description}</p>

                  {/* Price */}
                  <div className="mb-6">
                    <div className="flex items-baseline gap-1">
                      <span className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
                        {price === 0 ? "₺0" : `₺${cycle === "yearly" ? perMonth.toFixed(0) : price}`}
                      </span>
                      <span className="text-sm text-zinc-500">/ay</span>
                    </div>
                    {cycle === "yearly" && price > 0 && (
                      <p className="text-xs text-zinc-500 mt-1">
                        ₺{plan.price.yearly.toLocaleString("tr-TR")} yıllık faturalandırma
                      </p>
                    )}
                    {price === 0 && (
                      <p className="text-xs text-zinc-500 mt-1">Sonsuza kadar ücretsiz</p>
                    )}
                  </div>

                  {/* Features */}
                  <ul className="space-y-2.5 mb-7 flex-1">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2.5 text-sm text-zinc-300">
                        <div className={cn("flex h-5 w-5 shrink-0 items-center justify-center rounded-full mt-0.5", plan.popular ? "bg-brand-500/10" : "bg-white/4")}>
                          <IconCheck className={cn("h-3 w-3", plan.checkColor)} />
                        </div>
                        {feature}
                      </li>
                    ))}
                  </ul>

                  {/* CTA */}
                  {plan.id === "free" ? (
                    isPlanCurrent ? (
                      <div className="w-full text-center py-2.5 text-xs text-zinc-500">Mevcut planın</div>
                    ) : null
                  ) : (
                  <>
                    <Button
                      variant={isPlanCurrent ? "secondary" : plan.popular ? "primary" : "secondary"}
                      size="sm"
                      className={cn(
                        "w-full gap-1.5",
                        plan.popular && !isPlanCurrent && "shadow-lg shadow-brand-600/20"
                      )}
                      disabled={isPlanCurrent || (isTrial && isUpgradeAction)}
                      onClick={() => {
                        if (!isPlanCurrent && (plan.id === "pro" || plan.id === "business")) {
                          if (isDowngrade) {
                            setDowngradeTarget(plan.id);
                            setDowngradeDialogOpen(true);
                            return;
                          }
                          handleUpgrade(plan.id);
                        }
                      }}
                    >
                      {isPlanCurrent ? (
                        <>
                          <IconCheck className="h-4 w-4" />
                          Mevcut Planın
                        </>
                      ) : isUpgradeAction ? (
                        <>
                          Yükselt
                          <IconArrowRight className="h-4 w-4" />
                        </>
                      ) : (
                        <>
                          Değiştir
                          <IconArrowRight className="h-4 w-4" />
                        </>
                      )}
                    </Button>
                    {isTrial && isUpgradeAction && !isPlanCurrent && (
                      <p className="text-[11px] text-amber-400/80 text-center mt-1.5">
                        Deneme bittikten sonra yükseltebilirsin ({trial?.daysRemaining} gün kaldı)
                      </p>
                    )}
                  </>
                  )}
                </div>
              </motion.div>
            );
          })}
        </motion.div>

        {/* Billing history — real iyzico orders */}
        <motion.div variants={item}>
          <div className="rounded-2xl border border-white/6 bg-zinc-900/80 overflow-hidden">
            <div className="px-6 pt-6 pb-4">
              <h3 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Fatura Geçmişi</h3>
            </div>

            <div className="px-6 pb-6">
              {iyzicoData && iyzicoData.orders.length > 0 ? (
                <div className="space-y-2">
                  {iyzicoData.orders.map((order) => (
                    <div key={order.referenceCode} className="rounded-xl border border-white/6 px-4 py-3 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div>
                          <p className="text-sm text-zinc-300">
                            {new Date(order.date).toLocaleDateString("tr-TR", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            })}
                          </p>
                          <div className="flex items-center gap-2 mt-0.5">
                            <Badge variant="brand" className="text-[10px]">
                              {iyzicoData?.planName || planDisplayName}
                            </Badge>
                            <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold bg-emerald-500/15 text-emerald-400">
                              Ödendi
                            </span>
                          </div>
                        </div>
                      </div>
                      <p className="text-sm text-zinc-300 font-medium shrink-0">₺{order.amount}</p>
                    </div>
                  ))}
                </div>
              ) : iyzicoLoading ? (
                <div className="flex items-center justify-center py-10" role="status" aria-label="Fatura geçmişi yükleniyor">
                  <IconLoader2 className="h-5 w-5 text-zinc-500 animate-spin" />
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-10 rounded-xl bg-white/4 border border-dashed border-white/6">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-zinc-800/80 mb-3">
                    <IconReceipt className="h-6 w-6 text-zinc-600" />
                  </div>
                  <p className="text-sm text-zinc-400 font-medium">
                    Henüz fatura geçmişi yok
                  </p>
                  <p className="text-xs text-zinc-600 mt-1">
                    {isTrial
                      ? "Deneme süren bittiğinde ilk faturan burada görünecek"
                      : "Ücretli plana geçtiğinde faturaların burada listelenir"}
                  </p>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </motion.div>

      {/* Cancel subscription dialog */}
      <Dialog open={cancelDialogOpen} onClose={() => setCancelDialogOpen(false)} title="Aboneliği İptal Et">
        <div className="space-y-4">
          <p className="text-sm text-zinc-400">
            İptal ettiğinde dönem sonuna kadar mevcut özelliklerini kullanmaya devam edebilirsin. Sonrasında:
          </p>
          <ul className="space-y-2 text-sm text-zinc-400">
            {getCancelConsequences(effectivePlan).map((c) => (
              <li key={c} className="flex items-start gap-2">
                <span className="text-zinc-600 mt-0.5">•</span>
                {c}
              </li>
            ))}
          </ul>
          <p className="text-xs text-zinc-600">İade yapılmaz.</p>
          <div className="flex gap-3 pt-2">
            <Button
              variant="secondary"
              size="sm"
              className="flex-1"
              onClick={() => setCancelDialogOpen(false)}
            >
              Vazgeç
            </Button>
            <button
              onClick={handleCancel}
              disabled={cancelling}
              className="flex-1 rounded-lg px-4 py-2 text-sm font-medium text-red-400 bg-red-500/10 border border-red-500/20 hover:bg-red-500/20 transition-colors disabled:opacity-50 flex items-center justify-center gap-1.5"
            >
              {cancelling ? (
                <IconLoader2 className="h-4 w-4 animate-spin" />
              ) : (
                "Evet, iptal et"
              )}
            </button>
          </div>
        </div>
      </Dialog>

      {/* Upgrade confirmation dialog */}
      <Dialog open={upgradeDialogOpen} onClose={() => setUpgradeDialogOpen(false)} title="Plan Yükseltme Onayı">
        <div className="space-y-4">
          <p className="text-sm text-zinc-300">
            Planınızı <strong>{upgradeTarget === "business" ? "İşletme" : "Pro"}</strong> ({getCycleLabel(cycle)}) olarak yükseltmek üzeresiniz.
          </p>
          <div className="rounded-xl bg-amber-500/10 border border-amber-500/20 p-4">
            <p className="text-sm text-amber-200 font-medium">
              Kartınızdan <strong>₺{upgradeTarget ? getPlanPrice(upgradeTarget, cycle).toLocaleString("tr-TR") : "0"}</strong> çekilecektir.
            </p>
          </div>
          <p className="text-xs text-zinc-500">
            Yükseltme anında uygulanır. iyzico mevcut dönem için oransal fark hesaplar.
          </p>
          <div className="flex gap-3 pt-2">
            <Button
              variant="secondary"
              size="sm"
              className="flex-1"
              onClick={() => setUpgradeDialogOpen(false)}
            >
              Vazgeç
            </Button>
            <Button
              variant="primary"
              size="sm"
              className="flex-1"
              disabled={upgrading}
              isLoading={upgrading}
              onClick={confirmUpgrade}
            >
              Onaylıyorum, yükselt
            </Button>
          </div>
        </div>
      </Dialog>

      {/* Downgrade dialog */}
      <Dialog open={downgradeDialogOpen} onClose={() => setDowngradeDialogOpen(false)} title="Plan Değiştir">
        <div className="space-y-4">
          <p className="text-sm text-zinc-400">
            {downgradeTarget === "pro" ? "Pro" : "İşletme"} planına geçmek istediğine emin misin? Mevcut planındaki bazı özellikler kısıtlanacak.
          </p>
          <div className="flex gap-3 pt-2">
            <Button
              variant="secondary"
              size="sm"
              className="flex-1"
              onClick={() => setDowngradeDialogOpen(false)}
            >
              Vazgeç
            </Button>
            <Button
              variant="primary"
              size="sm"
              className="flex-1"
              disabled={upgrading}
              isLoading={upgrading}
              onClick={() => {
                setDowngradeDialogOpen(false);
                if (downgradeTarget === "pro" || downgradeTarget === "business") {
                  setUpgradeTarget(downgradeTarget);
                  setUpgradeDialogOpen(true);
                }
              }}
            >
              Evet, değiştir
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
