"use client";

import { useState, useRef } from "react";
import { DialogShell, DialogHeader } from "@/components/dashboard/dialog-shell";
import { IconPlayerPlay } from "@tabler/icons-react";
import { useToast } from "@/components/ui/toast";
import type { Link as LinkType } from "@/lib/db/schema";
import { authFetch } from "@/lib/utils/auth-fetch";
import { getImageUrl } from "@/lib/image-url";

function extractYouTubeVideoId(url: string): string | null {
  if (!url) return null;
  const m = url.match(
    /(?:youtube\.com\/watch\?.*v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/v\/|youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/,
  );
  return m ? m[1] : null;
}

interface AddYouTubeDialogProps {
  open: boolean;
  onClose: () => void;
  onAdded?: (link: LinkType) => void;
  editLink?: LinkType | null;
  pageId?: string;
}

export function AddYouTubeDialog({ open, onClose, onAdded, editLink, pageId }: AddYouTubeDialogProps) {
  const { toast } = useToast();
  const editMeta = editLink?.metadata as { videoId?: string } | null;

  const [url, setUrl] = useState(editLink?.url || "");
  const [title, setTitle] = useState(editLink?.title || "");
  const [saving, setSaving] = useState(false);
  const [urlError, setUrlError] = useState(false);

  const lastEditId = useRef<string | null>(null);
  if (editLink && editLink.id !== lastEditId.current) {
    lastEditId.current = editLink.id;
    setUrl(editLink.url || "");
    setTitle(editLink.title || "");
    setUrlError(false);
  }
  if (!editLink && lastEditId.current) {
    lastEditId.current = null;
  }

  const videoId = extractYouTubeVideoId(url);
  const thumbnailUrl = videoId ? `https://img.youtube.com/vi/${videoId}/hqdefault.jpg` : null;

  const handleSave = async () => {
    if (!url.trim()) return;
    if (!videoId) {
      setUrlError(true);
      toast("Geçerli bir YouTube video URL'si girin.", "error");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title: title.trim() || "YouTube Video",
        url: url.trim(),
        type: "youtube" as const,
        thumbnailUrl: thumbnailUrl,
        metadata: { videoId },
      };
      const isEdit = !!editLink;
      const res = await authFetch(isEdit ? `/api/links/${editLink.id}` : "/api/links", {
        method: isEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, ...(pageId && !isEdit ? { pageId } : {}) }),
      });
      if (res.ok) {
        const data = await res.json();
        onAdded?.(
          isEdit
            ? { ...editLink, ...payload, thumbnailUrl: thumbnailUrl || null, metadata: payload.metadata as Record<string, unknown> }
            : data.link,
        );
        if (!isEdit) {
          setUrl("");
          setTitle("");
          setUrlError(false);
        }
        onClose();
      } else {
        toast("YouTube linki kaydedilemedi. Lütfen tekrar deneyin.", "error");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <DialogShell open={open} onClose={onClose}>
      <DialogHeader title={editLink ? "YouTube Video Düzenle" : "YouTube Video Ekle"} />

      <div className="px-5 pb-5 space-y-4">
        {/* URL input */}
        <div>
          <label className="block text-xs text-zinc-400 mb-1.5">YouTube Video URL</label>
          <input
            type="text"
            autoCapitalize="off"
            autoCorrect="off"
            placeholder="https://youtube.com/watch?v=... veya youtu.be/..."
            value={url}
            onChange={(e) => {
              setUrl(e.target.value);
              setUrlError(false);
            }}
            className={`w-full rounded-xl border bg-zinc-800/60 px-4 py-3 text-sm text-white placeholder-zinc-600 outline-none transition-colors focus:border-brand-500 ${urlError ? "border-red-500" : "border-white/10"}`}
          />
          {urlError && <p className="text-[11px] text-red-400 mt-1">Geçerli bir YouTube URL&apos;si girin (youtube.com veya youtu.be)</p>}
        </div>

        {/* Thumbnail preview */}
        {thumbnailUrl && (
          <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-zinc-800">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={getImageUrl(thumbnailUrl, 672)} alt="Video önizleme" className="w-full h-full object-cover" />
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="h-14 w-14 rounded-full bg-black/60 flex items-center justify-center backdrop-blur-sm">
                <IconPlayerPlay className="h-7 w-7 text-white ml-1" fill="white" />
              </div>
            </div>
          </div>
        )}

        {/* Title input */}
        <div>
          <label className="block text-xs text-zinc-400 mb-1.5">
            Başlık <span className="text-zinc-600">(opsiyonel)</span>
          </label>
          <input
            type="text"
            placeholder="Video başlığı"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={200}
            className="w-full rounded-xl border border-white/10 bg-zinc-800/60 px-4 py-3 text-sm text-white placeholder-zinc-600 outline-none transition-colors focus:border-brand-500"
          />
        </div>

        {/* Save button */}
        <button
          onClick={handleSave}
          disabled={saving || !url.trim()}
          className="w-full rounded-xl bg-brand-600 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-700 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {saving ? "Kaydediliyor..." : editLink ? "Güncelle" : "Ekle"}
        </button>
      </div>
    </DialogShell>
  );
}
