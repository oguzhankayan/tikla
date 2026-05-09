"use client";

import { useState, useRef } from "react";
import {
  IconX,
  IconCamera,
  IconPhotoPlus,
  IconToggleLeft,
  IconToggleRight,
  IconCalendar,
  IconLock,
} from "@tabler/icons-react";
import { getImageUrl } from "@/lib/image-url";
import { DialogShell, DialogHeader } from "@/components/dashboard/dialog-shell";
import { ColorPicker } from "@/components/dashboard/color-picker";
import { cn } from "@/lib/utils";
import { useToast } from "@/components/ui/toast";
import { trackLinkCreate } from "@/lib/analytics";
import type { Link as LinkType } from "@/lib/db/schema";
import { PLAN_LIMITS, type PlanType } from "@/lib/plan-limits";
import { authFetch } from "@/lib/utils/auth-fetch";
import { detectPlatform, APP_REGISTRY, ECOMMERCE_PLATFORMS } from "@/lib/deep-link/app-registry";
import { hasAffiliateParams } from "@/lib/deep-link/affiliate-guard";
import { useIsMobile } from "@/hooks/use-media-query";
import { normalizeLayout, type LinkLayout } from "@/components/dashboard/sortable-link-card";

/** Extract YouTube video ID from various URL formats */
function extractYouTubeVideoId(url: string): string | null {
  if (!url) return null;
  const patterns = [
    /(?:youtube\.com\/watch\?.*v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/v\/|youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/,
  ];
  for (const p of patterns) {
    const m = url.match(p);
    if (m) return m[1];
  }
  return null;
}

const LAYOUT_OPTIONS: { id: LinkLayout; label: string; desc: string }[] = [
  { id: "horizontal", label: "Yatay", desc: "Klasik buton" },
  { id: "vertical", label: "Dikey", desc: "Görsel + başlık" },
  { id: "vertical-overlay", label: "Kaplama", desc: "Görsel üstü başlık" },
  { id: "landscape", label: "Yatay Görsel", desc: "Geniş banner" },
  { id: "grid", label: "Izgara", desc: "Yarım genişlik" },
];

/** Layouts that display a prominent image area */
const VISUAL_LAYOUTS: LinkLayout[] = ["vertical", "vertical-overlay", "landscape", "grid"];

function LayoutIcon({ layout }: { layout: LinkLayout }) {
  return (
    <svg width="28" height="22" viewBox="0 0 20 16" fill="none" className="flex-shrink-0">
      {layout === "vertical" && (
        <>
          <rect x="3" y="0.5" width="14" height="15" rx="1.5" stroke="currentColor" strokeWidth="1" />
          <rect x="5" y="2.5" width="10" height="7" rx="1" fill="currentColor" opacity="0.2" />
          <rect x="5" y="11" width="8" height="1.5" rx="0.75" fill="currentColor" opacity="0.5" />
          <rect x="5" y="13.5" width="5" height="1" rx="0.5" fill="currentColor" opacity="0.25" />
        </>
      )}
      {layout === "horizontal" && (
        <>
          <rect x="1" y="4.5" width="18" height="7" rx="2" stroke="currentColor" strokeWidth="1" />
          <rect x="3.5" y="6.5" width="3" height="3" rx="1" fill="currentColor" opacity="0.3" />
          <rect x="8" y="7.25" width="8" height="1.5" rx="0.75" fill="currentColor" opacity="0.5" />
        </>
      )}
      {layout === "vertical-overlay" && (
        <>
          <rect x="3" y="0.5" width="14" height="15" rx="1.5" stroke="currentColor" strokeWidth="1" />
          <rect x="3" y="0.5" width="14" height="15" rx="1.5" fill="currentColor" opacity="0.1" />
          <rect x="3" y="10" width="14" height="5.5" rx="0 0 1.5 1.5" fill="currentColor" opacity="0.15" />
          <rect x="5" y="12" width="8" height="1.5" rx="0.75" fill="currentColor" opacity="0.5" />
          <rect x="5" y="14" width="5" height="0.8" rx="0.4" fill="currentColor" opacity="0.25" />
        </>
      )}
      {layout === "landscape" && (
        <>
          <rect x="1" y="1.5" width="18" height="13" rx="1.5" stroke="currentColor" strokeWidth="1" />
          <rect x="1" y="1.5" width="18" height="8.5" rx="1.5 1.5 0 0" fill="currentColor" opacity="0.15" />
          <rect x="7" y="4" width="6" height="3" rx="1" fill="currentColor" opacity="0.15" />
          <rect x="3" y="11.5" width="8" height="1.5" rx="0.75" fill="currentColor" opacity="0.5" />
        </>
      )}
      {layout === "grid" && (
        <>
          <rect x="1" y="1" width="8" height="14" rx="1.5" stroke="currentColor" strokeWidth="1" />
          <rect x="11" y="1" width="8" height="14" rx="1.5" stroke="currentColor" strokeWidth="1" />
          <rect x="2.5" y="2.5" width="5" height="5" rx="1" fill="currentColor" opacity="0.15" />
          <rect x="12.5" y="2.5" width="5" height="5" rx="1" fill="currentColor" opacity="0.15" />
          <rect x="2.5" y="9" width="5" height="1" rx="0.5" fill="currentColor" opacity="0.4" />
          <rect x="12.5" y="9" width="5" height="1" rx="0.5" fill="currentColor" opacity="0.4" />
        </>
      )}
    </svg>
  );
}

interface AddLinkDialogProps {
  open: boolean;
  onClose: () => void;
  onAdded: (link: LinkType) => void;
  editLink?: LinkType | null;
  plan?: PlanType;
  pageId?: string;
  prefillUrl?: string;
}

export function AddLinkDialog({ open, onClose, onAdded, editLink, plan = "free", pageId, prefillUrl }: AddLinkDialogProps) {
  const isMobile = useIsMobile();
  const canSchedule = PLAN_LIMITS[plan].scheduledLinks;
  const [showScheduling, setShowScheduling] = useState(false);
  const [scheduleStart, setScheduleStart] = useState(editLink?.scheduledStart?.toISOString().slice(0, 16) ?? "");
  const [scheduleEnd, setScheduleEnd] = useState(editLink?.scheduledEnd?.toISOString().slice(0, 16) ?? "");
  const meta = editLink?.metadata as { size?: string; backgroundColor?: string; titleColor?: string; useProfileColor?: boolean } | null;
  const [selectedLayout, setSelectedLayout] = useState<LinkLayout>(normalizeLayout(meta?.size));
  const [url, setUrl] = useState(editLink?.url || "");
  const [title, setTitle] = useState(editLink?.title || "");
  const [colorTab, setColorTab] = useState<"title" | "background">("background");
  const [bgColor, setBgColor] = useState(meta?.backgroundColor || "#1c1c1e");
  const [titleColor, setTitleColor] = useState(meta?.titleColor || "#ffffff");
  const [useProfileColor, setUseProfileColor] = useState(meta?.useProfileColor ?? true);
  const [isAdding, setIsAdding] = useState(false);
  const [urlError, setUrlError] = useState(false);
  const [thumbnailUrl, setThumbnailUrl] = useState<string | null>(editLink?.thumbnailUrl ?? null);
  const [localPreview, setLocalPreview] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [detectedPlatform, setDetectedPlatform] = useState<string | null>(null);
  const [affiliateWarning, setAffiliateWarning] = useState<string | null>(null);
  const [affiliateWarningDismissed, setAffiliateWarningDismissed] = useState(false);
  const [autoFetchingThumb, setAutoFetchingThumb] = useState(false);
  const [youtubeAutoDetected, setYoutubeAutoDetected] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  // Re-populate when editLink changes / reset when dialog opens fresh
  const lastEditId = useRef<string | null>(null);
  const wasOpen = useRef(false);
  if (editLink && editLink.id !== lastEditId.current) {
    lastEditId.current = editLink.id;
    const m = editLink.metadata as typeof meta;
    setTitle(editLink.title);
    setUrl(editLink.url || "");
    setThumbnailUrl(editLink.thumbnailUrl ?? null);
    setSelectedLayout(normalizeLayout(m?.size));
    setBgColor(m?.backgroundColor || "#1c1c1e");
    setTitleColor(m?.titleColor || "#ffffff");
    setUseProfileColor(m?.useProfileColor ?? true);
  }
  if (!editLink && lastEditId.current) {
    lastEditId.current = null;
  }
  // Reset form when dialog opens fresh (no editLink)
  if (open && !wasOpen.current && !editLink) {
    setTitle("");
    setUrl(prefillUrl || "");
    setThumbnailUrl(null);
    setLocalPreview(null);
    setSelectedLayout("horizontal");
    setBgColor("#1c1c1e");
    setTitleColor("#ffffff");
    setUseProfileColor(true);
    setShowScheduling(false);
    setScheduleStart("");
    setScheduleEnd("");
    setDetectedPlatform(null);
    setAffiliateWarning(null);
    setAffiliateWarningDismissed(false);
    setYoutubeAutoDetected(false);
    setUrlError(false);
  }
  wasOpen.current = open;

  const handleAdd = async () => {
    const normalizedUrl = url.trim() ? normalizeUrl(url) : null;
    if (url.trim() && !normalizedUrl) {
      setUrlError(true);
      return;
    }

    // Use URL as display title when no title is provided
    const displayTitle = title.trim() || url.trim() || "";
    if (!displayTitle) return;

    setIsAdding(true);
    try {
      const payload = {
        title: displayTitle,
        url: normalizedUrl ?? "#",
        type: "link" as const,
        thumbnailUrl: thumbnailUrl || null,
        scheduledStart: canSchedule && scheduleStart ? scheduleStart : null,
        scheduledEnd: canSchedule && scheduleEnd ? scheduleEnd : null,
        metadata: {
          size: selectedLayout,
          backgroundColor: useProfileColor ? undefined : (bgColor !== "transparent" ? bgColor : undefined),
          titleColor: useProfileColor ? undefined : titleColor,
          useProfileColor,
        },
      };
      const isEdit = !!editLink;
      const res = await authFetch(isEdit ? `/api/links/${editLink.id}` : "/api/links", {
        method: isEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, ...(pageId && !isEdit ? { pageId } : {}) }),
      });
      if (res.ok) {
        const data = await res.json();
        onAdded(isEdit ? data.link ?? { ...editLink, ...payload, metadata: payload.metadata as Record<string, unknown> } : data.link);
        if (!isEdit) {
          trackLinkCreate(payload.type || "link");
          setUrl("");
          setTitle("");
          setThumbnailUrl(null);
        }
        onClose();
      } else {
        toast("Bağlantı kaydedilemedi. Lütfen tekrar deneyin.", "error");
      }
    } catch {
      toast("Bağlantı kaydedilemedi. Lütfen tekrar deneyin.", "error");
    } finally {
      setIsAdding(false);
    }
  };

  return (
    <DialogShell open={open} onClose={onClose} size="sm">
            <DialogHeader title={editLink ? "Bağlantıyı Düzenle" : "Öne Çıkan Bağlantı Ekle"} />

            <div className="flex-1 overflow-y-auto">
              {/* Preview — visual layouts: prominent image upload, horizontal: small optional thumbnail */}
              {VISUAL_LAYOUTS.includes(selectedLayout) && (
                <div className="mx-5 mt-5 rounded-2xl overflow-hidden border border-white/10 bg-zinc-800">
                  <div className="relative">
                    <label
                      className="relative flex items-center justify-center h-36 cursor-pointer group"
                      style={{ backgroundColor: bgColor }}
                    >
                      {(localPreview || thumbnailUrl) ? (
                        <img src={localPreview || getImageUrl(thumbnailUrl!, 400)} alt="" className="absolute inset-0 w-full h-full object-cover" />
                      ) : (
                        <div className="flex flex-col items-center gap-2 text-zinc-500">
                          <IconPhotoPlus className="h-8 w-8" />
                          <span className="text-xs font-medium">Resim yüklemek için tıkla</span>
                        </div>
                      )}
                      {isUploading && (
                        <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                          <div className="h-6 w-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        </div>
                      )}
                      {(localPreview || thumbnailUrl) && !isUploading && (
                        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/30 sm:group-hover:opacity-100">
                          <IconCamera className="h-6 w-6 text-white" />
                        </div>
                      )}
                      <input
                        ref={fileRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          if (file.size > 5 * 1024 * 1024) {
                            toast("Dosya boyutu 5MB'dan büyük olamaz.", "error");
                            e.target.value = "";
                            return;
                          }
                          const formData = new FormData();
                          formData.append("file", file);
                          formData.append("type", "thumbnail");
                          const previewUrl = URL.createObjectURL(file);
                          setLocalPreview(previewUrl);
                          e.target.value = "";
                          setIsUploading(true);
                          let serverUrl: string | null = null;
                          try {
                            const res = await authFetch("/api/upload", { method: "POST", body: formData });
                            if (res.ok) {
                              const data = await res.json();
                              serverUrl = data.url;
                            } else {
                              toast("Resim yüklenemedi. Lütfen tekrar deneyin.", "error");
                            }
                          } catch {
                            toast("Bağlantı hatası. Resim yüklenemedi.", "error");
                          } finally {
                            URL.revokeObjectURL(previewUrl);
                            setLocalPreview(null);
                            setIsUploading(false);
                            if (serverUrl) setThumbnailUrl(serverUrl);
                          }
                        }}
                      />
                    </label>
                    {(thumbnailUrl || localPreview) && !isUploading && (
                      <button
                        type="button"
                        onClick={() => { setThumbnailUrl(null); setLocalPreview(null); }}
                        className="absolute top-2 right-2 z-10 p-1.5 rounded-full bg-black/60 backdrop-blur-sm text-white/80 hover:text-red-400 transition-colors"
                      >
                        <IconX className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                  <div
                    className="flex items-center justify-center py-3.5 text-sm font-bold"
                    style={{ color: titleColor, backgroundColor: bgColor }}
                  >
                    {title || url || "Başlık"}
                  </div>
                  <p className="px-4 pb-2 text-[10px] text-zinc-500 text-right">Maks. 5MB · JPG, PNG, WEBP</p>
                </div>
              )}

              {/* Thumbnail upload for horizontal layout */}
              {selectedLayout === "horizontal" && (
                <div className="mx-5 mt-5">
                  <p className="text-xs text-zinc-400 mb-2">Küçük Resim <span className="text-zinc-600">(opsiyonel)</span></p>
                  <div className="flex items-center gap-3">
                    <label className="relative flex-shrink-0 cursor-pointer group overflow-hidden rounded-lg border border-white/10 bg-zinc-800 w-14 h-14">
                      {(localPreview || thumbnailUrl) ? (
                        <img src={localPreview || getImageUrl(thumbnailUrl!, 400)} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <div className="flex items-center justify-center w-full h-full text-zinc-600">
                          <IconPhotoPlus className="h-5 w-5" />
                        </div>
                      )}
                      {isUploading && (
                        <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                          <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        </div>
                      )}
                      {(localPreview || thumbnailUrl) && !isUploading && (
                        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/30">
                          <IconCamera className="h-4 w-4 text-white" />
                        </div>
                      )}
                      <input
                        ref={fileRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          if (file.size > 5 * 1024 * 1024) {
                            toast("Dosya boyutu 5MB'dan büyük olamaz.", "error");
                            e.target.value = "";
                            return;
                          }
                          const formData = new FormData();
                          formData.append("file", file);
                          formData.append("type", "thumbnail");
                          const previewUrl = URL.createObjectURL(file);
                          setLocalPreview(previewUrl);
                          e.target.value = "";
                          setIsUploading(true);
                          let serverUrl: string | null = null;
                          try {
                            const res = await authFetch("/api/upload", { method: "POST", body: formData });
                            if (res.ok) {
                              const data = await res.json();
                              serverUrl = data.url;
                            } else {
                              toast("Resim yüklenemedi. Lütfen tekrar deneyin.", "error");
                            }
                          } catch {
                            toast("Bağlantı hatası. Resim yüklenemedi.", "error");
                          } finally {
                            URL.revokeObjectURL(previewUrl);
                            setLocalPreview(null);
                            setIsUploading(false);
                            if (serverUrl) setThumbnailUrl(serverUrl);
                          }
                        }}
                      />
                    </label>
                    {(thumbnailUrl || localPreview) ? (
                      <button
                        type="button"
                        onClick={() => { setThumbnailUrl(null); setLocalPreview(null); }}
                        className="text-xs text-red-400 hover:text-red-300 transition-colors"
                      >
                        Kaldır
                      </button>
                    ) : (
                      <span className="text-[11px] text-zinc-600">JPG, PNG, WEBP · Maks. 5MB</span>
                    )}
                  </div>
                </div>
              )}

              <div className="px-5 py-4 space-y-5">
                {/* Layout selector */}
                <div>
                  <p className="text-xs text-zinc-400 text-center mb-3">Görünüm</p>
                  <div className="flex items-center justify-center gap-1 p-1 rounded-xl border border-white/10 bg-zinc-800/50">
                    {LAYOUT_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        onClick={() => setSelectedLayout(opt.id)}
                        className={cn(
                          "flex flex-col items-center gap-1 rounded-lg transition-all px-2 py-1.5",
                          selectedLayout === opt.id
                            ? "bg-pink-500/15 text-pink-400 ring-1 ring-pink-500/30"
                            : "text-zinc-500 hover:text-zinc-300 hover:bg-white/5"
                        )}
                        title={opt.desc}
                      >
                        <LayoutIcon layout={opt.id} />
                        <span className={cn(
                          "text-[9px] font-medium leading-none",
                          selectedLayout === opt.id ? "text-pink-400" : "text-zinc-600"
                        )}>
                          {opt.label}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* URL input */}
                <div>
                  <input
                    type="text"
                    autoFocus={!isMobile}
                    autoCapitalize="off"
                    autoCorrect="off"
                    placeholder="Bağlantı, telefon numarası veya e-posta"
                    value={url}
                    onChange={(e) => { setUrl(e.target.value); setUrlError(false); setDetectedPlatform(detectPlatform(e.target.value)); setAffiliateWarningDismissed(false); setYoutubeAutoDetected(false); }}
                    onBlur={() => {
                      const normalized = url.trim();
                      if (!normalized) return;
                      const fullUrl = normalized.startsWith("http") ? normalized : `https://${normalized}`;
                      try { new URL(fullUrl); } catch { return; }

                      // YouTube video auto-detection
                      const ytVideoId = extractYouTubeVideoId(fullUrl);
                      if (ytVideoId) {
                        setSelectedLayout("vertical-overlay");
                        if (!thumbnailUrl) {
                          setThumbnailUrl(`https://img.youtube.com/vi/${ytVideoId}/maxresdefault.jpg`);
                        }
                        // Fetch video title from API
                        if (!title.trim()) {
                          setAutoFetchingThumb(true);
                          authFetch("/api/links/fetch-thumbnail", {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ url: fullUrl }),
                          }).then(async (r) => {
                            if (r.ok) {
                              const d = await r.json();
                              if (d.title) setTitle(d.title);
                            }
                          }).catch(() => {}).finally(() => setAutoFetchingThumb(false));
                        }
                        setYoutubeAutoDetected(true);
                        return;
                      }
                      setYoutubeAutoDetected(false);

                      const platform = detectPlatform(url);
                      const isEcommerce = platform && ECOMMERCE_PLATFORMS.has(platform);

                      // Auto-fetch metadata (thumbnail + title) for big links or e-commerce URLs
                      const needsThumb = VISUAL_LAYOUTS.includes(selectedLayout) && !thumbnailUrl;
                      const needsTitle = !title.trim();
                      if (needsThumb || (isEcommerce && needsTitle)) {
                        setAutoFetchingThumb(true);
                        authFetch("/api/links/fetch-thumbnail", {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ url: fullUrl }),
                        }).then(async (r) => {
                          if (r.ok) {
                            const d = await r.json();
                            if (d.thumbnailUrl && needsThumb) setThumbnailUrl(d.thumbnailUrl);
                            if (d.title && needsTitle) setTitle(d.title);
                          }
                        }).catch(() => {}).finally(() => setAutoFetchingThumb(false));
                      }

                      // Affiliate warning for e-commerce links
                      if (isEcommerce && !hasAffiliateParams(url, platform)) {
                        if (!/ty\.gl\//.test(url)) {
                          setAffiliateWarning(platform);
                        } else {
                          setAffiliateWarning(null);
                        }
                      } else {
                        setAffiliateWarning(null);
                      }
                    }}
                    aria-invalid={urlError || undefined}
                    aria-describedby={urlError ? "url-error" : undefined}
                    className={cn(
                      "w-full rounded-xl border bg-zinc-800 px-4 py-3 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:ring-2 transition-colors",
                      urlError
                        ? "border-rose-500/70 focus:border-rose-500 focus:ring-rose-500/20"
                        : "border-white/10 focus:border-brand-500 focus:ring-brand-500/20"
                    )}
                  />
                  {urlError && (
                    <p id="url-error" role="alert" className="mt-1.5 text-xs text-rose-400">
                      Geçersiz URL. Örn: https://site.com, 05xx veya e@mail.com
                    </p>
                  )}
                  {!urlError && detectedPlatform && APP_REGISTRY[detectedPlatform] && (
                    <p className="mt-1.5 text-xs text-emerald-400">
                      ✓ {APP_REGISTRY[detectedPlatform].name} deep link destekleniyor — uygulama üzerinden açılır
                    </p>
                  )}
                  {!urlError && affiliateWarning && !affiliateWarningDismissed && APP_REGISTRY[affiliateWarning] && (
                    <div className="mt-2 flex items-start gap-2 rounded-lg bg-yellow-500/10 border border-yellow-500/20 px-3 py-2">
                      <span className="text-xs text-yellow-400 leading-relaxed flex-1">
                        ℹ️ Bu {APP_REGISTRY[affiliateWarning].name} linkinde affiliate takip kodu görünmüyor.
                        Komisyon almak için {APP_REGISTRY[affiliateWarning].name} uygulamasından oluşturduğun affiliate linkini kullan.{" "}
                        <a href="/faq#affiliate-link-nasil-olusturulur" target="_blank" className="underline hover:text-yellow-300">
                          Nasıl oluşturulur? →
                        </a>
                      </span>
                      <button
                        type="button"
                        onClick={() => setAffiliateWarningDismissed(true)}
                        className="shrink-0 text-yellow-500/60 hover:text-yellow-400 transition-colors"
                      >
                        <IconX className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                  {!urlError && youtubeAutoDetected && (
                    <p className="mt-1.5 text-xs text-emerald-400">
                      ✓ YouTube video linki algılandı. Thumbnail otomatik eklendi.
                    </p>
                  )}
                </div>

                {/* Title input */}
                <input
                  type="text"
                  placeholder="Başlık"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleAdd()}
                  className="w-full rounded-xl border border-white/10 bg-zinc-800 px-4 py-3 text-sm text-white placeholder:text-zinc-500 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                />

                {/* Customize Color */}
                <div>
                  <p className="text-sm font-medium text-white mb-2">Rengi Özelleştir</p>

                  {/* Use theme color toggle */}
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm text-white">Tema Rengi Kullan</span>
                    <button onClick={() => setUseProfileColor(!useProfileColor)}>
                      {useProfileColor ? (
                        <IconToggleRight className="h-7 w-7 text-brand-500" />
                      ) : (
                        <IconToggleLeft className="h-7 w-7 text-zinc-600" />
                      )}
                    </button>
                  </div>

                  {!useProfileColor && (
                    <>
                      <div className="flex gap-1 rounded-full border border-white/10 bg-zinc-800 p-1 mb-4">
                        {(["title", "background"] as const).map((t) => (
                          <button
                            key={t}
                            onClick={() => setColorTab(t)}
                            className={cn(
                              "flex-1 rounded-full py-1.5 text-xs font-semibold transition-colors",
                              colorTab === t ? "bg-zinc-600 text-white" : "text-zinc-400 hover:text-white"
                            )}
                          >
                            {t === "title" ? "Başlık" : "Arka Plan"}
                          </button>
                        ))}
                      </div>

                      <ColorPicker
                        key={colorTab}
                        value={colorTab === "background" ? bgColor : titleColor}
                        onChange={colorTab === "background" ? setBgColor : setTitleColor}
                        allowTransparent={colorTab === "background"}
                      />
                    </>
                  )}
                </div>

                {/* Scheduling */}
                <div>
                  {canSchedule ? (
                    <>
                      <button
                        type="button"
                        onClick={() => setShowScheduling(!showScheduling)}
                        className="flex items-center gap-2 text-sm text-zinc-400 hover:text-zinc-200 transition-colors"
                      >
                        <IconCalendar className="h-4 w-4" />
                        {showScheduling ? "Zamanlamayı Gizle" : "Zamanlama Ekle"}
                      </button>
                      {showScheduling && (
                        <div className="mt-3 space-y-3 rounded-xl border border-white/10 bg-white/5 p-3">
                          <div className="space-y-1.5">
                            <label className="text-xs font-medium text-zinc-400">Başlangıç Tarihi</label>
                            <input
                              type="datetime-local"
                              value={scheduleStart}
                              min={new Date().toISOString().slice(0, 16)}
                              onChange={(e) => setScheduleStart(e.target.value)}
                              className="w-full rounded-lg border border-white/10 bg-zinc-800 px-3 py-2 text-sm text-white focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <label className="text-xs font-medium text-zinc-400">Bitiş Tarihi</label>
                            <input
                              type="datetime-local"
                              value={scheduleEnd}
                              min={scheduleStart || new Date().toISOString().slice(0, 16)}
                              onChange={(e) => setScheduleEnd(e.target.value)}
                              className="w-full rounded-lg border border-white/10 bg-zinc-800 px-3 py-2 text-sm text-white focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                            />
                          </div>
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="flex items-center gap-2 rounded-xl border border-white/5 bg-white/[0.02] px-3 py-2.5">
                      <IconLock className="h-4 w-4 text-zinc-500" />
                      <span className="text-sm text-zinc-500">Zamanlı linkler</span>
                      <a href="/dashboard/settings" className="ml-auto text-xs font-medium text-brand-400 hover:text-brand-300 transition-colors">
                        Planı Yükselt
                      </a>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="px-5 py-4 border-t border-white/5">
              <button
                onClick={handleAdd}
                disabled={(!title.trim() && !url.trim()) || isAdding || isUploading}
                className="w-full rounded-xl bg-white py-3.5 text-sm font-semibold text-zinc-900 hover:bg-zinc-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {isUploading ? "Resim yükleniyor..." : isAdding ? (editLink ? "Kaydediliyor..." : "Ekleniyor...") : (editLink ? "Kaydet" : "Ekle")}
              </button>
            </div>
    </DialogShell>
  );
}

/**
 * Normalizes user-entered URL into a valid href.
 * Returns null if the input is clearly invalid.
 */
function normalizeUrl(raw: string): string | null {
  const s = raw.trim();
  if (!s) return null;
  // Already has a scheme
  if (/^(https?|tel|mailto|ftp):/.test(s)) return s;
  // Looks like an email
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)) return `mailto:${s}`;
  // Looks like a phone number (starts with + or digit, mostly digits/spaces/dashes)
  if (/^[+0-9][\d\s\-().]{4,}$/.test(s)) return `tel:${s.replace(/\s/g, "")}`;
  // Looks like a domain / URL (has a dot and no spaces)
  if (!s.includes(" ") && s.includes(".")) return `https://${s}`;
  return null;
}

