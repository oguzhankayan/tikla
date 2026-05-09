"use client";

import { motion } from "framer-motion";
import { IconSparkles } from "@tabler/icons-react";
import Link from "next/link";
import { Header } from "@/components/dashboard/header";
import { Button } from "@/components/ui/button";

export function MessagesUpgradeGate() {
  return (
    <div>
      <Header title="Mesajlar" />
      <div className="p-4 sm:p-6 lg:p-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mx-auto max-w-lg py-16"
        >
          <p className="text-2xl mb-4">💬</p>
          <h2 className="text-xl font-bold text-white mb-2">
            Ziyaretçilerinden mesaj al
          </h2>
          <p className="text-sm text-zinc-400 mb-4 leading-relaxed max-w-md">
            Profilini ziyaret edenler sana doğrudan mesaj gönderebilsin.
          </p>

          {/* Concrete example — shows what a message looks like */}
          <div className="rounded-xl border border-white/6 bg-zinc-900/80 p-4 mb-8 max-w-sm">
            <div className="flex items-start gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-white" style={{ backgroundColor: "hsl(210, 35%, 40%)" }}>
                AK
              </div>
              <div>
                <p className="text-xs font-medium text-white">Ahmet K.</p>
                <p className="text-xs text-zinc-400 mt-0.5">Merhaba, ürünleriniz hakkında bilgi almak istiyorum. İletişime geçebilir miyiz?</p>
                <p className="text-[10px] text-zinc-600 mt-1">2 sa önce</p>
              </div>
            </div>
          </div>

          <Link href="/dashboard/billing">
            <Button variant="primary" size="md">
              <IconSparkles className="h-4 w-4 mr-1.5" />
              Pro ile Mesaj Kutusunu Aç
            </Button>
          </Link>
        </motion.div>
      </div>
    </div>
  );
}
