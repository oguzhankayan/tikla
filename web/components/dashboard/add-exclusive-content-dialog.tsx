"use client";

import { useState, useRef } from "react";
import { DialogShell, DialogHeader } from "@/components/dashboard/dialog-shell";
import {
  IconX,
  IconLock,
  IconUpload,
  IconMail,
  IconLoader2,
  IconEye,
} from "@tabler/icons-react";
import { useToast } from "@/components/ui/toast";
import type { Link as LinkType } from "@/lib/db/schema";
import { authFetch } from "@/lib/utils/auth-fetch";
import { getImageUrl } from "@/lib/image-url";
import { useIsMobile } from "@/hooks/use-media-query";

interface AddExclusiveContentDialogProps {
  open: boolean;
  onClose: () => void;
  onAdded?: (link: LinkType) => void;
  editLink?: LinkType | null;
  pageId?: string;
}

export function AddExclusiveContentDialog({
  open,
  onClose,
  onAdded,
  editLink,
  pageId,
}: AddExclusiveContentDialogProps) {
  const isMobile = useIsMobile();
  const { toast } = useToast();
  const editMeta = editLink?.metadata as {
    description?: string;
    gateType?: string;
    unlockButtonText?: string;
  } | null;

  const [title, setTitle] = useState(editLink?.title || "");
  const [contentUrl, setContentUrl] = useState(
    editLink?.url && editLink.url !== "#exclusive" ? editLink.url : ""
  );
  const [thumbnailUrl, setThumbnailUrl] = useState(editLink?.thumbnailUrl || "");
  const [description, setDescription] = useState(editMeta?.description || "");
  const [unlockButtonText, setUnlockButtonText] = useState(
    editMeta?.unlockButtonText || "İçeriği Aç"
  );
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  // Reset state when dialog opens (new content) or editLink changes
  const lastEditId = useRef<string | null>(null);
  const wasOpen = useRef(false);
  if (editLink && editLink.id !== lastEditId.current) {
    lastEditId.current = editLink.id;
    const m = editLink.metadata as typeof editMeta;
    setTitle(editLink.title);
    setContentUrl(editLink.url && editLink.url !== "#exclusive" ? editLink.url : "");
    setThumbnailUrl(editLink.thumbnailUrl || "");
    setDescription(m?.description || "");
    setUnlockButtonText(m?.unlockButtonText || "İçeriği Aç");
  }
  if (!editLink && lastEditId.current) {
    lastEditId.current = null;
  }
  // Reset form when dialog opens fresh (no editLink)
  if (open && !wasOpen.current && !editLink) {
    setTitle("");
    setContentUrl("");
    setThumbnailUrl("");
    setDescription("");
    setUnlockButtonText("İçeriği Aç");
  }
  wasOpen.current = open;

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast("Dosya boyutu 5MB'dan büyük olamaz.", "error");
      return;
    }
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("type", "thumbnail");
      const res = await authFetch("/api/upload", { method: "POST", body: formData });
      if (res.ok) {
        const data = await res.json();
        setThumbnailUrl(data.url);
      } else {
        toast("Görsel yüklenemedi.", "error");
      }
    } catch {
      toast("Bağlantı hatası.", "error");
    } finally {
      setUploading(false);
    }
  };

  const handleAdd = async () => {
    if (!title.trim()) return;
    setSaving(true);
    try {
      const payload = {
        title: title.trim(),
        url: contentUrl.trim() || "#exclusive",
        type: "exclusive-content" as const,
        thumbnailUrl: thumbnailUrl || undefined,
        metadata: {
          description: description.trim() || undefined,
          gateType: "email",
          unlockButtonText: unlockButtonText.trim() || "İçeriği Aç",
          size: "vertical" as const,
        },
      };
      const isEdit = !!editLink;
      const res = await authFetch(
        isEdit ? `/api/links/${editLink.id}` : "/api/links",
        {
          method: isEdit ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...payload,
            ...(pageId && !isEdit ? { pageId } : {}),
          }),
        }
      );
      if (res.ok) {
        const data = await res.json();
        onAdded?.(
          isEdit
            ? {
                ...editLink,
                ...payload,
                thumbnailUrl: thumbnailUrl || null,
                metadata: payload.metadata as Record<string, unknown>,
              }
            : data.link
        );
        if (!isEdit) {
          setTitle("");
          setContentUrl("");
          setThumbnailUrl("");
          setDescription("");
          setUnlockButtonText("İçeriği Aç");
        }
        onClose();
      } else {
        const err = await res.json().catch(() => null);
        toast(err?.error || "İçerik kaydedilemedi. Lütfen tekrar deneyin.", "error");
      }
    } catch {
      toast("Bağlantı hatası. Lütfen tekrar deneyin.", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <DialogShell open={open} onClose={onClose}>
      <DialogHeader
        title={editLink ? "Özel İçeriği Düzenle" : "Özel İçerik Ekle"}
        subtitle="E-posta karşılığı erişim sağlanan içerik"
        icon={<IconLock className="h-4 w-4 text-amber-400" />}
      />

      <div className="flex-1 overflow-y-auto px-5 pb-4 space-y-4">
        {/* Thumbnail */}
        <div>
          <label className="text-xs text-zinc-400 mb-1.5 block">
            Kapak Görseli
          </label>

          {thumbnailUrl ? (
            <div className="relative rounded-xl overflow-hidden aspect-video max-h-48">
              <img
                src={getImageUrl(thumbnailUrl, 400)}
                alt=""
                className="w-full h-full object-cover"
              />
              <button
                onClick={() => setThumbnailUrl("")}
                className="absolute top-2 right-2 p-1.5 rounded-full bg-black/50 backdrop-blur-sm text-white/70 hover:text-red-400 transition-colors"
              >
                <IconX className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <label className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-white/10 py-8 cursor-pointer hover:border-amber-500/50 transition-colors">
              <IconUpload className="h-5 w-5 text-zinc-500" />
              <span className="text-xs text-zinc-500">
                {uploading ? "Yükleniyor..." : "Görsel yükle (maks 5MB)"}
              </span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleImageUpload}
              />
            </label>
          )}
        </div>

        {/* Title */}
        <div>
          <label className="text-xs text-zinc-400 mb-1.5 block">
            Başlık *
          </label>
          <input
            type="text"
            autoFocus={!isMobile}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && e.preventDefault()}
            placeholder="Örn: Ücretsiz E-kitabım"
            className="w-full rounded-xl border border-white/10 bg-zinc-800 px-4 py-3 text-sm text-white placeholder:text-zinc-500 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
          />
        </div>

        {/* Description (teaser) */}
        <div>
          <label className="text-xs text-zinc-400 mb-1.5 block">
            Açıklama
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Bu içeriğin kısa bir tanımı..."
            rows={2}
            className="w-full rounded-xl border border-white/10 bg-zinc-800 px-4 py-3 text-sm text-white placeholder:text-zinc-500 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 resize-none"
          />
        </div>

        {/* Content URL */}
        <div>
          <label className="text-xs text-zinc-400 mb-1.5 block">
            İçerik Linki
          </label>
          <input
            type="url"
            autoCapitalize="off"
            autoCorrect="off"
            value={contentUrl}
            onChange={(e) => setContentUrl(e.target.value)}
            placeholder="https://drive.google.com/... veya dosya linki"
            className="w-full rounded-xl border border-white/10 bg-zinc-800 px-4 py-3 text-sm text-white placeholder:text-zinc-500 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
          />
          <p className="text-[11px] text-zinc-600 mt-1">
            Ziyaretçi e-posta adresini girdikten sonra bu linke yönlendirilir
          </p>
        </div>

        {/* Gate type info */}
        <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 px-4 py-3 flex items-start gap-3">
          <IconMail className="h-4 w-4 text-amber-400 mt-0.5 shrink-0" />
          <div>
            <p className="text-xs font-medium text-amber-300">
              E-posta ile Kilit
            </p>
            <p className="text-[11px] text-zinc-400 mt-0.5">
              Ziyaretçiler içeriğe erişmek için e-posta adreslerini girerler. Toplanan e-postalar abone listenize eklenir.
            </p>
          </div>
        </div>

        {/* Unlock button text */}
        <div>
          <label className="text-xs text-zinc-400 mb-1.5 block">
            Buton Yazısı
          </label>
          <input
            type="text"
            value={unlockButtonText}
            onChange={(e) => setUnlockButtonText(e.target.value)}
            placeholder="İçeriği Aç"
            className="w-full rounded-xl border border-white/10 bg-zinc-800 px-4 py-3 text-sm text-white placeholder:text-zinc-500 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
          />
        </div>
      </div>

      {/* Footer */}
      <div className="px-5 pb-5 pt-2 border-t border-white/5">
        {/* Preview card */}
        {(title || thumbnailUrl) && (
          <div className="mb-3 rounded-xl border border-white/10 bg-zinc-800/50 p-3">
            <p className="text-[10px] text-zinc-500 uppercase tracking-wider mb-2">
              Önizleme
            </p>
            <div className="rounded-xl overflow-hidden border border-white/5">
              {thumbnailUrl ? (
                <div className="relative aspect-video">
                  <img
                    src={getImageUrl(thumbnailUrl, 400)}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px] flex flex-col items-center justify-center gap-2">
                    <IconLock className="h-6 w-6 text-white/90" />
                  </div>
                </div>
              ) : (
                <div className="aspect-video bg-zinc-800 flex flex-col items-center justify-center gap-2">
                  <IconLock className="h-6 w-6 text-zinc-500" />
                </div>
              )}
              <div className="p-3 bg-zinc-800/80">
                <p className="text-sm font-semibold text-white truncate">
                  {title || "Özel İçerik"}
                </p>
                {description && (
                  <p className="text-xs text-zinc-400 mt-0.5 line-clamp-1">
                    {description}
                  </p>
                )}
                <div className="mt-2 flex items-center gap-2 rounded-lg bg-amber-500/15 px-3 py-1.5">
                  <IconMail className="h-3.5 w-3.5 text-amber-400" />
                  <span className="text-xs font-medium text-amber-300">
                    {unlockButtonText || "İçeriği Aç"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        <button
          onClick={handleAdd}
          disabled={!title.trim() || saving || uploading}
          className="w-full rounded-2xl bg-white py-3.5 text-sm font-bold text-black hover:bg-zinc-100 transition-colors disabled:opacity-40"
        >
          {saving
            ? editLink
              ? "Kaydediliyor..."
              : "Ekleniyor..."
            : editLink
              ? "Kaydet"
              : "Özel İçerik Ekle"}
        </button>
      </div>
    </DialogShell>
  );
}
