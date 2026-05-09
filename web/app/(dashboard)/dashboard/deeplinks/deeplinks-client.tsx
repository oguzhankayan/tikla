"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  IconLink,
  IconPlus,
  IconCopy,
  IconCheck,
  IconTrash,
  IconExternalLink,
  IconBolt,
  IconPointer,
  IconLoader2,
  IconLock,
  IconSearch,
  IconArrowUpRight,
  IconSparkles,
  IconGlobe,
} from "@tabler/icons-react";
import { Header } from "@/components/dashboard/header";
import { cn } from "@/lib/utils";
import { authFetch } from "@/lib/utils/auth-fetch";

interface Deeplink {
  id: string;
  code: string;
  originalUrl: string;
  platform: string | null;
  title: string | null;
  clickCount: number;
  isActive: boolean;
  createdAt: string;
}

interface DeeplinksClientProps {
  username: string;
  plan: string;
}

const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://tikla.to";

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.05 } },
};
const item = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0 },
};

const PLATFORM_COLORS: Record<string, string> = {
  youtube: "bg-red-500/10 text-red-400 border-red-500/20",
  instagram: "bg-pink-500/10 text-pink-400 border-pink-500/20",
  twitter: "bg-sky-500/10 text-sky-400 border-sky-500/20",
  spotify: "bg-green-500/10 text-green-400 border-green-500/20",
  tiktok: "bg-fuchsia-500/10 text-fuchsia-400 border-fuchsia-500/20",
  default: "bg-brand-500/10 text-brand-400 border-brand-500/20",
};

export function DeeplinksClient({ username, plan }: DeeplinksClientProps) {
  const [deeplinks, setDeeplinks] = useState<Deeplink[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [url, setUrl] = useState("");
  const [title, setTitle] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const hasAccess = true; // Deep links available for all plans

  const fetchDeeplinks = useCallback(async () => {
    try {
      const res = await authFetch("/api/deeplinks");
      if (res.ok) {
        const data = await res.json();
        setDeeplinks(data.deeplinks);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (hasAccess) fetchDeeplinks();
    else setLoading(false);
  }, [hasAccess, fetchDeeplinks]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;

    setCreating(true);
    setError(null);

    try {
      const res = await authFetch("/api/deeplinks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ originalUrl: url, title: title || undefined }),
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.error || "Link oluşturulamadı");
        return;
      }

      const data = await res.json();
      setDeeplinks((prev) => [data.deeplink, ...prev]);
      setUrl("");
      setTitle("");
      setShowForm(false);
    } catch {
      setError("Link oluşturulamadı. Tekrar deneyin.");
    } finally {
      setCreating(false);
    }
  };

  const handleCopy = async (code: string, id: string) => {
    try {
      await navigator.clipboard.writeText(`${appUrl}/dl/${code}`);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // fallback
    }
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      const res = await authFetch(`/api/deeplinks/${id}`, { method: "DELETE" });
      if (res.ok) {
        setDeeplinks((prev) => prev.filter((d) => d.id !== id));
      }
    } catch {
      // ignore
    } finally {
      setDeletingId(null);
    }
  };

  const filtered = deeplinks.filter(
    (dl) =>
      !searchQuery ||
      (dl.title?.toLowerCase().includes(searchQuery.toLowerCase())) ||
      dl.originalUrl.toLowerCase().includes(searchQuery.toLowerCase()) ||
      dl.code.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalClicks = deeplinks.reduce((sum, dl) => sum + dl.clickCount, 0);

  return (
    <div className="flex-1 flex flex-col min-h-0">
      <Header title="Deep Links" />

      <div className="flex-1 overflow-y-auto">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {/* Page Header */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6"
          >
            <h1 className="text-2xl font-bold text-white">Deep Links</h1>
            <p className="text-sm text-zinc-500 mt-1">
              URL&apos;lerin uygulamalarda direkt açılsın
              {hasAccess && deeplinks.length > 0 && (
                <span className="text-zinc-600"> · {deeplinks.length} link · {totalClicks.toLocaleString()} tıklama</span>
              )}
            </p>
          </motion.div>

          {/* No Access State */}
          {!hasAccess && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-2xl border border-white/6 bg-zinc-900/80 overflow-hidden"
            >
              {/* Before/After comparison */}
              <div className="p-6 sm:p-8 space-y-6">
                <div>
                  <h2 className="text-lg font-bold text-white mb-1">
                    Linkler uygulamada açılsın ⚡
                  </h2>
                  <p className="text-sm text-zinc-400">
                    Deep link, ziyaretçileri tarayıcı yerine doğrudan uygulamaya yönlendirir.
                  </p>
                </div>

                {/* Concrete example */}
                <div className="grid sm:grid-cols-2 gap-3">
                  <div className="rounded-xl border border-white/6 bg-white/4 p-4">
                    <p className="text-[10px] font-medium text-zinc-500 uppercase tracking-wider mb-2">Normal link</p>
                    <div className="flex items-center gap-2">
                      <IconGlobe className="h-4 w-4 text-zinc-500 shrink-0" />
                      <span className="text-sm text-zinc-400">Tarayıcıda açılır</span>
                    </div>
                    <p className="text-xs text-zinc-600 mt-1.5 font-mono">instagram.com/oguzhan</p>
                  </div>
                  <div className="rounded-xl border border-brand-500/20 bg-brand-500/5 p-4">
                    <p className="text-[10px] font-medium text-brand-400 uppercase tracking-wider mb-2">Deep link</p>
                    <div className="flex items-center gap-2">
                      <IconBolt className="h-4 w-4 text-brand-400 shrink-0" />
                      <span className="text-sm text-white">Instagram uygulamasında açılır</span>
                    </div>
                    <p className="text-xs text-brand-300/60 mt-1.5 font-mono">tikla.to/dl/abc</p>
                  </div>
                </div>

                <div className="flex items-center gap-4 pt-2">
                  <a
                    href="/dashboard/billing"
                    className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-500 transition-colors"
                  >
                    <IconSparkles className="h-4 w-4" />
                    Pro&apos;ya Geç
                  </a>
                  <span className="text-xs text-zinc-500">Tüm platformlar · Tıklama takibi</span>
                </div>
              </div>
            </motion.div>
          )}

          {hasAccess && (
            <motion.div
              variants={container}
              initial="hidden"
              animate="show"
              className="space-y-6"
            >
              {/* Create + IconSearch Bar */}
              <motion.div variants={item} className="flex flex-col sm:flex-row gap-3">
                <button
                  onClick={() => setShowForm(true)}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-500 transition-colors shadow-sm shrink-0"
                >
                  <IconPlus className="h-4 w-4" />
                  Yeni Deep Link
                </button>
                {deeplinks.length > 0 && (
                  <div className="relative flex-1">
                    <IconSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
                    <input
                      type="text"
                      placeholder="Ara..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full rounded-xl border border-white/6 bg-white/4 py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-brand-500/50 focus:ring-1 focus:ring-brand-500/20 transition-all"
                    />
                  </div>
                )}
              </motion.div>

              {/* Create Form */}
              <AnimatePresence>
                {showForm && (
                  <motion.form
                    initial={{ opacity: 0, height: 0, marginTop: 0 }}
                    animate={{ opacity: 1, height: "auto", marginTop: 0 }}
                    exit={{ opacity: 0, height: 0, marginTop: 0 }}
                    onSubmit={handleCreate}
                    className="rounded-2xl border border-brand-500/20 bg-brand-500/[0.03] overflow-hidden"
                  >
                    <div className="p-5 space-y-4">
                      <div className="flex items-center gap-2 mb-1">
                        <IconBolt className="h-4 w-4 text-brand-400" />
                        <h3 className="text-sm font-semibold text-white">Yeni Deep Link Oluştur</h3>
                      </div>
                      <div className="space-y-4">
                        <div>
                          <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                            URL
                          </label>
                          <input
                            type="url"
                            value={url}
                            onChange={(e) => setUrl(e.target.value)}
                            placeholder="https://youtube.com/watch?v=..."
                            className="w-full rounded-xl border border-white/6 bg-white/4 px-4 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500/30 transition-all"
                            required
                            autoFocus
                          />
                          <p className="text-[10px] text-zinc-600 mt-1">Platform otomatik algılanır</p>
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                            Başlık (opsiyonel)
                          </label>
                          <input
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="Örn: YouTube kanalım"
                            className="w-full rounded-xl border border-white/6 bg-white/4 px-4 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500/30 transition-all"
                          />
                        </div>
                      </div>

                      {error && (
                        <div className="rounded-lg bg-red-500/10 border border-red-500/20 px-3 py-2">
                          <p className="text-xs text-red-400">{error}</p>
                        </div>
                      )}

                      <div className="flex items-center gap-3 pt-1">
                        <button
                          type="submit"
                          disabled={creating || !url.trim()}
                          className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-500 transition-colors disabled:opacity-50 shadow-sm"
                        >
                          {creating ? (
                            <IconLoader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <IconBolt className="h-4 w-4" />
                          )}
                          Deep Link Oluştur
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setShowForm(false);
                            setError(null);
                          }}
                          className="rounded-xl px-4 py-2.5 text-sm text-zinc-400 hover:text-white hover:bg-white/4 transition-colors"
                        >
                          İptal
                        </button>
                      </div>
                    </div>
                  </motion.form>
                )}
              </AnimatePresence>

              {/* Deep Links List */}
              {loading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="rounded-2xl border border-white/6 bg-zinc-900/80 p-5 animate-pulse">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-xl bg-zinc-800" />
                        <div className="flex-1">
                          <div className="h-4 w-32 bg-zinc-800 rounded mb-2" />
                          <div className="h-3 w-48 bg-zinc-800/60 rounded" />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : filtered.length === 0 && deeplinks.length === 0 ? (
                <motion.div
                  variants={item}
                  className="rounded-2xl border border-white/6 bg-zinc-900/50 p-12 text-center"
                >
                  <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-zinc-800/80 border border-white/4">
                    <IconLink className="h-6 w-6 text-zinc-500" />
                  </div>
                  <h3 className="text-base font-semibold text-white mb-1">Henüz link yok</h3>
                  <p className="text-sm text-zinc-500 max-w-xs mx-auto">
                    İlk linkinizi oluşturun — paylaştığınız URL&apos;ler tarayıcı yerine uygulamada açılsın.
                  </p>
                </motion.div>
              ) : filtered.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-sm text-zinc-500">Aramanızla eşleşen deep link bulunamadı</p>
                </div>
              ) : (
                <motion.div
                  variants={container}
                  initial="hidden"
                  animate="show"
                  className="space-y-3"
                >
                  {filtered.map((dl) => {
                    const platformClass = dl.platform
                      ? PLATFORM_COLORS[dl.platform.toLowerCase()] || PLATFORM_COLORS.default
                      : null;

                    const iconStyles = platformClass
                      ? platformClass.split(" ")
                      : ["bg-white/6", "text-zinc-400", "border-white/4"];
                    const iconBg = iconStyles[0] || "bg-white/6";
                    const iconText = iconStyles[1] || "text-zinc-400";

                    return (
                      <motion.div
                        key={dl.id}
                        variants={item}
                        layout
                        className="group rounded-2xl border border-white/6 bg-zinc-900/80 hover:border-white/10 transition-all duration-200"
                      >
                        <div className="p-4 sm:p-5">
                          <div className="flex items-start justify-between gap-4">
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2.5 mb-2">
                                <div className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-xl", iconBg)}>
                                  <IconBolt className={cn("h-4 w-4", iconText)} />
                                </div>
                                <div className="min-w-0">
                                  {dl.title && (
                                    <p className="text-sm font-semibold text-white truncate">
                                      {dl.title}
                                    </p>
                                  )}
                                  <div className="flex items-center gap-1.5">
                                    <span className="text-xs text-brand-300 font-mono truncate">
                                      {appUrl.replace("https://", "")}/dl/{dl.code}
                                    </span>
                                  </div>
                                </div>
                              </div>
                              <p className="text-xs text-zinc-500 truncate pl-[46px]">
                                <IconArrowUpRight className="inline h-3 w-3 mr-1 text-zinc-600" />
                                {dl.originalUrl}
                              </p>
                            </div>

                            <div className="flex items-center gap-1.5 shrink-0">
                              <div className="flex items-center gap-1.5 rounded-lg bg-white/4 border border-white/4 px-3 py-1.5">
                                <IconPointer className="h-3.5 w-3.5 text-zinc-400" />
                                <span className="text-xs text-zinc-300 font-semibold tabular-nums">
                                  {dl.clickCount.toLocaleString()}
                                </span>
                              </div>
                              <button
                                onClick={() => handleCopy(dl.code, dl.id)}
                                className="rounded-lg p-2 text-zinc-500 hover:text-white hover:bg-white/6 transition-colors"
                                title="Kopyala"
                              >
                                {copiedId === dl.id ? (
                                  <IconCheck className="h-4 w-4 text-emerald-400" />
                                ) : (
                                  <IconCopy className="h-4 w-4" />
                                )}
                              </button>
                              <a
                                href={`${appUrl}/dl/${dl.code}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="rounded-lg p-2 text-zinc-500 hover:text-white hover:bg-white/6 transition-colors"
                                title="Aç"
                              >
                                <IconExternalLink className="h-4 w-4" />
                              </a>
                              <button
                                onClick={() => handleDelete(dl.id)}
                                disabled={deletingId === dl.id}
                                className="rounded-lg p-2 text-zinc-500 hover:text-red-400 hover:bg-red-500/10 transition-colors opacity-0 group-hover:opacity-100"
                                title="Sil"
                              >
                                {deletingId === dl.id ? (
                                  <IconLoader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                  <IconTrash className="h-4 w-4" />
                                )}
                              </button>
                            </div>
                          </div>

                          {dl.platform && platformClass && (
                            <div className="mt-3 pl-[46px]">
                              <span className={cn(
                                "inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider",
                                platformClass
                              )}>
                                {dl.platform}
                              </span>
                            </div>
                          )}
                        </div>
                      </motion.div>
                    );
                  })}
                </motion.div>
              )}
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
