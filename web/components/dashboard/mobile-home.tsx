"use client";

import Link from "next/link";
import {
  IconExternalLink,
  IconCopy,
  IconCheck,
  IconLink,
  IconPalette,
  IconChartBar,
  IconSettings,
  IconPlus,
  IconUsers,
  IconMessage,
  IconQrcode,
  IconDeviceMobile,
  IconShare,
} from "@tabler/icons-react";
import { useState } from "react";
import { getImageUrl } from "@/lib/image-url";

interface MobileHomeProps {
  username: string;
  displayName: string | null;
  avatarUrl: string | null;
  bio: string | null;
  linkCount: number;
}

export function MobileHome({ username, displayName, avatarUrl, bio, linkCount }: MobileHomeProps) {
  const [copied, setCopied] = useState(false);
  const bioLink = `tikla.to/${username}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(`https://${bioLink}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ url: `https://${bioLink}` });
      } catch {}
    } else {
      handleCopy();
    }
  };

  return (
    <div className="lg:hidden min-h-screen bg-zinc-950 pb-24">
      {/* Profile header card */}
      <div className="px-4 pt-6 pb-4">
        <div className="rounded-2xl border border-white/10 bg-zinc-900/80 p-5">
          <div className="flex items-center gap-4">
            {avatarUrl ? (
              <img
                src={getImageUrl(avatarUrl, 128)}
                alt={displayName || username}
                className="w-16 h-16 rounded-full object-cover border-2 border-white/10"
              />
            ) : (
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-brand-500 to-brand-300 border-2 border-white/10" />
            )}
            <div className="flex-1 min-w-0">
              <h1 className="text-lg font-bold text-white truncate">
                {displayName || `@${username}`}
              </h1>
              {bio && (
                <p className="text-xs text-zinc-500 truncate mt-0.5">{bio}</p>
              )}
            </div>
          </div>

          {/* Bio link with actions */}
          <div className="mt-4 flex items-center gap-2">
            <div className="flex-1 flex items-center gap-2 rounded-xl border border-white/10 bg-zinc-800/60 px-3 py-2.5">
              <span className="text-xs text-zinc-400 truncate">{bioLink}</span>
            </div>
            <button
              onClick={handleCopy}
              aria-label={copied ? "Kopyalandı" : "Linki kopyala"}
              className="flex items-center justify-center rounded-xl border border-white/10 bg-zinc-800/60 p-2.5 text-zinc-400 hover:text-white transition-colors"
            >
              {copied ? <IconCheck className="h-4 w-4 text-emerald-400" /> : <IconCopy className="h-4 w-4" />}
            </button>
            <button
              onClick={handleShare}
              aria-label="Paylaş"
              className="flex items-center justify-center rounded-xl border border-white/10 bg-zinc-800/60 p-2.5 text-zinc-400 hover:text-white transition-colors"
            >
              <IconShare className="h-4 w-4" />
            </button>
            <a
              href={`https://${bioLink}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Sayfayı görüntüle"
              className="flex items-center justify-center rounded-xl bg-brand-600 p-2.5 text-white hover:bg-brand-500 transition-colors"
            >
              <IconExternalLink className="h-4 w-4" />
            </a>
          </div>
        </div>
      </div>

      {/* Quick actions grid */}
      <div className="px-4 mb-4">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-3 px-1">
          Hızlı İşlemler
        </h2>
        <div className="grid grid-cols-2 gap-2.5">
          <Link
            href={`/dashboard/${username}`}
            className="flex items-center gap-3 rounded-xl border border-white/10 bg-zinc-900/80 p-4 hover:border-white/20 transition-colors"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-500/10">
              <IconPlus className="h-5 w-5 text-brand-400" />
            </div>
            <div>
              <p className="text-sm font-medium text-white">Bağlantı Ekle</p>
              <p className="text-[10px] text-zinc-500">{linkCount} bağlantı</p>
            </div>
          </Link>

          <Link
            href="/dashboard/appearance"
            className="flex items-center gap-3 rounded-xl border border-white/10 bg-zinc-900/80 p-4 hover:border-white/20 transition-colors"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-pink-500/10">
              <IconPalette className="h-5 w-5 text-pink-400" />
            </div>
            <div>
              <p className="text-sm font-medium text-white">Görünüm</p>
              <p className="text-[10px] text-zinc-500">Tema & renkler</p>
            </div>
          </Link>

          <Link
            href="/dashboard/analytics"
            className="flex items-center gap-3 rounded-xl border border-white/10 bg-zinc-900/80 p-4 hover:border-white/20 transition-colors"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10">
              <IconChartBar className="h-5 w-5 text-emerald-400" />
            </div>
            <div>
              <p className="text-sm font-medium text-white">Analitik</p>
              <p className="text-[10px] text-zinc-500">Ziyaretçi verileri</p>
            </div>
          </Link>

          <Link
            href="/dashboard/messages"
            className="flex items-center gap-3 rounded-xl border border-white/10 bg-zinc-900/80 p-4 hover:border-white/20 transition-colors"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10">
              <IconMessage className="h-5 w-5 text-blue-400" />
            </div>
            <div>
              <p className="text-sm font-medium text-white">Mesajlar</p>
              <p className="text-[10px] text-zinc-500">Gelen mesajlar</p>
            </div>
          </Link>

          <Link
            href="/dashboard/qr"
            className="flex items-center gap-3 rounded-xl border border-white/10 bg-zinc-900/80 p-4 hover:border-white/20 transition-colors"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/10">
              <IconQrcode className="h-5 w-5 text-amber-400" />
            </div>
            <div>
              <p className="text-sm font-medium text-white">QR Kod</p>
              <p className="text-[10px] text-zinc-500">İndir & paylaş</p>
            </div>
          </Link>

          <Link
            href="/dashboard/deeplinks"
            className="flex items-center gap-3 rounded-xl border border-white/10 bg-zinc-900/80 p-4 hover:border-white/20 transition-colors"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/10">
              <IconDeviceMobile className="h-5 w-5 text-cyan-400" />
            </div>
            <div>
              <p className="text-sm font-medium text-white">Deep Links</p>
              <p className="text-[10px] text-zinc-500">Uygulama yönlendirme</p>
            </div>
          </Link>
        </div>
      </div>

      {/* More options */}
      <div className="px-4">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-3 px-1">
          Yönetim
        </h2>
        <div className="space-y-1.5">
          <Link
            href="/dashboard/agency"
            className="flex items-center gap-3 rounded-xl border border-white/10 bg-zinc-900/80 px-4 py-3 hover:border-white/20 transition-colors"
          >
            <IconUsers className="h-4 w-4 text-zinc-500" />
            <span className="text-sm text-zinc-300">Ajans</span>
          </Link>
          <Link
            href="/dashboard/settings"
            className="flex items-center gap-3 rounded-xl border border-white/10 bg-zinc-900/80 px-4 py-3 hover:border-white/20 transition-colors"
          >
            <IconSettings className="h-4 w-4 text-zinc-500" />
            <span className="text-sm text-zinc-300">Ayarlar</span>
          </Link>
          <Link
            href={`/dashboard/${username}`}
            className="flex items-center gap-3 rounded-xl border border-white/10 bg-zinc-900/80 px-4 py-3 hover:border-white/20 transition-colors"
          >
            <IconLink className="h-4 w-4 text-zinc-500" />
            <span className="text-sm text-zinc-300">Tüm Bağlantılar</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
