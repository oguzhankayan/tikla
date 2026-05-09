"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { IconX } from "@tabler/icons-react";

const CONSENT_KEY = "kvkk_consent";

export function KvkkConsentBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem(CONSENT_KEY);
    if (!consent) setVisible(true);
  }, []);

  function accept() {
    localStorage.setItem(CONSENT_KEY, "accepted");
    setVisible(false);
  }

  function reject() {
    localStorage.setItem(CONSENT_KEY, "rejected");
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <div className="fixed bottom-0 inset-x-0 z-[90] p-4 sm:p-6">
      <div className="mx-auto max-w-4xl rounded-2xl border border-zinc-200 bg-white/95 backdrop-blur-md shadow-2xl shadow-black/10 p-5 sm:p-6 [data-dashboard]_&:border-white/10 [data-dashboard]_&:bg-zinc-900/95 [data-dashboard]_&:shadow-black/30">
        <div className="flex items-start gap-4">
          <div className="flex-1 min-w-0">
            <h3 className="text-sm font-semibold text-zinc-900 [[data-dashboard]_&]:text-white">
              Çerez ve Gizlilik Bildirimi
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-zinc-600 [[data-dashboard]_&]:text-zinc-400">
              Bu web sitesi, deneyiminizi iyileştirmek için çerezler kullanmaktadır.
              6698 sayılı Kişisel Verilerin Korunması Kanunu (KVKK) kapsamında,
              kişisel verileriniz gizlilik politikamıza uygun şekilde işlenmektedir.
              Detaylı bilgi için{" "}
              <Link
                href="/cookies"
                className="font-medium text-brand-600 hover:text-brand-700 underline underline-offset-2"
              >
                Çerez Politikamızı
              </Link>{" "}
              ve{" "}
              <Link
                href="/privacy"
                className="font-medium text-brand-600 hover:text-brand-700 underline underline-offset-2"
              >
                Gizlilik Politikamızı
              </Link>{" "}
              inceleyebilirsiniz.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <button
                onClick={accept}
                className="inline-flex items-center rounded-xl bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-zinc-500 focus:ring-offset-2 [[data-dashboard]_&]:bg-white [[data-dashboard]_&]:text-zinc-900 [[data-dashboard]_&]:hover:bg-zinc-100"
              >
                Kabul Et
              </button>
              <button
                onClick={reject}
                className="inline-flex items-center rounded-xl border border-zinc-300 bg-white px-5 py-2.5 text-sm font-medium text-zinc-700 shadow-sm transition-colors hover:bg-zinc-50 focus:outline-none focus:ring-2 focus:ring-zinc-500 focus:ring-offset-2 [[data-dashboard]_&]:border-white/10 [[data-dashboard]_&]:bg-transparent [[data-dashboard]_&]:text-zinc-300 [[data-dashboard]_&]:hover:bg-white/5"
              >
                Reddet
              </button>
              <Link
                href="/cookies"
                className="text-sm font-medium text-zinc-500 hover:text-zinc-700 transition-colors [[data-dashboard]_&]:text-zinc-500 [[data-dashboard]_&]:hover:text-zinc-300"
              >
                Daha Fazla Bilgi
              </Link>
            </div>
          </div>
          <button
            onClick={reject}
            className="flex-shrink-0 rounded-lg p-2.5 -mr-1 text-zinc-400 hover:text-zinc-600 hover:bg-zinc-100 transition-colors [[data-dashboard]_&]:hover:text-zinc-200 [[data-dashboard]_&]:hover:bg-white/10"
            aria-label="Kapat"
          >
            <IconX className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
