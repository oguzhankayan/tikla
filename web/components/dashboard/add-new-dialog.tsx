"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import {
  IconLink,
  IconTypography,
  IconMusic,
  IconMapPin,
  IconCalendar,
  IconMail,
  IconBrandWhatsapp,
  IconPhone,
  IconPlus,
  IconArrowRight,
  IconLoader2,
  IconCrown,
  IconBrandYoutube,
  IconBrandSpotify,
  IconBrandInstagram,
  IconBrandTiktok,
  IconCheck,
  IconLock,
} from "@tabler/icons-react";
import { DialogShell, DialogHeader } from "@/components/dashboard/dialog-shell";
import { getImageUrl } from "@/lib/image-url";
import { PLATFORM_TABLER_ICONS } from "@/lib/tabler-platform-icons";
import { getPlatformById, PLATFORMS } from "@/lib/platforms";
import type { PlanType } from "@/lib/plan-limits";

export type ContentAction =
  | "add-link"
  | "add-header"
  | "add-music-link"
  | "add-map"
  | "add-event"
  | "add-contact-form"
  | "add-phone"
  | "add-whatsapp"
  | "add-exclusive-content"
  | "platforms";

interface QuickAction {
  icon: React.ElementType;
  label: string;
  description: string;
  action: ContentAction;
  pro?: boolean;
}

const quickActions: QuickAction[] = [
  { icon: IconLink, label: "Bağlantı", description: "Tek bağlantı ekle", action: "add-link" },
  { icon: IconTypography, label: "Başlık", description: "Metin başlığı ekle", action: "add-header" },
  { icon: IconMusic, label: "Müzik", description: "Spotify, Apple Music ve daha fazlası", action: "add-music-link" },
  { icon: IconMapPin, label: "Harita", description: "İşletme adresi ekle", action: "add-map" },
  { icon: IconCalendar, label: "Etkinlik", description: "Etkinlik oluştur ve duyur", action: "add-event" },
  { icon: IconMail, label: "İletişim Formu", description: "Ziyaretçilerden mesaj al", action: "add-contact-form" },
  { icon: IconPhone, label: "Telefon", description: "Tek tıkla arama başlat", action: "add-phone" },
  { icon: IconBrandWhatsapp, label: "WhatsApp", description: "WhatsApp sohbeti başlat", action: "add-whatsapp" },
  { icon: IconLock, label: "Özel İçerik", description: "E-posta karşılığı içerik paylaş", action: "add-exclusive-content", pro: true },
];

// Popular social platforms to show in the grid
const socialPlatforms = [
  "instagram", "tiktok", "youtube", "x", "spotify",
  "facebook", "linkedin", "telegram", "whatsapp", "discord",
  "twitch", "snapchat", "threads", "pinterest",
];

// ─── URL Detection ───

interface DetectedUrlType {
  type: "music" | "youtube" | "map" | "social" | "link";
  label: string;
  icon: React.ElementType;
  color: string;
  platformId?: string;
}

const MUSIC_HOSTS = ["spotify.com", "open.spotify.com", "music.apple.com", "soundcloud.com", "deezer.com", "tidal.com", "bandcamp.com", "audiomack.com"];
const MAP_HOSTS = ["maps.google.com", "google.com/maps", "goo.gl/maps", "maps.app.goo.gl"];
const SOCIAL_PLATFORM_HOSTS: Record<string, string> = {
  "instagram.com": "instagram",
  "tiktok.com": "tiktok",
  "youtube.com": "youtube",
  "youtu.be": "youtube",
  "x.com": "x",
  "twitter.com": "x",
  "facebook.com": "facebook",
  "fb.com": "facebook",
  "linkedin.com": "linkedin",
  "t.me": "telegram",
  "telegram.me": "telegram",
  "wa.me": "whatsapp",
  "discord.gg": "discord",
  "discord.com": "discord",
  "twitch.tv": "twitch",
  "snapchat.com": "snapchat",
  "threads.net": "threads",
  "pinterest.com": "pinterest",
  "reddit.com": "reddit",
  "tumblr.com": "tumblr",
  "github.com": "github",
  "behance.net": "behance",
  "vk.com": "vk",
};

function detectUrlType(rawUrl: string): DetectedUrlType | null {
  try {
    let normalized = rawUrl.trim();
    if (!normalized) return null;
    if (!/^https?:\/\//i.test(normalized)) normalized = "https://" + normalized;
    const u = new URL(normalized);
    const host = u.hostname.toLowerCase().replace(/^www\./, "");

    // Music platforms
    if (MUSIC_HOSTS.some((h) => host === h || host.endsWith("." + h))) {
      if (host.includes("spotify")) return { type: "music", label: "Spotify", icon: IconBrandSpotify, color: "#1DB954" };
      return { type: "music", label: "Müzik Bağlantısı", icon: IconMusic, color: "#a855f7" };
    }

    // YouTube
    if (host.includes("youtube.com") || host === "youtu.be") {
      return { type: "youtube", label: "YouTube", icon: IconBrandYoutube, color: "#FF0000" };
    }

    // Maps
    if (MAP_HOSTS.some((h) => (host + u.pathname).includes(h))) {
      return { type: "map", label: "Harita", icon: IconMapPin, color: "#ef4444" };
    }

    // Social platforms
    for (const [pattern, platformId] of Object.entries(SOCIAL_PLATFORM_HOSTS)) {
      if (host === pattern || host.endsWith("." + pattern)) {
        const platform = getPlatformById(platformId);
        const TIcon = PLATFORM_TABLER_ICONS[platformId];
        return {
          type: "social",
          label: platform?.name || platformId,
          icon: TIcon || IconLink,
          color: platform?.color || "#a1a1aa",
          platformId,
        };
      }
    }

    // Bandcamp subdomains (*.bandcamp.com)
    if (host.endsWith(".bandcamp.com")) {
      return { type: "music", label: "Bandcamp", icon: IconMusic, color: "#1DA0C3" };
    }

    return { type: "link", label: "Bağlantı", icon: IconLink, color: "#a1a1aa" };
  } catch {
    return null;
  }
}

interface AddNewDialogProps {
  open: boolean;
  onClose: () => void;
  onAction: (action: ContentAction, url?: string) => void;
  onQuickLink: (url: string) => void;
  plan?: PlanType;
}

export function AddNewDialog({ open, onClose, onAction, onQuickLink, plan = "free" }: AddNewDialogProps) {
  const [url, setUrl] = useState("");
  const [isFetching, setIsFetching] = useState(false);
  const [detected, setDetected] = useState<DetectedUrlType | null>(null);
  const [fetchedMeta, setFetchedMeta] = useState<{ title?: string; thumbnailUrl?: string } | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const fetchAbort = useRef<AbortController | null>(null);
  const fetchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Reset state when dialog closes
  useEffect(() => {
    if (!open) {
      setUrl("");
      setDetected(null);
      setFetchedMeta(null);
      setIsFetching(false);
      if (fetchAbort.current) fetchAbort.current.abort();
      if (fetchTimer.current) clearTimeout(fetchTimer.current);
    }
  }, [open]);

  // Auto-detect URL type and fetch metadata on URL change
  useEffect(() => {
    const trimmed = url.trim();
    if (!trimmed || trimmed.length < 5) {
      setDetected(null);
      setFetchedMeta(null);
      if (fetchAbort.current) fetchAbort.current.abort();
      if (fetchTimer.current) clearTimeout(fetchTimer.current);
      return;
    }

    const result = detectUrlType(trimmed);
    setDetected(result);

    // Auto-fetch OG metadata for regular links after a debounce
    if (result && (result.type === "link" || result.type === "youtube")) {
      if (fetchTimer.current) clearTimeout(fetchTimer.current);
      if (fetchAbort.current) fetchAbort.current.abort();

      fetchTimer.current = setTimeout(() => {
        const controller = new AbortController();
        fetchAbort.current = controller;
        setIsFetching(true);
        setFetchedMeta(null);

        let normalized = trimmed;
        if (!/^https?:\/\//i.test(normalized)) normalized = "https://" + normalized;

        fetch("/api/links/fetch-thumbnail", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url: normalized }),
          signal: controller.signal,
        })
          .then(async (r) => {
            if (r.ok) {
              const d = await r.json();
              if (!controller.signal.aborted) {
                setFetchedMeta({
                  title: d.title || undefined,
                  thumbnailUrl: d.thumbnailUrl || undefined,
                });
              }
            }
          })
          .catch(() => {})
          .finally(() => {
            if (!controller.signal.aborted) setIsFetching(false);
          });
      }, 600);
    } else {
      setFetchedMeta(null);
      setIsFetching(false);
    }

    return () => {
      if (fetchTimer.current) clearTimeout(fetchTimer.current);
    };
  }, [url]);

  const handleUrlSubmit = useCallback(() => {
    const trimmed = url.trim();
    if (!trimmed) return;

    let normalized = trimmed;
    if (!/^https?:\/\//i.test(normalized)) normalized = "https://" + normalized;

    const result = detected || detectUrlType(trimmed);

    if (result) {
      switch (result.type) {
        case "music":
          onAction("add-music-link", normalized);
          setUrl("");
          return;
        case "map":
          onAction("add-map", normalized);
          setUrl("");
          return;
        case "social":
          onAction("platforms", normalized);
          setUrl("");
          return;
        case "youtube":
        case "link":
        default:
          onQuickLink(normalized);
          setUrl("");
          return;
      }
    }

    onQuickLink(normalized);
    setUrl("");
  }, [url, detected, onAction, onQuickLink]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleUrlSubmit();
    }
  };

  const handleAction = (action: ContentAction) => {
    setUrl("");
    onAction(action);
  };

  return (
    <DialogShell open={open} onClose={onClose} size="lg">
      <DialogHeader
        title="İçerik Ekle"
        subtitle="Profiline yeni içerik ekle"
        icon={<IconPlus className="h-4 w-4 text-brand-400" />}
      />

      <div className="overflow-y-auto flex-1 px-5 pb-5" style={{ maxHeight: "70vh" }}>
        {/* URL Input */}
        <div className="mb-6">
          <label className="text-xs font-medium text-zinc-500 mb-1.5 block">URL Yapıştır</label>
          <div className="flex gap-2">
            <div className="relative flex-1">
              {detected ? (
                <detected.icon
                  className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 transition-colors"
                  style={{ color: detected.color }}
                />
              ) : (
                <IconLink className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
              )}
              <input
                ref={inputRef}
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="https://example.com"
                autoCapitalize="off"
                autoCorrect="off"
                autoComplete="off"
                className="w-full rounded-xl border border-white/10 bg-zinc-800/50 py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-zinc-600 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 transition-colors"
              />
            </div>
            <button
              onClick={handleUrlSubmit}
              disabled={!url.trim() || isFetching}
              className="flex h-[42px] w-[42px] items-center justify-center rounded-xl bg-brand-500 text-white hover:bg-brand-600 disabled:opacity-40 disabled:hover:bg-brand-500 transition-colors shrink-0"
            >
              {isFetching ? (
                <IconLoader2 className="h-4 w-4 animate-spin" />
              ) : (
                <IconArrowRight className="h-4 w-4" />
              )}
            </button>
          </div>

          {/* Detection indicator + fetched meta preview */}
          {detected && url.trim() && (
            <div className="mt-2 rounded-lg border border-white/[0.06] bg-zinc-800/30 px-3 py-2 flex items-center gap-2.5">
              <detected.icon className="h-4 w-4 shrink-0" style={{ color: detected.color }} />
              <div className="flex-1 min-w-0">
                {isFetching ? (
                  <p className="text-xs text-zinc-500 flex items-center gap-1.5">
                    <IconLoader2 className="h-3 w-3 animate-spin" />
                    Sayfa bilgileri alınıyor...
                  </p>
                ) : fetchedMeta?.title ? (
                  <div className="flex items-center gap-2 min-w-0">
                    {fetchedMeta.thumbnailUrl && (
                      <img src={getImageUrl(fetchedMeta.thumbnailUrl, 64)} alt="" className="h-8 w-8 rounded object-cover shrink-0" />
                    )}
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-white truncate">{fetchedMeta.title}</p>
                      <p className="text-[10px] text-zinc-500 truncate">{detected.label} olarak eklenecek</p>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-zinc-400">
                    <span style={{ color: detected.color }} className="font-medium">{detected.label}</span>
                    {" "}olarak algılandı
                  </p>
                )}
              </div>
              {!isFetching && (
                <button
                  onClick={handleUrlSubmit}
                  className="text-[11px] font-semibold text-brand-400 hover:text-brand-300 transition-colors shrink-0 flex items-center gap-1"
                >
                  <IconCheck className="h-3 w-3" />
                  Ekle
                </button>
              )}
            </div>
          )}
        </div>

        {/* Quick Actions Grid */}
        <div className="mb-6">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-600 mb-2">
            Hızlı İşlemler
          </p>
          <div className="grid grid-cols-2 gap-2">
            {quickActions.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.action}
                  onClick={() => handleAction(item.action)}
                  className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-zinc-800/40 px-3 py-3 text-left hover:bg-white/5 hover:border-white/10 transition-all group"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/5 group-hover:bg-white/10 transition-colors">
                    <Icon className="h-4.5 w-4.5 text-zinc-400 group-hover:text-white transition-colors" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <p className="text-sm font-medium text-white truncate">{item.label}</p>
                      {item.pro && (
                        <span className="inline-flex items-center gap-0.5 rounded-full bg-brand-500/15 px-1.5 py-0.5 text-[9px] font-bold text-brand-400">
                          <IconCrown className="h-2.5 w-2.5" />
                          PRO
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-zinc-500 truncate">{item.description}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Social Networks */}
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-600 mb-2">
            Sosyal Ağlar
          </p>
          <div className="grid grid-cols-2 gap-2">
            {socialPlatforms.map((platformId) => {
              const platform = getPlatformById(platformId);
              if (!platform) return null;
              const TIcon = PLATFORM_TABLER_ICONS[platformId];
              return (
                <button
                  key={platformId}
                  onClick={() => handleAction("platforms")}
                  className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-zinc-800/40 px-3 py-2.5 text-left hover:bg-white/5 hover:border-white/10 transition-all group"
                >
                  <div
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
                    style={{ backgroundColor: platform.color + "18" }}
                  >
                    {TIcon ? (
                      <TIcon size={16} stroke={1.5} color={platform.color} />
                    ) : (
                      <img src={platform.iconUrl} alt="" className="h-4 w-4" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-zinc-300 truncate">{platform.name}</p>
                  </div>
                </button>
              );
            })}
          </div>
          <button
            onClick={() => handleAction("platforms")}
            className="w-full mt-2 rounded-xl border border-dashed border-white/10 py-2.5 text-xs text-zinc-500 hover:text-white hover:border-white/20 transition-colors"
          >
            Tüm platformları gör ({PLATFORMS.length}+)
          </button>
        </div>
      </div>
    </DialogShell>
  );
}
