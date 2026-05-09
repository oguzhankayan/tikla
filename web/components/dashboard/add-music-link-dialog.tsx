"use client";

import { useState, useRef } from "react";
import { DialogShell, DialogHeader } from "@/components/dashboard/dialog-shell";
import {
  IconX,
  IconMusic,
  IconUpload,
  IconPlus,
  IconTrash,
} from "@tabler/icons-react";
import { useToast } from "@/components/ui/toast";
import type { Link as LinkType } from "@/lib/db/schema";
import { authFetch } from "@/lib/utils/auth-fetch";
import { getImageUrl } from "@/lib/image-url";
import { useIsMobile } from "@/hooks/use-media-query";

const PLATFORMS = [
  { key: "spotify", label: "Spotify", color: "#1DB954", icon: "🟢" },
  { key: "appleMusic", label: "Apple Music", color: "#FA2D48", icon: "🔴" },
  { key: "youtubeMusic", label: "YouTube Music", color: "#FF0000", icon: "🔴" },
  { key: "deezer", label: "Deezer", color: "#A238FF", icon: "🟣" },
  { key: "tidal", label: "Tidal", color: "#000000", icon: "⬛" },
  { key: "amazonMusic", label: "Amazon Music", color: "#25D1DA", icon: "🔵" },
  { key: "soundcloud", label: "SoundCloud", color: "#FF5500", icon: "🟠" },
] as const;

type PlatformKey = (typeof PLATFORMS)[number]["key"];

// Detect which music platform a URL belongs to
function detectMusicPlatform(url: string): PlatformKey | null {
  try {
    const host = new URL(url).hostname.toLowerCase();
    if (host.includes("spotify")) return "spotify";
    if (host.includes("music.apple")) return "appleMusic";
    if (host.includes("youtube") || host.includes("youtu.be")) return "youtubeMusic";
    if (host.includes("deezer")) return "deezer";
    if (host.includes("tidal")) return "tidal";
    if (host.includes("amazon")) return "amazonMusic";
    if (host.includes("soundcloud")) return "soundcloud";
  } catch {}
  return null;
}

interface AddMusicLinkDialogProps {
  open: boolean;
  onClose: () => void;
  onAdded?: (link: LinkType) => void;
  editLink?: LinkType | null;
  pageId?: string;
  prefillUrl?: string;
}

export function AddMusicLinkDialog({ open, onClose, onAdded, editLink, pageId, prefillUrl }: AddMusicLinkDialogProps) {
  const isMobile = useIsMobile();
  const { toast } = useToast();
  const editMeta = editLink?.metadata as { artist?: string; platformUrls?: Record<string, string> } | null;
  const initPlatformUrls = (editMeta?.platformUrls || {}) as Partial<Record<PlatformKey, string>>;
  const initActivePlatforms = editMeta?.platformUrls
    ? (Object.keys(editMeta.platformUrls) as PlatformKey[])
    : ["spotify" as PlatformKey];

  const [title, setTitle] = useState(editLink?.title || "");
  const [artist, setArtist] = useState(editMeta?.artist || "");
  const [coverUrl, setCoverUrl] = useState(editLink?.thumbnailUrl || "");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [platformUrls, setPlatformUrls] = useState<Partial<Record<PlatformKey, string>>>(initPlatformUrls);
  const [activePlatforms, setActivePlatforms] = useState<PlatformKey[]>(initActivePlatforms);

  // Re-populate when editLink changes
  const lastEditId = useRef<string | null>(null);
  if (editLink && editLink.id !== lastEditId.current) {
    lastEditId.current = editLink.id;
    const m = editLink.metadata as typeof editMeta;
    setTitle(editLink.title);
    setArtist(m?.artist || "");
    setCoverUrl(editLink.thumbnailUrl || "");
    const pUrls = (m?.platformUrls || {}) as Partial<Record<PlatformKey, string>>;
    setPlatformUrls(pUrls);
    setActivePlatforms(Object.keys(pUrls).length > 0 ? (Object.keys(pUrls) as PlatformKey[]) : ["spotify"]);
  }
  if (!editLink && lastEditId.current) {
    lastEditId.current = null;
  }

  // Reset + prefill when dialog opens fresh
  const wasOpen = useRef(false);
  if (open && !wasOpen.current && !editLink) {
    setTitle("");
    setArtist("");
    setCoverUrl("");
    if (prefillUrl) {
      const detectedKey = detectMusicPlatform(prefillUrl);
      if (detectedKey) {
        setPlatformUrls({ [detectedKey]: prefillUrl } as Partial<Record<PlatformKey, string>>);
        setActivePlatforms([detectedKey]);
      } else {
        setPlatformUrls({});
        setActivePlatforms(["spotify"]);
      }
    } else {
      setPlatformUrls({});
      setActivePlatforms(["spotify"]);
    }
  }
  wasOpen.current = open;

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("type", "thumbnail");
      const res = await authFetch("/api/upload", { method: "POST", body: formData });
      if (res.ok) {
        const data = await res.json();
        setCoverUrl(data.url);
      }
    } finally {
      setUploading(false);
    }
  };

  const togglePlatform = (key: PlatformKey) => {
    if (activePlatforms.includes(key)) {
      // Remove the active platform
      setActivePlatforms((prev) => prev.filter((k) => k !== key));
      setPlatformUrls((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    } else {
      // Only one platform at a time — replace the current one
      setActivePlatforms([key]);
      setPlatformUrls((prev) => {
        // Keep only the new platform's URL (if any existed)
        return { [key]: prev[key] || "" } as Partial<Record<PlatformKey, string>>;
      });
    }
  };

  const handleAdd = async () => {
    if (!title.trim()) return;
    const filledUrls = Object.fromEntries(
      Object.entries(platformUrls).filter(([, v]) => v && v.trim())
    );
    if (Object.keys(filledUrls).length === 0) return;

    setSaving(true);
    try {
      const payload = {
        title: title.trim(),
        url: Object.values(filledUrls)[0] || "#music",
        type: "music-link" as const,
        thumbnailUrl: coverUrl || undefined,
        metadata: {
          artist: artist.trim() || undefined,
          platformUrls: filledUrls,
          size: "big",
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
        onAdded?.(isEdit ? { ...editLink, ...payload, thumbnailUrl: coverUrl || null, metadata: payload.metadata as Record<string, unknown> } : data.link);
        if (!isEdit) {
          setTitle("");
          setArtist("");
          setCoverUrl("");
          setPlatformUrls({});
          setActivePlatforms(["spotify"]);
        }
        onClose();
      } else {
        toast("Müzik linki kaydedilemedi. Lütfen tekrar deneyin.", "error");
      }
    } catch {
      toast("Bağlantı hatası. Lütfen tekrar deneyin.", "error");
    } finally {
      setSaving(false);
    }
  };

  const fetchCover = async (url: string) => {
    if (!url || coverUrl) return; // don't overwrite existing cover
    const isSpotify = url.includes("spotify.com") || url.includes("spotify.link");
    const isYoutube = url.includes("youtube.com") || url.includes("youtu.be") || url.includes("music.youtube.com");
    if (!isSpotify && !isYoutube) return;
    try {
      const res = await authFetch(`/api/oembed?url=${encodeURIComponent(url)}`);
      if (res.ok) {
        const data = await res.json();
        if (data.thumbnail) setCoverUrl(data.thumbnail);
        if (data.title && !title.trim()) setTitle(data.title);
      }
    } catch {}
  };

  const handlePlatformUrlChange = (key: PlatformKey, value: string) => {
    setPlatformUrls((prev) => ({ ...prev, [key]: value }));
    // Auto-fetch cover on paste (detect full URL)
    if (value.startsWith("http")) fetchCover(value);
  };

  const inactivePlatforms = PLATFORMS.filter((p) => !activePlatforms.includes(p.key));

  return (
    <DialogShell open={open} onClose={onClose}>
      <DialogHeader title="Akıllı Müzik Bağlantısı" icon={<IconMusic className="h-4 w-4 text-brand-400" />} />

            <div className="flex-1 overflow-y-auto px-5 pb-4 space-y-4">
              {/* Cover Art */}
              <div>
                <label className="text-xs text-zinc-400 mb-1.5 block">Kapak Görseli</label>
                {coverUrl ? (
                  <div className="relative rounded-xl overflow-hidden w-32 h-32 mx-auto">
                    <img src={getImageUrl(coverUrl, 400)} alt="" className="w-full h-full object-cover" />
                    <button
                      onClick={() => setCoverUrl("")}
                      className="absolute top-1.5 right-1.5 p-1 rounded-full bg-black/50 backdrop-blur-sm text-white/70 hover:text-red-400 transition-colors"
                    >
                      <IconX className="h-3 w-3" />
                    </button>
                  </div>
                ) : (
                  <label className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-white/10 py-6 cursor-pointer hover:border-brand-500/50 transition-colors">
                    <IconUpload className="h-5 w-5 text-zinc-500" />
                    <span className="text-xs text-zinc-500">
                      {uploading ? "Yükleniyor..." : "Albüm kapağı yükle"}
                    </span>
                    <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                  </label>
                )}
              </div>

              {/* Title */}
              <div>
                <label className="text-xs text-zinc-400 mb-1.5 block">Şarkı / Albüm Adı *</label>
                <input
                  type="text"
                  autoFocus={!isMobile}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Şarkı veya albüm adını girin"
                  className="w-full rounded-xl border border-white/10 bg-zinc-800 px-4 py-3 text-sm text-white placeholder:text-zinc-500 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                />
              </div>

              {/* Artist */}
              <div>
                <label className="text-xs text-zinc-400 mb-1.5 block">Sanatçı (opsiyonel)</label>
                <input
                  type="text"
                  value={artist}
                  onChange={(e) => setArtist(e.target.value)}
                  placeholder="Sanatçı adı"
                  className="w-full rounded-xl border border-white/10 bg-zinc-800 px-4 py-3 text-sm text-white placeholder:text-zinc-500 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                />
              </div>

              {/* Platform URLs */}
              <div>
                <label className="text-xs text-zinc-400 mb-2 block">Platform Bağlantıları *</label>
                <div className="space-y-2.5">
                  {activePlatforms.map((key) => {
                    const platform = PLATFORMS.find((p) => p.key === key)!;
                    return (
                      <div key={key} className="flex items-center gap-2">
                        <div
                          className="flex-shrink-0 h-8 w-8 rounded-lg flex items-center justify-center text-white text-xs font-bold"
                          style={{ backgroundColor: platform.color }}
                        >
                          {platform.label[0]}
                        </div>
                        <input
                          type="url"
                          autoCapitalize="off"
                          autoCorrect="off"
                          value={platformUrls[key] || ""}
                          onChange={(e) => handlePlatformUrlChange(key, e.target.value)}
                          placeholder={`${platform.label} linki`}
                          className="flex-1 min-w-0 rounded-xl border border-white/10 bg-zinc-800 px-3 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                        />
                        <button
                          onClick={() => togglePlatform(key)}
                          className="flex-shrink-0 p-1.5 rounded-lg text-zinc-500 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                        >
                          <IconTrash className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>

                {/* Add platform */}
                {inactivePlatforms.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {inactivePlatforms.map((p) => (
                      <button
                        key={p.key}
                        onClick={() => togglePlatform(p.key)}
                        className="flex items-center gap-1.5 rounded-full border border-white/10 px-3 py-1.5 text-xs text-zinc-400 hover:border-brand-500/50 hover:text-white transition-colors"
                      >
                        <IconPlus className="h-3 w-3" />
                        {p.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="px-5 pb-5 pt-2 border-t border-white/5">
              <button
                onClick={handleAdd}
                disabled={!title.trim() || Object.values(platformUrls).filter((v) => v?.trim()).length === 0 || saving}
                className="w-full rounded-2xl bg-white py-3.5 text-sm font-bold text-black hover:bg-zinc-100 transition-colors disabled:opacity-40"
              >
                {saving ? (editLink ? "Kaydediliyor..." : "Ekleniyor...") : (editLink ? "Kaydet" : "Müzik Bağlantısı Ekle")}
              </button>
            </div>
    </DialogShell>
  );
}
