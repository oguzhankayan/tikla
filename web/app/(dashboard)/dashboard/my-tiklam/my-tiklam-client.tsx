"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  IconPlus,
  IconExternalLink,
  IconCopy,
  IconCheck,
  IconEdit,
  IconTrash,
  IconDots,
  IconCrown,
  IconPencil,
  IconUser,
  IconChartBar,
  IconQrcode,
  IconArrowUpRight,
  IconSparkles,
} from "@tabler/icons-react";
import { Header } from "@/components/dashboard/header";
import { DialogShell } from "@/components/dashboard/dialog-shell";
import { ReferralWidget } from "@/components/dashboard/referral-widget";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { authFetch } from "@/lib/utils/auth-fetch";
import { getImageUrl } from "@/lib/image-url";
import { PLAN_LIMITS, type PlanType } from "@/lib/plan-limits";
import type { Page, Profile } from "@/lib/db/schema";
import { AIProfileDialog } from "@/components/dashboard/ai-profile-dialog";

interface UserProps {
  id: string;
  username: string;
  displayName: string | null;
  bio: string | null;
  avatarUrl: string | null;
  plan: string;
}

interface Props {
  user: UserProps;
  pages: Page[];
  linkCountMap: Record<string, number>;
  activeLinkCountMap: Record<string, number>;
  profile: Profile | null;
  referral: { code: string; successfulRefs: number; proMonthsEarned: number } | null;
  weeklyAppOpens?: number;
}

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.06 } },
};
const item = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0 },
};

export function MyTiklamClient({ user, pages: initialPages, linkCountMap, activeLinkCountMap, profile, referral, weeklyAppOpens = 0 }: Props) {
  const router = useRouter();
  const plan = (user.plan ?? "free") as PlanType;
  const limits = PLAN_LIMITS[plan];
  const [pages, setPages] = useState(initialPages);
  const [copied, setCopied] = useState<string | null>(null);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newSlug, setNewSlug] = useState("");
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [menuOpenId, setMenuOpenId] = useState<string | null>(null);
  const [editSlugPageId, setEditSlugPageId] = useState<string | null>(null);
  const [editSlugValue, setEditSlugValue] = useState("");
  const [editSlugSaving, setEditSlugSaving] = useState(false);
  const [showAIDialog, setShowAIDialog] = useState(false);
  const [aiDialogPageId, setAiDialogPageId] = useState<string | undefined>(undefined);
  const [showAIUpgrade, setShowAIUpgrade] = useState(false);
  const [editSlugError, setEditSlugError] = useState("");
  const [editTitlePageId, setEditTitlePageId] = useState<string | null>(null);
  const [editTitleValue, setEditTitleValue] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const canCreateMore = pages.length < limits.maxPages;
  const isPaid = plan !== "free";

  const handleCopy = async (slug: string) => {
    try {
      await navigator.clipboard.writeText(`https://tikla.to/${slug}`);
      setCopied(slug);
      setTimeout(() => setCopied(null), 2000);
    } catch {}
  };

  const handleCreate = async () => {
    if (!newTitle.trim() || !newSlug.trim()) return;
    setCreating(true);
    setCreateError("");

    try {
      const res = await authFetch("/api/pages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: newTitle, slug: newSlug.toLowerCase() }),
      });

      if (!res.ok) {
        const data = await res.json();
        setCreateError(data.error || "İşlem tamamlanamadı");
        return;
      }

      const page = await res.json();
      setPages((prev) => [...prev, page]);
      setShowCreateDialog(false);
      setNewTitle("");
      setNewSlug("");
    } catch {
      setCreateError("Sayfa oluşturulamadı. Tekrar deneyin.");
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      const res = await authFetch(`/api/pages/${id}`, { method: "DELETE" });
      if (res.ok) {
        setPages((prev) => prev.filter((p) => p.id !== id));
      }
    } catch {}
    setDeletingId(null);
    setMenuOpenId(null);
    setConfirmDeleteId(null);
  };

  const handleSlugSave = async () => {
    if (!editSlugPageId || !editSlugValue.trim()) return;
    const cleaned = editSlugValue.toLowerCase().replace(/[^a-z0-9-]/g, "");
    setEditSlugSaving(true);
    setEditSlugError("");
    try {
      const res = await authFetch(`/api/pages/${editSlugPageId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug: cleaned }),
      });
      if (res.ok) {
        const updated = await res.json();
        setPages((prev) => prev.map((p) => (p.id === editSlugPageId ? { ...p, slug: updated.slug } : p)));
        setEditSlugPageId(null);
      } else {
        const data = await res.json().catch(() => ({}));
        setEditSlugError(data.error || "İşlem tamamlanamadı");
      }
    } catch {
      setEditSlugError("İnternet bağlantınızı kontrol edin.");
    } finally {
      setEditSlugSaving(false);
    }
  };

  const handleTitleSave = async (pageId: string, newTitle: string) => {
    if (!newTitle.trim()) return;
    try {
      const res = await authFetch(`/api/pages/${pageId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: newTitle.trim(), displayName: newTitle.trim() }),
      });
      if (res.ok) {
        setPages((prev) => prev.map((p) => (p.id === pageId ? { ...p, title: newTitle.trim() } : p)));
        setEditTitlePageId(null);
      }
    } catch {}
  };

  const handleOpenAI = (pageId?: string) => {
    // Free users can't use AI on secondary pages — show upgrade
    if (plan === "free" && pageId && pageId !== mainPage?.id) {
      setShowAIUpgrade(true);
      return;
    }
    setAiDialogPageId(pageId);
    setShowAIDialog(true);
  };

  // Default fallback colors from profile
  const defaultBgColor = profile?.backgroundColor || "#18032b";
  const defaultButtonColor = profile?.buttonColor || "#e11d6d";

  const mainPage = pages.find((p) => p.isMain);
  const secondaryPages = pages.filter((p) => !p.isMain);
  const isSinglePage = pages.length <= 1;

  // Time-based greeting
  const hour = new Date().getHours();
  const greeting = hour < 6 ? "Gece kuşu"
    : hour < 12 ? "Günaydın"
    : hour < 18 ? "İyi günler"
    : hour < 22 ? "İyi akşamlar"
    : "Gece kuşu";

  const firstName = (user.displayName || user.username).split(" ")[0];

  return (
    <div>
      <Header title="Benim Tıklam" />

      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="p-4 sm:p-6 lg:p-8 max-w-5xl"
      >
        {/* ─── Hero Section: Main Page ─── */}
        {mainPage && (
          <motion.div variants={item} className="mb-8">
            {/* Greeting */}
            <p className="text-sm text-zinc-500 mb-4">{greeting}, <span className="text-white font-medium">{firstName}</span></p>

            <div
              className="relative rounded-2xl overflow-hidden border border-white/6 bg-zinc-900/80 cursor-pointer hover:border-white/15 transition-all"
              onClick={() => router.push(`/dashboard/${mainPage.slug}`)}
            >

              <div className="relative flex flex-col sm:flex-row items-center gap-6 sm:gap-8 p-6 sm:p-8">
                {/* Avatar */}
                <div className="shrink-0">
                  <div className="h-20 w-20 sm:h-24 sm:w-24 rounded-2xl overflow-hidden ring-2 ring-white/20 shadow-xl">
                    {user.avatarUrl ? (
                      <img src={getImageUrl(user.avatarUrl, 128)} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <div className="h-full w-full bg-white/10 flex items-center justify-center">
                        <IconUser className="h-10 w-10 text-white/40" />
                      </div>
                    )}
                  </div>
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0 text-center sm:text-left">
                  <h1 className="text-xl sm:text-2xl font-bold text-white truncate">
                    {mainPage.displayName || mainPage.title || user.displayName || user.username}
                  </h1>
                  <div className="flex items-center gap-1.5 justify-center sm:justify-start mt-1">
                    <span className="text-sm text-white/60 font-mono">tikla.to/{mainPage.slug}</span>
                    <button
                      onClick={(e) => { e.stopPropagation(); handleCopy(mainPage.slug); }}
                      className="rounded p-1 text-white/40 hover:text-white transition-colors"
                      title="Linki kopyala"
                    >
                      {copied === mainPage.slug ? (
                        <IconCheck className="h-3 w-3 text-emerald-400" />
                      ) : (
                        <IconCopy className="h-3 w-3" />
                      )}
                    </button>
                  </div>

                  {/* Quick stats */}
                  <div className="flex items-center gap-4 mt-3 justify-center sm:justify-start">
                    <span className="text-xs text-white/50">{linkCountMap[mainPage.id] ?? 0} bağlantı</span>
                    <span className="text-xs text-white/50">{activeLinkCountMap[mainPage.id] ?? 0} aktif</span>
                    {weeklyAppOpens > 0 && (
                      <span className="text-xs text-white/50">{weeklyAppOpens.toLocaleString()} deep link</span>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 shrink-0" onClick={(e) => e.stopPropagation()}>
                  <button
                    onClick={() => handleOpenAI(mainPage?.id)}
                    className="flex items-center gap-1.5 rounded-xl px-3 py-2.5 text-sm font-medium text-zinc-400 hover:text-brand-400 transition-colors"
                    title="AI ile profil oluştur"
                  >
                    <IconSparkles className="h-4 w-4" />
                    <span className="hidden sm:inline">AI</span>
                  </button>
                  <a
                    href={`https://tikla.to/${mainPage.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm font-medium text-white hover:bg-white/20 transition-all"
                  >
                    <IconExternalLink className="h-4 w-4" />
                    Görüntüle
                  </a>
                  <Link
                    href={`/dashboard/${mainPage.slug}`}
                    className="flex items-center gap-1.5 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-zinc-900 hover:bg-zinc-100 transition-all"
                  >
                    <IconEdit className="h-4 w-4" />
                    Düzenle
                  </Link>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* ─── AI Profile Banner ─── */}
        {(!user.bio || !user.displayName) && (
          <motion.div variants={item} className="mb-6">
            <button
              onClick={() => handleOpenAI(mainPage?.id)}
              className="w-full group flex items-center gap-3 rounded-xl border border-zinc-800 bg-zinc-900/80 p-4 hover:border-zinc-700 transition-colors text-left"
            >
              <IconSparkles className="h-4 w-4 text-brand-400 shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm text-zinc-300">Profilini henüz doldurmadın — <span className="text-brand-400 font-medium">AI ile hızlıca oluştur</span></p>
              </div>
              <IconArrowUpRight className="h-3.5 w-3.5 text-zinc-500 group-hover:text-zinc-300 transition-colors shrink-0" />
            </button>
          </motion.div>
        )}

        {/* ─── Quick Actions ─── */}
        <motion.div variants={item} className="flex flex-wrap gap-2 mb-8">
          {mainPage && (
            <Link
              href={`/dashboard/${mainPage.slug}`}
              className="flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900/80 px-3.5 py-2 text-sm text-zinc-300 hover:border-zinc-700 hover:text-white transition-colors"
            >
              <IconPlus className="h-3.5 w-3.5" />
              Link Ekle
            </Link>
          )}
          <Link
            href="/dashboard/analytics"
            className="flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900/80 px-3.5 py-2 text-sm text-zinc-300 hover:border-zinc-700 hover:text-white transition-colors"
          >
            <IconChartBar className="h-3.5 w-3.5" />
            Analitik
          </Link>
          <Link
            href="/dashboard/qr"
            className="flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900/80 px-3.5 py-2 text-sm text-zinc-300 hover:border-zinc-700 hover:text-white transition-colors"
          >
            <IconQrcode className="h-3.5 w-3.5" />
            QR Kod
          </Link>
          {mainPage && (
            <button
              onClick={() => handleCopy(mainPage.slug)}
              className="flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900/80 px-3.5 py-2 text-sm text-zinc-300 hover:border-zinc-700 hover:text-white transition-colors"
            >
              {copied === mainPage?.slug ? (
                <>
                  <IconCheck className="h-3.5 w-3.5 text-emerald-400" />
                  <span className="text-emerald-400">Kopyalandı</span>
                </>
              ) : (
                <>
                  <IconCopy className="h-3.5 w-3.5" />
                  Linki Kopyala
                </>
              )}
            </button>
          )}
        </motion.div>

        {/* ─── Secondary Pages ─── */}
        {(secondaryPages.length > 0 || (canCreateMore && isPaid)) && (
          <>
            <motion.div variants={item} className="flex items-center justify-between mb-4">
              <h2 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Diğer Sayfalar</h2>
              <span className="text-xs text-zinc-600">{pages.length}/{limits.maxPages}</span>
            </motion.div>

            {secondaryPages.length === 0 && (
              <motion.p variants={item} className="text-sm text-zinc-500 mb-4">
                Farklı amaçlar için ek sayfalar oluşturabilirsin — portfolyo, etkinlik, mağaza gibi.
              </motion.p>
            )}

            <motion.div variants={item} className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {secondaryPages.map((page) => {
                const pageBgColor = page.backgroundColor || defaultBgColor;
                const pageBtnColor = page.buttonColor || defaultButtonColor;
                return (
                  <motion.div
                    key={page.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    whileHover={{ y: -2 }}
                    transition={{ duration: 0.2 }}
                    onClick={() => router.push(`/dashboard/${page.slug}`)}
                    className="group relative rounded-2xl border border-white/6 bg-zinc-900/80 overflow-hidden hover:border-white/15 transition-all cursor-pointer shadow-sm hover:shadow-lg hover:shadow-black/20"
                  >
                    {/* Preview area */}
                    <div className="relative h-36 overflow-hidden" style={{ background: pageBgColor }}>
                      <div className="absolute inset-0 opacity-[0.04]" style={{ backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize: '20px 20px' }} />
                      <div className="absolute inset-0 flex items-center justify-center p-4">
                        <div className="w-full max-w-[140px] space-y-1.5">
                          <div className="mx-auto h-10 w-10 rounded-full bg-white/20 ring-1 ring-white/10" />
                          <div className="text-center">
                            <p className="text-[10px] font-semibold text-white/80 truncate">{page.title}</p>
                          </div>
                          <div className="h-4 rounded-md" style={{ backgroundColor: pageBtnColor, opacity: 0.8 }} />
                          <div className="h-4 rounded-md" style={{ backgroundColor: pageBtnColor, opacity: 0.5 }} />
                        </div>
                      </div>
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                        <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                          <div className="flex items-center gap-1.5 rounded-full bg-white/20 backdrop-blur-sm px-3 py-1.5">
                            <IconEdit className="h-3 w-3 text-white" />
                            <span className="text-xs font-medium text-white">Düzenle</span>
                          </div>
                        </div>
                      </div>
                      {!page.isActive && (
                        <div className="absolute top-2 right-2">
                          <Badge className="bg-zinc-700/80 text-zinc-300 border-0 text-[10px] px-1.5 py-0.5">Pasif</Badge>
                        </div>
                      )}
                    </div>
                    <div className="p-3" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-1">
                            <h3 className="text-sm font-semibold text-white truncate">{page.title}</h3>
                            <button
                              onClick={() => { setEditTitleValue(page.title); setEditTitlePageId(page.id); }}
                              className="rounded p-0.5 text-zinc-500 hover:text-white transition-colors shrink-0"
                            >
                              <IconPencil className="h-3 w-3" />
                            </button>
                          </div>
                          <div className="flex items-center gap-1">
                            <p className="text-xs text-zinc-500 truncate">tikla.to/{page.slug}</p>
                            <button
                              onClick={() => {
                                setEditSlugValue(page.slug);
                                setEditSlugError("");
                                setEditSlugPageId(page.id);
                              }}
                              className="rounded p-0.5 text-zinc-600 hover:text-white transition-colors shrink-0"
                              title="URL'yi düzenle"
                            >
                              <IconPencil className="h-2.5 w-2.5" />
                            </button>
                          </div>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            onClick={() => handleOpenAI(page.id)}
                            className="rounded-lg p-1.5 text-brand-400/60 hover:text-brand-400 transition-all"
                            title="AI ile profil oluştur"
                          >
                            <IconSparkles className="h-3.5 w-3.5" />
                          </button>
                          <button onClick={() => handleCopy(page.slug)} className="rounded-lg p-1.5 text-zinc-400 hover:text-white transition-all">
                            {copied === page.slug ? <IconCheck className="h-3.5 w-3.5 text-emerald-400" /> : <IconCopy className="h-3.5 w-3.5" />}
                          </button>
                          <div className="relative">
                            <button onClick={() => setMenuOpenId(menuOpenId === page.id ? null : page.id)} className="rounded-lg p-1.5 text-zinc-400 hover:text-white transition-all">
                              <IconDots className="h-3.5 w-3.5" />
                            </button>
                            <AnimatePresence>
                              {menuOpenId === page.id && (
                                <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} className="absolute right-0 bottom-full mb-1 z-20 w-36 rounded-xl border border-white/6 bg-zinc-900 py-1 shadow-xl">
                                  <button onClick={() => { setMenuOpenId(null); setConfirmDeleteId(page.id); }} disabled={deletingId === page.id} className="w-full flex items-center gap-2 px-3 py-2 text-left text-sm text-rose-400 hover:bg-rose-500/10 transition-colors">
                                    <IconTrash className="h-3.5 w-3.5" />
                                    {deletingId === page.id ? "Siliniyor..." : "Sayfayı Sil"}
                                  </button>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}

              {/* Add new page card */}
              {canCreateMore && isPaid && (
                <motion.button
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  whileHover={{ y: -2 }}
                  onClick={() => setShowCreateDialog(true)}
                  className="group flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-white/6 bg-zinc-900/30 p-6 min-h-[220px] hover:border-brand-500/40 hover:bg-brand-500/5 transition-all"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/5 group-hover:bg-brand-500/10 transition-all">
                    <IconPlus className="h-6 w-6 text-zinc-400 group-hover:text-brand-400 transition-colors" />
                  </div>
                  <p className="mt-3 text-sm font-medium text-zinc-400 group-hover:text-white transition-colors">Yeni Sayfa</p>
                </motion.button>
              )}
            </motion.div>
          </>
        )}

        {/* Upgrade prompt for free users */}
        {!isPaid && pages.length >= 1 && (
          <motion.div variants={item} className="mt-8">
            <div className="flex items-center gap-4 rounded-xl border border-zinc-800 bg-zinc-900/80 p-5">
              <IconCrown className="h-4 w-4 text-amber-400 shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm text-zinc-300">Birden fazla sayfa oluşturmak için <Link href="/dashboard/billing" className="text-brand-400 font-medium hover:underline">planını yükselt</Link></p>
              </div>
            </div>
          </motion.div>
        )}
      </motion.div>

      {/* Slug edit dialog */}
      <DialogShell open={!!editSlugPageId} onClose={() => !editSlugSaving && setEditSlugPageId(null)} size="sm">
        <div className="px-6 py-5 border-b border-zinc-800">
          <h2 className="text-base font-semibold text-white">Sayfa URL&apos;sini Düzenle</h2>
          <p className="text-xs text-zinc-500 mt-1">Sayfanın erişilebilir olacağı adresi değiştir</p>
        </div>
        <div className="p-6 space-y-4">
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-zinc-300">URL</label>
            <div className="flex items-center gap-0 rounded-xl border border-zinc-700 bg-zinc-800/50 overflow-hidden focus-within:border-brand-500 focus-within:ring-1 focus-within:ring-brand-500/20 transition-all">
              <span className="pl-4 text-sm text-zinc-500 select-none shrink-0">tikla.to/</span>
              <input
                type="text"
                value={editSlugValue}
                onChange={(e) => setEditSlugValue(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))}
                className="flex-1 bg-transparent py-2.5 pr-4 text-sm text-white placeholder:text-zinc-500 focus:outline-none"
                autoFocus
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleSlugSave();
                  if (e.key === "Escape") setEditSlugPageId(null);
                }}
              />
            </div>
            <p className="text-xs text-zinc-500">Sadece küçük harf, rakam ve tire kullanılabilir</p>
          </div>
          {editSlugError && (
            <p className="text-sm text-rose-400 bg-rose-500/10 rounded-lg px-3 py-2">{editSlugError}</p>
          )}
          <div className="flex gap-3 pt-2">
            <Button variant="secondary" size="sm" className="flex-1" onClick={() => setEditSlugPageId(null)} disabled={editSlugSaving}>
              İptal
            </Button>
            <Button size="sm" className="flex-1" onClick={handleSlugSave} disabled={editSlugSaving || !editSlugValue.trim()} isLoading={editSlugSaving}>
              Kaydet
            </Button>
          </div>
        </div>
      </DialogShell>

      {/* Title edit dialog */}
      <DialogShell open={!!editTitlePageId} onClose={() => setEditTitlePageId(null)} size="sm">
        <div className="px-6 py-5 border-b border-zinc-800">
          <h2 className="text-base font-semibold text-white">Sayfa Adını Düzenle</h2>
          <p className="text-xs text-zinc-500 mt-1">Profilinde görünecek ismi değiştir</p>
        </div>
        <div className="p-6 space-y-4">
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-zinc-300">İsim</label>
            <input
              type="text"
              value={editTitleValue}
              onChange={(e) => setEditTitleValue(e.target.value.replace(/@/g, ""))}
              className="w-full rounded-xl border border-zinc-700 bg-zinc-800 px-4 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500/20 transition-all"
              placeholder="Sayfa adı"
              autoFocus
              onKeyDown={(e) => {
                if (e.key === "Enter" && editTitleValue.trim()) { handleTitleSave(editTitlePageId!, editTitleValue); }
                if (e.key === "Escape") setEditTitlePageId(null);
              }}
            />
          </div>
          <div className="flex gap-3 pt-2">
            <Button variant="secondary" size="sm" className="flex-1" onClick={() => setEditTitlePageId(null)}>
              İptal
            </Button>
            <Button size="sm" className="flex-1" onClick={() => { if (editTitleValue.trim()) handleTitleSave(editTitlePageId!, editTitleValue); }} disabled={!editTitleValue.trim()}>
              Kaydet
            </Button>
          </div>
        </div>
      </DialogShell>

      {/* Create page dialog */}
      <DialogShell open={showCreateDialog} onClose={() => { setShowCreateDialog(false); setCreateError(""); }} size="sm">
        <div className="px-6 py-5 border-b border-zinc-800">
          <h2 className="text-base font-semibold text-white">Yeni Sayfa Oluştur</h2>
          <p className="text-xs text-zinc-500 mt-1">tikla.to/ ile erişilebilir özel bir sayfa oluştur</p>
        </div>
        <div className="p-6 space-y-4">
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-zinc-300">Sayfa Adı</label>
            <input
              type="text"
              placeholder="örn. Portfolyom"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value.replace(/@/g, ""))}
              className="w-full rounded-xl border border-zinc-700 bg-zinc-800/50 px-4 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500/20 transition-all"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-zinc-300">URL</label>
            <div className="flex items-center gap-0 rounded-xl border border-zinc-700 bg-zinc-800/50 overflow-hidden focus-within:border-brand-500 focus-within:ring-1 focus-within:ring-brand-500/20 transition-all">
              <span className="pl-4 text-sm text-zinc-500 select-none shrink-0">tikla.to/</span>
              <input
                type="text"
                placeholder="sayfa-url"
                value={newSlug}
                onChange={(e) => setNewSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))}
                className="flex-1 bg-transparent py-2.5 pr-4 text-sm text-white placeholder:text-zinc-500 focus:outline-none"
              />
            </div>
            <p className="text-xs text-zinc-500">Sadece küçük harf, rakam ve tire kullanılabilir</p>
          </div>
          {createError && (
            <p className="text-sm text-rose-400 bg-rose-500/10 rounded-lg px-3 py-2">{createError}</p>
          )}
          <div className="flex gap-3 pt-2">
            <Button variant="secondary" size="sm" className="flex-1" onClick={() => { setShowCreateDialog(false); setCreateError(""); }}>
              İptal
            </Button>
            <Button size="sm" className="flex-1" onClick={handleCreate} disabled={!newTitle.trim() || !newSlug.trim() || creating} isLoading={creating}>
              Oluştur
            </Button>
          </div>
        </div>
      </DialogShell>

      {/* AI Profile Dialog */}
      <AIProfileDialog
        open={showAIDialog}
        onClose={() => { setShowAIDialog(false); setAiDialogPageId(undefined); }}
        onApplied={() => router.refresh()}
        plan={plan}
        currentBio={user.bio}
        currentDisplayName={user.displayName}
        pageId={aiDialogPageId}
      />

      {/* AI Upgrade Dialog */}
      <DialogShell open={showAIUpgrade} onClose={() => setShowAIUpgrade(false)} size="sm">
        <div className="p-6">
          <div className="flex items-start gap-3 mb-4">
            <IconSparkles className="h-5 w-5 text-brand-400 mt-0.5 shrink-0" />
            <div>
              <h2 className="text-base font-semibold text-white">AI Profil Oluşturucu</h2>
              <p className="text-sm text-zinc-400 mt-1 leading-relaxed">
                AI ile otomatik profil oluşturmak için planını yükselt. Bio, linkler ve tema tek tıkla hazır.
              </p>
            </div>
          </div>
          <div className="flex gap-3">
            <Button variant="secondary" size="sm" className="flex-1" onClick={() => setShowAIUpgrade(false)}>
              Vazgeç
            </Button>
            <Button size="sm" className="flex-1" onClick={() => { setShowAIUpgrade(false); router.push("/dashboard/billing"); }}>
              Planı Yükselt
            </Button>
          </div>
        </div>
      </DialogShell>

      {/* Delete confirmation dialog */}
      <DialogShell open={!!confirmDeleteId} onClose={() => setConfirmDeleteId(null)} size="sm">
        <div className="p-6">
          <div className="flex items-start gap-3 mb-4">
            <IconTrash className="h-5 w-5 text-rose-400 mt-0.5 shrink-0" />
            <div>
              <h2 className="text-base font-semibold text-white">Sayfayı sil</h2>
              <p className="text-sm text-zinc-400 mt-1 leading-relaxed">
                Sayfadaki tüm bağlantılar kalıcı olarak silinir. Bu işlem geri alınamaz.
              </p>
            </div>
          </div>
          <div className="flex gap-3">
            <Button variant="secondary" size="sm" className="flex-1" onClick={() => setConfirmDeleteId(null)}>
              Vazgeç
            </Button>
            <Button size="sm" variant="destructive" className="flex-1" onClick={() => confirmDeleteId && handleDelete(confirmDeleteId)} disabled={deletingId === confirmDeleteId} isLoading={deletingId === confirmDeleteId}>
              Sil
            </Button>
          </div>
        </div>
      </DialogShell>
    </div>
  );
}
