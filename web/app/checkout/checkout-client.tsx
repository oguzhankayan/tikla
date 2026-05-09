"use client";

import { useEffect, useState, useRef, useCallback, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import {
  IconLoader2,
  IconArrowLeft,
  IconShieldCheck,
  IconAlertCircle,
  IconRefresh,
} from "@tabler/icons-react";
import Link from "next/link";
import { getPlanDisplayName, getPriceWithCycle } from "@/lib/plans";

function PlanSummaryBar({ plan, cycle, mode }: { plan: string | null; cycle: string; mode: string }) {
  if (mode === "card-update") {
    return (
      <div className="max-w-lg mx-auto px-4 pt-6">
        <div className="rounded-xl bg-white border border-zinc-200 px-4 py-3">
          <p className="text-sm font-semibold text-zinc-900">Kart Güncelleme</p>
        </div>
      </div>
    );
  }
  if (!plan) return null;
  const label = getPlanDisplayName(plan);
  const price = getPriceWithCycle(plan, cycle);
  const isTrial = mode === "trial";
  return (
    <div className="max-w-lg mx-auto px-4 pt-6">
      <div className="rounded-xl bg-white border border-zinc-200 px-4 py-3 flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold text-zinc-900">
            {label} {cycle === "yearly" ? "Yıllık" : "Aylık"}
          </p>
          {isTrial && (
            <p className="text-xs text-zinc-500">İlk 14 gün ücretsiz</p>
          )}
        </div>
        <p className="text-sm font-semibold text-zinc-900">₺{price}</p>
      </div>
    </div>
  );
}

function CheckoutForm() {
  const searchParams = useSearchParams();
  const [checkoutHtml, setCheckoutHtml] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const formRef = useRef<HTMLDivElement>(null);

  const plan = searchParams.get("plan");
  const cycle = searchParams.get("cycle") || "monthly";
  const mode = searchParams.get("mode") || "checkout";

  // Inject iyzico script tags properly — innerHTML doesn't execute scripts
  const injectCheckoutContent = useCallback((html: string) => {
    if (!formRef.current) return;
    formRef.current.innerHTML = "";
    const temp = document.createElement("div");
    temp.innerHTML = html;
    while (temp.firstChild) {
      const node = temp.firstChild;
      if (node.nodeName === "SCRIPT") {
        const script = document.createElement("script");
        const srcEl = node as HTMLScriptElement;
        if (srcEl.src) {
          script.src = srcEl.src;
        } else {
          script.textContent = srcEl.textContent;
        }
        for (const attr of Array.from(srcEl.attributes)) {
          if (attr.name !== "src") {
            script.setAttribute(attr.name, attr.value);
          }
        }
        formRef.current.appendChild(script);
        temp.removeChild(node);
      } else {
        formRef.current.appendChild(node);
      }
    }
  }, []);

  useEffect(() => {
    if (!plan && mode !== "card-update") {
      setError("Plan bilgisi eksik.");
      setLoading(false);
      return;
    }

    const endpoint = mode === "trial"
      ? "/api/billing/start-trial"
      : mode === "card-update"
        ? "/api/billing/update-card"
        : "/api/billing/checkout";

    const body = mode === "card-update"
      ? {}
      : { planId: plan, cycle };

    fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      credentials: "include",
    })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || "Ödeme formu oluşturulamadı.");
          return;
        }
        if (data.checkoutFormContent) {
          setCheckoutHtml(data.checkoutFormContent);
        } else {
          setError(data.error || "Ödeme formu oluşturulamadı.");
        }
      })
      .catch(() => {
        setError("Bağlantı hatası. Lütfen tekrar deneyin.");
      })
      .finally(() => {
        setLoading(false);
      });
  }, [searchParams, plan, cycle, mode]);

  useEffect(() => {
    if (checkoutHtml) {
      injectCheckoutContent(checkoutHtml);
    }
  }, [checkoutHtml, injectCheckoutContent]);

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-50">
        <div className="bg-white border-b border-zinc-200">
          <div className="max-w-lg mx-auto px-4 py-4 flex items-center justify-between">
            <Link
              href="/dashboard/billing"
              className="flex items-center gap-2 text-sm text-zinc-500 hover:text-zinc-900 transition-colors"
            >
              <IconArrowLeft className="h-4 w-4" />
              Geri
            </Link>
            <div className="flex items-center gap-1.5 text-xs text-zinc-400">
              <IconShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
              Güvenli ödeme
            </div>
          </div>
        </div>
        <PlanSummaryBar plan={plan} cycle={cycle} mode={mode} />
        <div className="flex flex-col items-center justify-center py-20 gap-3">
          <IconLoader2 className="h-6 w-6 text-zinc-400 animate-spin" />
          <p className="text-sm text-zinc-500">Ödeme formu hazırlanıyor...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-zinc-50">
        <div className="bg-white border-b border-zinc-200">
          <div className="max-w-lg mx-auto px-4 py-4 flex items-center justify-between">
            <Link
              href="/dashboard/billing"
              className="flex items-center gap-2 text-sm text-zinc-500 hover:text-zinc-900 transition-colors"
            >
              <IconArrowLeft className="h-4 w-4" />
              Geri
            </Link>
          </div>
        </div>
        <PlanSummaryBar plan={plan} cycle={cycle} mode={mode} />
        <div className="max-w-lg mx-auto px-4 py-12">
          <div className="text-center">
            <IconAlertCircle className="h-8 w-8 text-red-400 mx-auto mb-3" />
            <p className="text-sm text-zinc-700 mb-4">{error}</p>
            <div className="flex items-center justify-center gap-4">
              <button
                onClick={() => window.location.reload()}
                className="inline-flex items-center gap-2 text-sm font-medium text-zinc-700 hover:text-zinc-900 transition-colors"
              >
                <IconRefresh className="h-4 w-4" />
                Tekrar dene
              </button>
              <Link
                href="/dashboard/billing"
                className="text-sm text-zinc-500 hover:text-zinc-700 transition-colors"
              >
                Faturalandırmaya dön
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50">
      {/* Header */}
      <div className="bg-white border-b border-zinc-200">
        <div className="max-w-lg mx-auto px-4 py-4 flex items-center justify-between">
          <Link
            href="/dashboard/billing"
            className="flex items-center gap-2 text-sm text-zinc-500 hover:text-zinc-900 transition-colors"
          >
            <IconArrowLeft className="h-4 w-4" />
            Geri
          </Link>
          <div className="flex items-center gap-1.5 text-xs text-zinc-400">
            <IconShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
            Güvenli ödeme
          </div>
        </div>
      </div>

      {/* Plan summary */}
      <PlanSummaryBar plan={plan} cycle={cycle} mode={mode} />

      {/* iyzico checkout form */}
      <div className="max-w-lg mx-auto px-4 py-6">
        <div
          ref={formRef}
          className="bg-white rounded-2xl shadow-sm border border-zinc-200 p-6 min-h-[400px]"
          id="iyzipay-checkout-form"
        />
      </div>
    </div>
  );
}

export function CheckoutClient() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-zinc-50 flex flex-col items-center justify-center gap-3">
          <IconLoader2 className="h-6 w-6 text-zinc-400 animate-spin" />
          <p className="text-sm text-zinc-500">Ödeme formu hazırlanıyor...</p>
        </div>
      }
    >
      <CheckoutForm />
    </Suspense>
  );
}
