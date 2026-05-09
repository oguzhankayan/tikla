"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  IconUser,
  IconAlertTriangle,
  IconTrash,
  IconEye,
  IconMail,
  IconCamera,
  IconLoader2,
  IconShield,
  IconBell,
  IconSparkles,
} from "@tabler/icons-react";
import { Header } from "@/components/dashboard/header";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { authFetch } from "@/lib/utils/auth-fetch";
import { getImageUrl } from "@/lib/image-url";
import { PLAN_LIMITS, type PlanType } from "@/lib/plan-limits";
import { useToast } from "@/components/ui/toast";

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.08 } },
};
const item = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

interface SettingsData {
  username: string;
  email: string;
  locale: string;
  showBranding: boolean;
  digestUnsubscribed: boolean;
  allEmailsUnsubscribed?: boolean;
  avatarUrl: string | null;
}

export function SettingsClient({ initialData, userPlan = "free" }: { initialData: SettingsData; userPlan?: string }) {
  const { toast } = useToast();
  const router = useRouter();
  const plan = userPlan as PlanType;
  const canRemoveBranding = PLAN_LIMITS[plan].removeBranding;
  const [username] = useState(initialData.username);
  const [email] = useState(initialData.email);
  const [showBranding, setShowBranding] = useState(initialData.showBranding);
  const [isTogglingBranding, setIsTogglingBranding] = useState(false);
  const [digestEnabled, setDigestEnabled] = useState(!initialData.digestUnsubscribed);
  const [isTogglingDigest, setIsTogglingDigest] = useState(false);
  const [emailsEnabled, setEmailsEnabled] = useState(!initialData.allEmailsUnsubscribed);
  const [isTogglingEmails, setIsTogglingEmails] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  // Avatar
  const [avatarUrl, setAvatarUrl] = useState(initialData.avatarUrl);
  const [avatarUploading, setAvatarUploading] = useState(false);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("type", "avatar");
      const uploadRes = await authFetch("/api/upload", { method: "POST", body: formData });
      if (!uploadRes.ok) {
        toast("Fotoğraf yüklenemedi", "error");
        return;
      }
      const { url } = await uploadRes.json();
      setAvatarUrl(url);
      await authFetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ avatarUrl: url }),
      });
      toast("Profil fotoğrafı güncellendi.");
      router.refresh();
    } catch {
      toast("Fotoğraf yüklenemedi. Tekrar deneyin.", "error");
    } finally {
      setAvatarUploading(false);
      if (avatarInputRef.current) avatarInputRef.current.value = "";
    }
  };

  return (
    <div>
      <Header title="Ayarlar" subtitle="Hesap ve tercihlerini yönet" />

      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-2xl"
      >
        {/* Profile card */}
        <motion.div variants={item}>
          <div className="rounded-2xl border border-white/6 bg-zinc-900/80 overflow-hidden">
            <div className="px-6 pt-6 pb-4">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/4">
                  <IconUser className="h-4.5 w-4.5 text-zinc-400" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-white">Hesap Bilgileri</h3>
                  <p className="text-xs text-zinc-500">Profil fotoğrafın ve giriş bilgilerin</p>
                </div>
              </div>
            </div>

            <div className="px-6 pb-6 space-y-5">
              {/* Avatar */}
              <div className="flex items-center gap-5 p-4 rounded-xl bg-white/4 border border-white/4">
                <div className="relative h-[72px] w-[72px] shrink-0">
                  <div className="h-[72px] w-[72px] rounded-2xl bg-zinc-800 border border-white/6 overflow-hidden flex items-center justify-center ring-2 ring-white/4 ring-offset-2 ring-offset-zinc-900">
                    {avatarUrl ? (
                      <img src={getImageUrl(avatarUrl, 128)} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <IconUser className="h-8 w-8 text-zinc-500" />
                    )}
                  </div>
                  <button
                    onClick={() => avatarInputRef.current?.click()}
                    disabled={avatarUploading}
                    className="absolute -bottom-1.5 -right-1.5 flex h-8 w-8 items-center justify-center rounded-xl bg-brand-600 text-white hover:bg-brand-500 transition-all shadow-lg shadow-brand-600/25 border-2 border-zinc-900 hover:scale-105 active:scale-95"
                  >
                    {avatarUploading ? (
                      <IconLoader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <IconCamera className="h-3.5 w-3.5" />
                    )}
                  </button>
                  <input
                    ref={avatarInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarChange}
                    className="hidden"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-zinc-200">Profil Fotoğrafı</p>
                  <p className="text-xs text-zinc-500 mt-1 leading-relaxed">
                    Panelde, referans sayfanda ve bildirimlerinde kullanılır. Sayfa profillerini etkilemez.
                  </p>
                </div>
              </div>

              {/* Username */}
              <div className="space-y-1.5">
                <Input
                  id="username"
                  label="Kullanıcı Adı"
                  value={username}
                  readOnly
                  placeholder="username"
                  disabled
                />
                <p className="text-xs text-zinc-500 pl-1">
                  Sadece giriş için kullanılır. Sayfa linklerin bundan bağımsızdır.
                </p>
              </div>

              {/* Email */}
              <div className="space-y-1.5">
                <Input
                  id="email"
                  label="E-posta"
                  type="email"
                  value={email}
                  disabled
                  placeholder="you@example.com"
                />
                <p className="text-xs text-zinc-500 pl-1">
                  E-posta adresini değiştirmek için profil simgesine tıklayıp hesap ayarlarını aç.
                </p>
              </div>

            </div>
          </div>
        </motion.div>

        {/* Preferences section */}
        <motion.div variants={item}>
          <div className="rounded-2xl border border-white/6 bg-zinc-900/80 overflow-hidden">
            <div className="px-6 pt-6 pb-4">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/4">
                  <IconSparkles className="h-4.5 w-4.5 text-zinc-400" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-white">Tercihler</h3>
                  <p className="text-xs text-zinc-500">Görünürlük ve bildirim ayarların</p>
                </div>
              </div>
            </div>

            <div className="px-6 pb-6 space-y-1">
              {/* Branding toggle */}
              <div className="flex items-center justify-between p-4 rounded-xl hover:bg-white/4 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/4">
                    <IconEye className="h-4.5 w-4.5 text-zinc-400" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-zinc-200">
                      &quot;Powered by Tıkla&quot; markası
                    </p>
                    <p className="text-xs text-zinc-500 mt-0.5">
                      {canRemoveBranding
                        ? "Profil sayfandan markayı kaldırabilirsin"
                        : "Pro veya üzeri plana geçerek kaldırabilirsin"}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={showBranding}
                  disabled={!canRemoveBranding || isTogglingBranding}
                  onClick={async () => {
                    if (!canRemoveBranding) return;
                    setIsTogglingBranding(true);
                    const newValue = !showBranding;
                    try {
                      const res = await authFetch("/api/settings", {
                        method: "PATCH",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ showBranding: newValue }),
                      });
                      if (res.ok) {
                        setShowBranding(newValue);
                        toast(newValue ? "Marka görünürlüğü açık" : "Marka görünürlüğü kapalı");
                      } else {
                        toast("Ayar kaydedilemedi. Tekrar deneyin.", "error");
                      }
                    } catch {
                      toast("İnternet bağlantınızı kontrol edin.", "error");
                    } finally {
                      setIsTogglingBranding(false);
                    }
                  }}
                  className={cn(
                    "relative inline-flex h-6 w-11 shrink-0 rounded-full border-2 transition-colors duration-200",
                    showBranding ? "bg-brand-600 border-brand-600" : "bg-zinc-800 border-zinc-600",
                    (!canRemoveBranding || isTogglingBranding) && "opacity-40 cursor-not-allowed"
                  )}
                >
                  <span
                    className={cn(
                      "pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-sm ring-0 transition-transform duration-200 mt-0.5 ml-0.5",
                      showBranding ? "translate-x-5" : "translate-x-0.5"
                    )}
                  />
                </button>
              </div>

              {!canRemoveBranding && (
                <div className="mx-4 mb-2 px-3 py-2 rounded-lg bg-brand-500/[0.06] border border-brand-500/10">
                  <p className="text-xs text-brand-400 flex items-center gap-1.5">
                    <IconShield className="h-3 w-3" />
                    Pro plana geçerek markayı kaldırabilirsin
                  </p>
                </div>
              )}

              {/* Divider */}
              <div className="mx-4 border-t border-white/4" />

              {/* Email digest toggle */}
              <div className="flex items-center justify-between p-4 rounded-xl hover:bg-white/4 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/4">
                    <IconBell className="h-4.5 w-4.5 text-zinc-400" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-zinc-200">
                      Haftalık analitik özeti
                    </p>
                    <p className="text-xs text-zinc-500 mt-0.5">
                      Her Cuma sayfanın performans özeti gönderilir
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={digestEnabled}
                  disabled={isTogglingDigest}
                  onClick={async () => {
                    setIsTogglingDigest(true);
                    const newValue = !digestEnabled;
                    try {
                      const res = await authFetch("/api/settings", {
                        method: "PATCH",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ digestUnsubscribed: !newValue }),
                      });
                      if (res.ok) {
                        setDigestEnabled(newValue);
                        toast(newValue ? "Haftalık özet açık" : "Haftalık özet kapalı");
                      } else {
                        toast("Ayar kaydedilemedi. Tekrar deneyin.", "error");
                      }
                    } catch {
                      toast("İnternet bağlantınızı kontrol edin.", "error");
                    } finally {
                      setIsTogglingDigest(false);
                    }
                  }}
                  className={cn(
                    "relative inline-flex h-6 w-11 shrink-0 rounded-full border-2 transition-colors duration-200",
                    digestEnabled ? "bg-brand-600 border-brand-600" : "bg-zinc-800 border-zinc-600",
                    isTogglingDigest && "opacity-40 cursor-not-allowed"
                  )}
                >
                  <span
                    className={cn(
                      "pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-sm ring-0 transition-transform duration-200 mt-0.5 ml-0.5",
                      digestEnabled ? "translate-x-5" : "translate-x-0.5"
                    )}
                  />
                </button>
              </div>

              {/* Divider */}
              <div className="mx-4 border-t border-white/4" />

              {/* Email notifications toggle */}
              <div className="flex items-center justify-between p-4 rounded-xl hover:bg-white/4 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/4">
                    <IconMail className="h-4.5 w-4.5 text-zinc-400" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-zinc-200">
                      E-posta bildirimleri
                    </p>
                    <p className="text-xs text-zinc-500 mt-0.5">
                      Yeni mesajlar ve önemli güncellemeler
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={emailsEnabled}
                  disabled={isTogglingEmails}
                  onClick={async () => {
                    setIsTogglingEmails(true);
                    const newValue = !emailsEnabled;
                    try {
                      const res = await authFetch("/api/settings", {
                        method: "PATCH",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ allEmailsUnsubscribed: !newValue }),
                      });
                      if (res.ok) {
                        setEmailsEnabled(newValue);
                        toast(newValue ? "E-posta bildirimleri açık" : "E-posta bildirimleri kapalı");
                      } else {
                        toast("Ayar kaydedilemedi. Tekrar deneyin.", "error");
                      }
                    } catch {
                      toast("İnternet bağlantınızı kontrol edin.", "error");
                    } finally {
                      setIsTogglingEmails(false);
                    }
                  }}
                  className={cn(
                    "relative inline-flex h-6 w-11 shrink-0 rounded-full border-2 transition-colors duration-200",
                    emailsEnabled ? "bg-brand-600 border-brand-600" : "bg-zinc-800 border-zinc-600",
                    isTogglingEmails && "opacity-40 cursor-not-allowed"
                  )}
                >
                  <span
                    className={cn(
                      "pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-sm ring-0 transition-transform duration-200 mt-0.5 ml-0.5",
                      emailsEnabled ? "translate-x-5" : "translate-x-0.5"
                    )}
                  />
                </button>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Danger zone */}
        <motion.div variants={item}>
          <div className="rounded-2xl border border-rose-500/15 bg-zinc-900/80 overflow-hidden">
            <div className="px-6 pt-6 pb-4">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-rose-500/10">
                  <IconAlertTriangle className="h-4.5 w-4.5 text-rose-400" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-white">Hesap Silme</h3>
                  <p className="text-xs text-zinc-500">Bu işlem geri alınamaz</p>
                </div>
              </div>
            </div>

            <div className="px-6 pb-6">
              <div className="p-4 rounded-xl bg-rose-500/[0.04] border border-rose-500/10">
                <div className="flex items-start gap-3">
                  <div className="flex-1">
                    <p className="text-sm font-medium text-zinc-200">Hesabını kalıcı olarak sil</p>
                    <p className="text-xs text-zinc-500 mt-1 leading-relaxed">
                      Tüm sayfaların, bağlantıların, analitik verilerin ve profil bilgilerin silinir. Bu işlem geri alınamaz.
                    </p>
                  </div>
                  <Button
                    variant="destructive"
                    size="sm"
                    className="gap-1.5 shrink-0"
                    onClick={() => setDeleteDialogOpen(true)}
                  >
                    <IconTrash className="h-3.5 w-3.5" />
                    Hesabı Sil
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>

      {/* Delete confirmation dialog */}
      <Dialog
        open={deleteDialogOpen}
        onClose={() => {
          setDeleteDialogOpen(false);
          setDeleteConfirm("");
        }}
        title="Hesabı Sil"
      >
        <div className="space-y-4">
          <div className="rounded-xl bg-rose-500/10 border border-rose-500/20 p-4 text-sm text-rose-400">
            <div className="flex items-start gap-3">
              <IconAlertTriangle className="h-5 w-5 shrink-0 mt-0.5" />
              <div>
                <p className="font-medium mb-1">Bu geri alınamaz.</p>
                <p className="text-rose-400/80">
                  Tüm bağlantıların, analitiklerin ve profil verilerin kalıcı olarak silinecek.
                </p>
              </div>
            </div>
          </div>

          <Input
            id="delete-confirm"
            label="'hesabımı sil' yazarak onayla"
            value={deleteConfirm}
            onChange={(e) => setDeleteConfirm(e.target.value)}
            placeholder="hesabımı sil"
          />

          <div className="flex gap-3 pt-2">
            <Button
              variant="secondary"
              size="sm"
              className="flex-1"
              onClick={() => {
                setDeleteDialogOpen(false);
                setDeleteConfirm("");
              }}
            >
              İptal
            </Button>
            <Button
              variant="destructive"
              size="sm"
              className="flex-1"
              disabled={deleteConfirm !== "hesabımı sil" || isDeleting}
              isLoading={isDeleting}
              onClick={async () => {
                setIsDeleting(true);
                try {
                  const res = await authFetch("/api/settings", { method: "DELETE" });
                  if (res.ok) {
                    window.location.href = "/";
                  }
                } catch {
                  setIsDeleting(false);
                }
              }}
            >
              Kalıcı Olarak Sil
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
