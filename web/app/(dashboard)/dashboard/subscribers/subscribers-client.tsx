"use client";

import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import {
  IconMail,
  IconDownload,
  IconTrash,
  IconCheck,
  IconClock,
  IconUsers,
  IconLoader2,
  IconCrown,
} from "@tabler/icons-react";
import { Header } from "@/components/dashboard/header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useToast } from "@/components/ui/toast";
import { authFetch } from "@/lib/utils/auth-fetch";

interface Subscriber {
  id: string;
  email: string;
  name: string | null;
  source: string | null;
  confirmed: boolean;
  createdAt: string;
}

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.04 } },
};
const item = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { duration: 0.3 } },
};

export function SubscribersClient({ plan }: { plan: string }) {
  const { toast } = useToast();
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [confirmed, setConfirmed] = useState(0);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const isFree = plan === "free";

  const fetchSubscribers = useCallback(async () => {
    try {
      const res = await authFetch("/api/subscribers");
      if (res.ok) {
        const data = await res.json();
        setSubscribers(data.subscribers);
        setTotal(data.total);
        setConfirmed(data.confirmed);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isFree) fetchSubscribers();
    else setLoading(false);
  }, [isFree, fetchSubscribers]);

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      const res = await authFetch("/api/subscribers", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      if (res.ok) {
        setSubscribers((prev) => prev.filter((s) => s.id !== id));
        setTotal((prev) => prev - 1);
        toast("Abone silindi.", "info");
      } else {
        toast("Abone silinemedi.", "error");
      }
    } catch {
      toast("Bağlantı hatası.", "error");
    } finally {
      setDeletingId(null);
    }
  };

  const handleExport = () => {
    window.open("/api/subscribers/export", "_blank");
  };

  if (isFree) {
    return (
      <div>
        <Header title="E-posta Aboneleri" subtitle="Bülten abonelerini yönet" />
        <div className="p-4 sm:p-6 lg:p-8 max-w-3xl">
          <div className="rounded-2xl border border-white/6 bg-zinc-900/80 p-8 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-500/10 mx-auto mb-4">
              <IconCrown className="h-7 w-7 text-brand-400" />
            </div>
            <h3 className="text-lg font-semibold text-white mb-2">
              E-posta toplama Pro özelliği
            </h3>
            <p className="text-sm text-zinc-400 mb-6 max-w-md mx-auto">
              Profil sayfanda e-posta toplama formu göster, aboneleri yönet ve CSV olarak dışa aktar.
            </p>
            <Button
              variant="primary"
              size="sm"
              onClick={() => window.location.href = "/dashboard/billing"}
            >
              Pro'ya Yükselt
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <Header title="E-posta Aboneleri" subtitle="Bülten abonelerini yönet">
        {subscribers.length > 0 && (
          <Button size="sm" variant="secondary" className="gap-1.5" onClick={handleExport}>
            <IconDownload className="h-4 w-4" />
            CSV İndir
          </Button>
        )}
      </Header>

      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="p-4 sm:p-6 lg:p-8 max-w-3xl space-y-6"
      >
        {/* Stats */}
        <motion.div variants={item} className="grid grid-cols-2 gap-4">
          <div className="rounded-2xl border border-white/6 bg-zinc-900/80 p-4">
            <div className="flex items-center gap-2 mb-1">
              <IconUsers className="h-4 w-4 text-zinc-500" />
              <span className="text-xs text-zinc-500">Toplam Abone</span>
            </div>
            <p className="text-2xl font-bold text-white">{total}</p>
          </div>
          <div className="rounded-2xl border border-white/6 bg-zinc-900/80 p-4">
            <div className="flex items-center gap-2 mb-1">
              <IconCheck className="h-4 w-4 text-emerald-500" />
              <span className="text-xs text-zinc-500">Onaylı</span>
            </div>
            <p className="text-2xl font-bold text-white">{confirmed}</p>
          </div>
        </motion.div>

        {/* Subscriber list */}
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <IconLoader2 className="h-6 w-6 text-zinc-500 animate-spin" />
          </div>
        ) : subscribers.length === 0 ? (
          <motion.div variants={item}>
            <div className="flex flex-col items-center justify-center py-16 rounded-2xl border border-dashed border-white/6 bg-white/[0.02]">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-zinc-800/80 mb-4">
                <IconMail className="h-7 w-7 text-zinc-600" />
              </div>
              <p className="text-sm text-zinc-400 font-medium mb-1">Henüz abone yok</p>
              <p className="text-xs text-zinc-600 max-w-xs text-center">
                Profil sayfanda e-posta toplamayı aktifleştir. Ziyaretçiler formdan abone olabilir.
              </p>
            </div>
          </motion.div>
        ) : (
          <motion.div variants={item} className="space-y-2">
            {subscribers.map((sub) => (
              <div
                key={sub.id}
                className="flex items-center gap-3 rounded-xl border border-white/6 bg-zinc-900/80 px-4 py-3"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white/5 flex-shrink-0">
                  <IconMail className="h-4 w-4 text-zinc-500" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm text-white truncate">{sub.email}</p>
                    {sub.confirmed ? (
                      <Badge className="bg-emerald-500/15 text-emerald-400 border-0 text-[9px] px-1.5 py-0">Onaylı</Badge>
                    ) : (
                      <Badge className="bg-amber-500/15 text-amber-400 border-0 text-[9px] px-1.5 py-0">Bekliyor</Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-2 mt-0.5">
                    {sub.name && <span className="text-xs text-zinc-500">{sub.name}</span>}
                    <span className="text-xs text-zinc-600 flex items-center gap-1">
                      <IconClock className="h-3 w-3" />
                      {new Date(sub.createdAt).toLocaleDateString("tr-TR", { day: "numeric", month: "short" })}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => handleDelete(sub.id)}
                  disabled={deletingId === sub.id}
                  className="text-zinc-600 hover:text-red-400 transition-colors p-1.5 rounded-lg hover:bg-white/5"
                >
                  {deletingId === sub.id ? (
                    <IconLoader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <IconTrash className="h-4 w-4" />
                  )}
                </button>
              </div>
            ))}
          </motion.div>
        )}

        {/* Info */}
        <motion.div variants={item}>
          <p className="text-xs text-zinc-600">
            E-posta toplamayı profil düzenleme sayfasından aktifleştirebilirsin. Aboneler double opt-in ile doğrulanır (KVKK uyumlu).
          </p>
        </motion.div>
      </motion.div>
    </div>
  );
}
