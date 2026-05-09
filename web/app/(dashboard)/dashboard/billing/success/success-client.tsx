"use client";

import { motion } from "framer-motion";
import { IconCircleCheck, IconArrowRight, IconSparkles } from "@tabler/icons-react";
import Link from "next/link";

interface SuccessProps {
  plan: string;
  cycle: string;
  price: string;
  hasTrial: boolean;
  nextChargeDate: string | null;
}

export function SuccessClient({ plan, cycle, price, hasTrial, nextChargeDate }: SuccessProps) {
  return (
    <div className="min-h-[80vh] flex items-center justify-center p-4 relative overflow-hidden">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="text-center max-w-md relative z-10"
      >
        {/* Success icon */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", damping: 12, stiffness: 200, delay: 0.2 }}
          className="mx-auto mb-6"
        >
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-emerald-500/10 mx-auto ring-1 ring-emerald-500/20">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", damping: 10, stiffness: 300, delay: 0.4 }}
            >
              <IconCircleCheck className="h-10 w-10 text-emerald-400" />
            </motion.div>
          </div>
        </motion.div>

        {/* Heading */}
        <motion.h1
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="text-2xl font-bold text-white mb-2"
        >
          Tıkla {plan} planına hoş geldin!
        </motion.h1>

        {/* Summary */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mb-8"
        >
          {hasTrial && nextChargeDate ? (
            <p className="text-sm text-zinc-400 leading-relaxed">
              {plan} aboneliğin başladı. İlk 14 gün ücretsiz —{" "}
              {nextChargeDate} tarihinden itibaren ₺{price}/{cycle}.
            </p>
          ) : nextChargeDate ? (
            <p className="text-sm text-zinc-400 leading-relaxed">
              {plan} aboneliğin aktif. Sonraki ödeme {nextChargeDate} tarihinde, ₺{price}/{cycle}.
            </p>
          ) : (
            <p className="text-sm text-zinc-400 leading-relaxed">
              {plan} aboneliğin aktif edildi.
            </p>
          )}
        </motion.div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="flex flex-col items-center gap-3"
        >
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-6 py-3 text-sm font-semibold text-white hover:bg-brand-500 transition-colors"
          >
            <IconSparkles className="h-4 w-4" />
            Yeni Özellikleri Keşfet
          </Link>
          <Link
            href="/dashboard/billing"
            className="text-xs text-zinc-500 hover:text-zinc-300 transition-colors"
          >
            Abonelik detayları
          </Link>
        </motion.div>
      </motion.div>
    </div>
  );
}
