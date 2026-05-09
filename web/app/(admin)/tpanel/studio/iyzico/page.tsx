"use client";

import { useState } from "react";
import Link from "next/link";
import {
  IconArrowLeft,
  IconCreditCard,
  IconLoader2,
  IconCheck,
  IconCopy,
  IconAlertTriangle,
} from "@tabler/icons-react";

interface SetupResult {
  success?: boolean;
  error?: string;
  detail?: string;
  debug?: Record<string, unknown>;
  results?: Record<string, unknown>;
  envVars?: string;
}

export default function IyzicoSettingsPage() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<SetupResult | null>(null);
  const [copied, setCopied] = useState(false);

  const handleSetupPlans = async () => {
    if (!confirm("iyzico'da ürün ve 4 fiyat planı oluşturulacak. Devam?")) return;
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch("/api/billing/setup-plans", { method: "POST" });
      const text = await res.text();
      if (!text) {
        setResult({ error: `Empty response (status: ${res.status})`, detail: res.statusText });
        return;
      }
      try {
        const data = JSON.parse(text);
        setResult(data);
      } catch {
        setResult({ error: `Invalid JSON (status: ${res.status})`, detail: text.slice(0, 500) });
      }
    } catch (err) {
      setResult({ error: "Network error", detail: String(err) });
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (result?.envVars) {
      navigator.clipboard.writeText(result.envVars);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <Link
          href="/tpanel/studio"
          className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors"
        >
          <IconArrowLeft className="h-4 w-4 text-zinc-400" />
        </Link>
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10">
            <IconCreditCard className="h-5 w-5 text-blue-400" />
          </div>
          <div>
            <h1 className="text-xl font-bold">iyzico Ayarları</h1>
            <p className="text-xs text-zinc-500">Ödeme entegrasyonu ve abonelik planları</p>
          </div>
        </div>
      </div>

      {/* Plan Setup */}
      <div className="rounded-2xl border border-white/5 bg-zinc-900 p-6 mb-6">
        <h2 className="text-sm font-semibold text-zinc-400 mb-2">Abonelik Planları Oluştur</h2>
        <p className="text-xs text-zinc-500 mb-4">
          iyzico&apos;da &quot;Lynk Premium&quot; ürünü ve 4 fiyat planı (Pro Aylık/Yıllık, Business Aylık/Yıllık) oluşturur.
          Dönen referans kodlarını Vercel environment variables&apos;a eklemeniz gerekir.
        </p>

        <div className="flex items-center gap-3 p-3 rounded-xl bg-amber-500/5 border border-amber-500/10 mb-4">
          <IconAlertTriangle className="h-4 w-4 text-amber-400 flex-shrink-0" />
          <p className="text-xs text-amber-300/80">
            Bu işlem tek seferlik. Eğer planlar zaten oluşturulmuşsa tekrar çalıştırmak yeni planlar oluşturur.
          </p>
        </div>

        <button
          onClick={handleSetupPlans}
          disabled={loading}
          className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50 transition-colors"
        >
          {loading ? (
            <>
              <IconLoader2 className="h-4 w-4 animate-spin" />
              Planlar oluşturuluyor...
            </>
          ) : (
            <>
              <IconCreditCard className="h-4 w-4" />
              Planları Oluştur
            </>
          )}
        </button>
      </div>

      {/* Result */}
      {result && (
        <div className="rounded-2xl border border-white/5 bg-zinc-900 p-6">
          {result.error ? (
            <div>
              <h2 className="text-sm font-semibold text-red-400 mb-2">Hata</h2>
              <pre className="text-xs text-red-300/80 bg-red-500/5 rounded-xl p-4 overflow-auto whitespace-pre-wrap break-all">
                {JSON.stringify(result, null, 2)}
              </pre>
            </div>
          ) : (
            <div>
              <div className="flex items-center gap-2 mb-4">
                <IconCheck className="h-5 w-5 text-emerald-400" />
                <h2 className="text-sm font-semibold text-emerald-400">Planlar Oluşturuldu!</h2>
              </div>

              <p className="text-xs text-zinc-500 mb-3">
                Aşağıdaki değişkenleri Vercel → Settings → Environment Variables&apos;a ekleyin:
              </p>

              <div className="relative">
                <pre className="text-sm text-emerald-300 bg-emerald-500/5 border border-emerald-500/10 rounded-xl p-4 overflow-auto leading-relaxed">
                  {result.envVars}
                </pre>
                <button
                  onClick={handleCopy}
                  className="absolute top-3 right-3 flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs text-zinc-300 hover:bg-white/20 transition-colors"
                >
                  {copied ? (
                    <>
                      <IconCheck className="h-3 w-3 text-emerald-400" />
                      Kopyalandı
                    </>
                  ) : (
                    <>
                      <IconCopy className="h-3 w-3" />
                      Kopyala
                    </>
                  )}
                </button>
              </div>

              <details className="mt-4">
                <summary className="text-xs text-zinc-500 cursor-pointer hover:text-zinc-400">
                  Tam yanıtı göster
                </summary>
                <pre className="mt-2 text-xs text-zinc-400 bg-white/5 rounded-xl p-4 overflow-auto">
                  {JSON.stringify(result.results, null, 2)}
                </pre>
              </details>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
