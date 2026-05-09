"use client";

import { useSearchParams } from "next/navigation";
import { useState, useEffect, Suspense } from "react";

function UnsubscribeContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const type = searchParams.get("type") || "digest";
  const [status, setStatus] = useState<"loading" | "success" | "error">(
    "loading",
  );

  useEffect(() => {
    if (!token) {
      setStatus("error");
      return;
    }

    fetch("/api/unsubscribe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, type }),
    })
      .then((res) => {
        setStatus(res.ok ? "success" : "error");
      })
      .catch(() => setStatus("error"));
  }, [token]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-zinc-50 to-zinc-100 px-4">
      <div className="w-full max-w-sm text-center">
        <h1 className="text-2xl font-bold tracking-tight mb-2">
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-brand-600 to-brand-500">
            Tıkla
          </span>
        </h1>

        {status === "loading" && (
          <p className="text-sm text-zinc-500 mt-6">İşleniyor...</p>
        )}

        {status === "success" && (
          <div className="mt-6 rounded-2xl border border-zinc-200 bg-white p-8">
            <div className="text-3xl mb-3">✓</div>
            <h2 className="text-lg font-semibold text-zinc-900 mb-2">
              Başarıyla çıktın
            </h2>
            <p className="text-sm text-zinc-500">
              Artık haftalık analytics özeti e-postaları almayacaksın.
            </p>
          </div>
        )}

        {status === "error" && (
          <div className="mt-6 rounded-2xl border border-zinc-200 bg-white p-8">
            <h2 className="text-lg font-semibold text-zinc-900 mb-2">
              Abonelikten çıkılamadı
            </h2>
            <p className="text-sm text-zinc-500">
              Geçersiz veya süresi dolmuş link. Ayarlar sayfasından da devre
              dışı bırakabilirsin.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default function UnsubscribePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <p className="text-sm text-zinc-500">Yükleniyor...</p>
        </div>
      }
    >
      <UnsubscribeContent />
    </Suspense>
  );
}
