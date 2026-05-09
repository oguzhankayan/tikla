"use client";

import { useState } from "react";
import {
  IconCopy,
  IconCheck,
  IconGift,
  IconArrowRight,
} from "@tabler/icons-react";
import Link from "next/link";

interface ReferralWidgetProps {
  code: string | null;
  successfulRefs: number;
  proMonthsEarned: number;
}

export function ReferralWidget({ code, successfulRefs, proMonthsEarned }: ReferralWidgetProps) {
  const [copied, setCopied] = useState(false);

  if (!code) return null;

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://tikla.to";
  const inviteUrl = `${appUrl}/davet/${code}`;
  const progress = successfulRefs % 3;
  const justEarned = successfulRefs > 0 && progress === 0;

  function handleCopy() {
    navigator.clipboard.writeText(inviteUrl).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="rounded-2xl border border-white/[0.06] bg-gradient-to-br from-zinc-900/80 to-zinc-900/60 p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-500/10">
            <IconGift className="h-4 w-4 text-brand-400" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white">Davet Et & Kazan</h3>
            <p className="text-[11px] text-zinc-500">3 arkadaş = 1 ay Pro</p>
          </div>
        </div>
        <Link
          href="/dashboard/referral"
          className="text-xs text-zinc-500 hover:text-brand-400 transition-colors flex items-center gap-1"
        >
          Detaylar
          <IconArrowRight className="h-3 w-3" />
        </Link>
      </div>

      {/* Invite link */}
      <div className="flex items-center gap-2">
        <div className="flex-1 h-9 rounded-lg border border-white/[0.06] bg-white/[0.03] px-3 flex items-center">
          <span className="text-xs text-zinc-400 truncate font-mono">
            tikla.to/davet/{code}
          </span>
        </div>
        <button
          onClick={handleCopy}
          className="h-9 px-3 rounded-lg bg-white/[0.06] border border-white/[0.06] text-xs font-medium text-zinc-300 hover:bg-white/[0.1] transition-all flex items-center gap-1.5"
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

      {/* Progress */}
      <div className="mt-4">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-xs text-zinc-400">{progress}/3 davet</span>
          {proMonthsEarned > 0 && (
            <span className="text-xs text-brand-400 font-medium">{proMonthsEarned} ay Pro</span>
          )}
        </div>
        <div className="h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-brand-500 to-brand-600 transition-all duration-500"
            style={{ width: `${(progress / 3) * 100}%` }}
          />
        </div>
      </div>

      {justEarned && (
        <div className="mt-3 rounded-lg bg-brand-500/10 border border-brand-500/20 px-3 py-2 text-center">
          <p className="text-xs text-brand-400 font-medium">
            1 ay Pro hakkın eklendi!
          </p>
        </div>
      )}
    </div>
  );
}
