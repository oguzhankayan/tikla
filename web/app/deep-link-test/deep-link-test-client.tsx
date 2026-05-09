"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  IconArrowRight,
  IconCopy,
  IconCheck,
  IconExternalLink,
  IconDeviceMobile,
} from "@tabler/icons-react";

interface TestResult {
  original: string;
  deeplink: string;
  platform: string;
}

export function DeepLinkTestClient() {
  const [url, setUrl] = useState("");
  const [result, setResult] = useState<TestResult | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [limitReached, setLimitReached] = useState(false);

  async function handleTest(e: React.FormEvent) {
    e.preventDefault();
    if (!url.trim()) return;

    setLoading(true);
    setError("");
    setResult(null);
    setLimitReached(false);

    try {
      const res = await fetch("/api/deeplink/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });

      if (res.status === 402) {
        setLimitReached(true);
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Deep link test edilemedi. Lütfen tekrar dene.");
        return;
      }

      setResult(data);
    } catch {
      setError("Bağlantı hatası, tekrar deneyin");
    } finally {
      setLoading(false);
    }
  }

  function handleCopy() {
    if (!result) return;
    navigator.clipboard.writeText(result.deeplink).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="mx-auto max-w-2xl px-4 py-20 sm:py-28">
        {/* Logo */}
        <div className="flex justify-center mb-10">
          <Link href="/" className="flex items-center gap-2.5">
            <Image src="/icon-rounded.svg" alt="Tıkla" width={36} height={36} className="rounded-lg" />
            <span className="text-xl font-bold text-zinc-900 tracking-tight">Tıkla</span>
          </Link>
        </div>

        <div className="text-center">
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl">
            Bio linkindeki tıklamaların %25&apos;ini kaybediyorsun
          </h1>
          <p className="mt-4 text-lg text-zinc-500 leading-relaxed">
            Herhangi bir linki buraya yapıştır, deep link versiyonunu hemen oluştur ve farkı gör.
          </p>
        </div>

        {/* Input form */}
        <form onSubmit={handleTest} className="mt-10 flex gap-3">
          <input
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://instagram.com/kullaniciadi"
            className="flex-1 h-14 rounded-2xl border-2 border-zinc-200 px-5 text-base outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10 transition-all"
            required
          />
          <button
            type="submit"
            disabled={loading}
            className="h-14 rounded-2xl bg-brand-600 px-6 text-white font-semibold hover:bg-brand-700 transition-colors whitespace-nowrap disabled:opacity-50 flex items-center gap-2"
          >
            {loading ? "Test ediliyor..." : "Test Et"}
            {!loading && <IconArrowRight className="h-4 w-4" />}
          </button>
        </form>

        {error && (
          <p className="mt-4 text-sm text-red-500 text-center">{error}</p>
        )}

        {/* Limit reached */}
        {limitReached && (
          <div className="mt-8 rounded-2xl border-2 border-zinc-100 bg-zinc-50 p-6 text-center">
            <p className="text-zinc-700 font-medium">3 hakkın doldu</p>
            <p className="text-sm text-zinc-500 mt-1">Sınırsız kullanım için ücretsiz hesap oluştur.</p>
            <Link
              href="/sign-up"
              className="inline-flex items-center gap-2 mt-4 rounded-xl bg-brand-600 px-6 py-2.5 text-white font-semibold text-sm hover:bg-brand-700 transition-colors"
            >
              Ücretsiz Hesap Oluştur
              <IconArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}

        {/* Result */}
        {result && (
          <div className="mt-8 rounded-2xl border-2 border-zinc-100 p-6 space-y-4">
            <div className="text-xs font-medium text-zinc-400 uppercase tracking-wider">
              Platform: {result.platform}
            </div>

            {/* Normal link */}
            <div className="flex items-start gap-3 p-3 rounded-xl bg-red-50">
              <IconExternalLink className="h-5 w-5 text-red-400 mt-0.5 shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-red-700">Normal link</p>
                <p className="text-xs text-red-500 mt-0.5">Tarayıcıda açılır, kullanıcı tekrar giriş yapar</p>
                <p className="text-xs text-zinc-500 mt-1 truncate">{result.original}</p>
              </div>
            </div>

            {/* Deep link */}
            <div className="flex items-start gap-3 p-3 rounded-xl bg-green-50">
              <IconDeviceMobile className="h-5 w-5 text-green-500 mt-0.5 shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-medium text-green-700">Deep link</p>
                  <IconCheck className="h-4 w-4 text-green-500" />
                </div>
                <p className="text-xs text-green-600 mt-0.5">Direkt uygulamada açılır</p>
                <p className="text-xs text-zinc-500 mt-1 truncate">{result.deeplink}</p>
              </div>
              <button
                onClick={handleCopy}
                className="shrink-0 h-8 px-3 rounded-lg border border-green-200 bg-white text-xs font-medium text-green-700 hover:bg-green-50 transition-colors flex items-center gap-1"
              >
                {copied ? (
                  <>
                    <IconCheck className="h-3 w-3" /> Kopyalandı
                  </>
                ) : (
                  <>
                    <IconCopy className="h-3 w-3" /> Kopyala
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* Anonymous usage info */}
        {!limitReached && (
          <div className="mt-8 text-center">
            <p className="text-sm text-zinc-400">Kayıt olmadan 3 hakkın var.</p>
            <Link
              href="/sign-up"
              className="text-sm text-brand-600 hover:text-brand-700 font-medium mt-1 inline-block"
            >
              Sınırsız kullanım için &rarr; Ücretsiz Hesap Oluştur
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
