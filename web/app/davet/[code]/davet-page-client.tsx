"use client";

import Link from "next/link";
import Image from "next/image";
import { IconArrowRight } from "@tabler/icons-react";
import { getImageUrl } from "@/lib/image-url";

interface DavetPageClientProps {
  displayName: string;
  avatarUrl: string | null;
  code: string;
}

export function DavetPageClient({ displayName, avatarUrl, code }: DavetPageClientProps) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-white px-4">
      <div className="w-full max-w-sm flex flex-col items-center text-center gap-6">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2">
          <Image src="/icon-rounded.svg" alt="Tıkla" width={28} height={28} className="rounded-lg" />
          <span className="text-base font-bold text-zinc-900 tracking-tight">Tıkla</span>
        </Link>

        {/* Avatar */}
        {avatarUrl ? (
          <img
            src={getImageUrl(avatarUrl, 128)}
            alt={displayName}
            className="w-14 h-14 rounded-full object-cover ring-2 ring-zinc-100"
          />
        ) : (
          <div className="w-14 h-14 rounded-full bg-brand-500 flex items-center justify-center text-white font-bold text-xl">
            {displayName.charAt(0).toUpperCase()}
          </div>
        )}

        {/* Benefit — the hook */}
        <div className="rounded-xl bg-brand-50 border border-brand-100 px-4 py-2.5">
          <p className="text-sm font-semibold text-brand-700">
            🎁 Kayıt ol, arkadaşına 1 ay Pro hediye et
          </p>
        </div>

        {/* Text */}
        <div>
          <h1 className="text-xl font-bold text-zinc-900">
            {displayName} seni Tıkla&apos;ya davet etti
          </h1>
          <p className="mt-2 text-zinc-500 text-sm leading-relaxed">
            Tüm linklerini tek sayfada topla.
            <br />
            Senin kaydın, {displayName}&apos;e 1 ay Pro hediye eder.
          </p>
        </div>

        {/* CTA */}
        <Link
          href={`/sign-up?invite=${code}`}
          className="inline-flex items-center gap-2 rounded-2xl bg-zinc-900 px-8 py-3.5 text-white font-semibold text-base hover:bg-zinc-800 transition-colors shadow-sm"
        >
          Ücretsiz Başla
          <IconArrowRight className="h-4 w-4" />
        </Link>

        <p className="text-xs text-zinc-400">
          Ücretsiz · kredi kartı gerekmez
        </p>
      </div>
    </div>
  );
}
