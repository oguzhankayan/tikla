"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  IconCopy,
  IconCheck,
  IconClock,
  IconCircleCheck,
  IconSparkles,
} from "@tabler/icons-react";
import { Header } from "@/components/dashboard/header";
import { cn } from "@/lib/utils";

interface ReferralProps {
  username: string;
  referral: { code: string; successfulRefs: number; proMonthsEarned: number } | null;
  recentReferrals: {
    id: string;
    converted: boolean;
    createdAt: string | null;
    convertedAt: string | null;
  }[];
}

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.08 } },
};
const item = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0 },
};

export function ReferralPageClient({ username, referral, recentReferrals }: ReferralProps) {
  const [copied, setCopied] = useState(false);

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://tikla.to";
  const inviteUrl = referral ? `${appUrl}/davet/${referral.code}` : null;
  const progress = referral ? referral.successfulRefs % 3 : 0;

  function handleCopy() {
    if (!inviteUrl) return;
    navigator.clipboard.writeText(inviteUrl).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const totalVisits = recentReferrals.length;
  const totalConverted = recentReferrals.filter((r) => r.converted).length;

  return (
    <div>
      <Header title="Davet Et" />

      <div className="p-4 sm:p-6 lg:p-8 max-w-3xl">
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
        >
          {/* Hero */}
          <motion.div variants={item} className="mb-8">
            <h1 className="text-2xl font-bold text-white">Davet Et & Kazan 🎁</h1>
            <p className="text-sm text-zinc-400 mt-1">
              Arkadaşlarını davet et, her 3 başarılı davette <span className="text-white font-medium">1 ay ücretsiz Pro</span> kazan
            </p>
          </motion.div>

          {referral ? (
            <>
              {/* How it works — simple inline, not card grid */}
              <motion.div variants={item} className="mb-6">
                <div className="flex flex-col sm:flex-row gap-4 sm:gap-8 text-sm">
                  <div className="flex items-center gap-2">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/6 text-[11px] font-bold text-zinc-400">1</span>
                    <span className="text-zinc-400">Linkini paylaş</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/6 text-[11px] font-bold text-zinc-400">2</span>
                    <span className="text-zinc-400">Arkadaşın kaydolsun</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/6 text-[11px] font-bold text-zinc-400">3</span>
                    <span className="text-zinc-400">Pro kazan</span>
                  </div>
                </div>
              </motion.div>

              {/* Invite link + progress — combined card */}
              <motion.div variants={item} className="rounded-2xl border border-white/6 bg-zinc-900/80 p-6 mb-6">
                <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-3">Davet linkin</p>

                <div className="flex items-center gap-2 mb-6">
                  <div className="flex-1 h-11 rounded-xl border border-white/6 bg-white/[0.03] px-4 flex items-center overflow-hidden">
                    <span className="text-sm text-zinc-300 truncate font-mono">
                      tikla.to/davet/{referral.code}
                    </span>
                  </div>
                  <button
                    onClick={handleCopy}
                    className={cn(
                      "h-11 px-5 rounded-xl text-sm font-medium text-white transition-all flex items-center gap-2 shrink-0",
                      copied
                        ? "bg-emerald-600"
                        : "bg-brand-600 hover:bg-brand-500"
                    )}
                  >
                    {copied ? (
                      <><IconCheck className="h-4 w-4" /> Kopyalandı</>
                    ) : (
                      <><IconCopy className="h-4 w-4" /> Kopyala</>
                    )}
                  </button>
                </div>

                {/* Progress */}
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-zinc-400">
                    <span className="text-white font-semibold">{progress}</span>/3 davet
                  </span>
                  {referral.proMonthsEarned > 0 && (
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-brand-400">
                      <IconSparkles className="h-3 w-3" />
                      {referral.proMonthsEarned} ay kazanıldı
                    </span>
                  )}
                </div>
                <div className="h-2 rounded-full bg-white/6 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${(progress / 3) * 100}%` }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                    className="h-full rounded-full bg-brand-500"
                  />
                </div>
                <p className="text-xs text-zinc-600 mt-2">
                  {3 - progress} davet daha → 1 ay ücretsiz Pro
                </p>
              </motion.div>

              {/* Stats — inline row, not card grid */}
              <motion.div variants={item} className="flex flex-wrap gap-6 mb-8 px-1">
                <div>
                  <p className="text-2xl font-bold text-white tabular-nums">{totalVisits}</p>
                  <p className="text-xs text-zinc-500">ziyaret</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-white tabular-nums">{totalConverted}</p>
                  <p className="text-xs text-zinc-500">kayıt</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-white tabular-nums">{referral.proMonthsEarned}</p>
                  <p className="text-xs text-zinc-500">ay Pro</p>
                </div>
                {totalVisits > 0 && (
                  <div>
                    <p className="text-2xl font-bold text-white tabular-nums">%{Math.round((totalConverted / totalVisits) * 100)}</p>
                    <p className="text-xs text-zinc-500">dönüşüm</p>
                  </div>
                )}
              </motion.div>

              {/* Recent referrals */}
              {recentReferrals.length > 0 && (
                <motion.div variants={item} className="rounded-2xl border border-white/6 bg-zinc-900/80 p-5">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Son davetler</h3>
                    <span className="text-xs text-zinc-600">{recentReferrals.length} davet</span>
                  </div>
                  <div className="space-y-1">
                    {recentReferrals.map((ref) => (
                      <div
                        key={ref.id}
                        className="flex items-center justify-between rounded-xl py-2.5 px-3 hover:bg-white/[0.02] transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          {ref.converted ? (
                            <IconCircleCheck className="h-4 w-4 text-emerald-400 shrink-0" />
                          ) : (
                            <IconClock className="h-4 w-4 text-zinc-600 shrink-0" />
                          )}
                          <span className={cn(
                            "text-sm",
                            ref.converted ? "text-white font-medium" : "text-zinc-500"
                          )}>
                            {ref.converted ? "Kayıt oldu" : "Ziyaret etti"}
                          </span>
                        </div>
                        <span className="text-xs text-zinc-600 tabular-nums">
                          {ref.createdAt
                            ? new Date(ref.createdAt).toLocaleDateString("tr-TR", {
                                day: "numeric",
                                month: "short",
                              })
                            : ""}
                        </span>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </>
          ) : (
            <motion.div variants={item} className="rounded-2xl border border-white/6 bg-zinc-900/80 p-10 text-center">
              <p className="text-2xl mb-3">🎁</p>
              <h3 className="text-base font-semibold text-zinc-300 mb-1">Davet Kodun Hazırlanıyor</h3>
              <p className="text-sm text-zinc-500 max-w-xs mx-auto">
                Onboarding tamamlandıktan sonra davet kodun otomatik oluşturulur.
              </p>
            </motion.div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
