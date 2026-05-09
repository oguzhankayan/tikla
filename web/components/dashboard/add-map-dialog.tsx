"use client";

import { useState, useRef } from "react";
import { DialogShell, DialogHeader } from "@/components/dashboard/dialog-shell";
import { IconMapPin, IconNavigation } from "@tabler/icons-react";
import type { Link as LinkType } from "@/lib/db/schema";
import { useIsMobile } from "@/hooks/use-media-query";

interface AddMapDialogProps {
  open: boolean;
  onClose: () => void;
  onAdded?: (link: LinkType) => void;
  editLink?: LinkType | null;
  pageId?: string;
  prefillUrl?: string;
}

export function AddMapDialog({ open, onClose, onAdded, editLink, pageId, prefillUrl }: AddMapDialogProps) {
  const isMobile = useIsMobile();
  const editMeta = editLink?.metadata as { address?: string } | null;
  const [title, setTitle] = useState(editLink?.title || "");
  const [address, setAddress] = useState(editMeta?.address || "");
  const [saving, setSaving] = useState(false);

  const lastEditId = useRef<string | null>(null);
  if (editLink && editLink.id !== lastEditId.current) {
    lastEditId.current = editLink.id;
    const m = editLink.metadata as typeof editMeta;
    setTitle(editLink.title);
    setAddress(m?.address || "");
  }
  if (!editLink && lastEditId.current) {
    lastEditId.current = null;
  }

  // Reset + prefill when dialog opens fresh
  const wasOpen = useRef(false);
  if (open && !wasOpen.current && !editLink) {
    setTitle("");
    if (prefillUrl) {
      // Try to extract query from Google Maps URL
      try {
        const u = new URL(prefillUrl);
        const q = u.searchParams.get("q") || u.searchParams.get("query") || "";
        setAddress(q || prefillUrl);
      } catch {
        setAddress(prefillUrl);
      }
    } else {
      setAddress("");
    }
  }
  wasOpen.current = open;

  // Build a static maps embed URL from address
  const encodedAddress = encodeURIComponent(address.trim());
  const embedUrl = address.trim()
    ? `https://www.google.com/maps?q=${encodedAddress}&output=embed`
    : "";
  const directionsUrl = address.trim()
    ? `https://www.google.com/maps/dir/?api=1&destination=${encodedAddress}`
    : "";

  const handleAdd = async () => {
    if (!address.trim()) return;
    setSaving(true);
    try {
      const payload = {
        title: title.trim() || address.trim(),
        url: directionsUrl,
        type: "map" as const,
        metadata: {
          address: address.trim(),
          directionsUrl,
          embedUrl,
          size: "big",
        },
      };
      const isEdit = !!editLink;
      const res = await fetch(isEdit ? `/api/links/${editLink.id}` : "/api/links", {
        method: isEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, ...(pageId && !isEdit ? { pageId } : {}) }),
      });
      if (res.ok) {
        const data = await res.json();
        onAdded?.(isEdit ? { ...editLink, ...payload, metadata: payload.metadata as Record<string, unknown> } : data.link);
        if (!isEdit) {
          setTitle("");
          setAddress("");
        }
        onClose();
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <DialogShell open={open} onClose={onClose}>
        <DialogHeader title="Harita Ekle" icon={<IconMapPin className="h-4 w-4 text-red-400" />} />

            <div className="flex-1 overflow-y-auto px-5 pb-4 space-y-4">
              <p className="text-xs text-zinc-500">
                İşletme adresini gir, profilinde otomatik harita ve yol tarifi butonu görünsün.
              </p>

              {/* Title */}
              <div>
                <label className="text-xs text-zinc-400 mb-1.5 block">
                  Başlık (opsiyonel)
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Mağazamız, Ofisimiz..."
                  className="w-full rounded-xl border border-white/10 bg-zinc-800 px-4 py-3 text-sm text-white placeholder:text-zinc-500 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                />
              </div>

              {/* Address */}
              <div>
                <label className="text-xs text-zinc-400 mb-1.5 block">
                  Adres *
                </label>
                <textarea
                  autoFocus={!isMobile}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Örn: Bağdat Caddesi No:123, Kadıköy, İstanbul"
                  rows={2}
                  className="w-full rounded-xl border border-white/10 bg-zinc-800 px-4 py-3 text-sm text-white placeholder:text-zinc-500 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 resize-none"
                />
              </div>

              {/* Map Preview */}
              {address.trim() && (
                <div>
                  <label className="text-xs text-zinc-400 mb-1.5 block">Önizleme</label>
                  <div className="rounded-xl overflow-hidden border border-white/10">
                    <iframe
                      src={embedUrl}
                      className="w-full h-40 border-0"
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      allowFullScreen
                    />
                    <div className="flex items-center gap-2 px-3 py-2.5 bg-zinc-800/50">
                      <IconMapPin className="h-3.5 w-3.5 text-red-400 flex-shrink-0" />
                      <span className="text-xs text-zinc-300 flex-1 truncate">
                        {address}
                      </span>
                      <div className="flex items-center gap-1 text-[10px] text-blue-400">
                        <IconNavigation className="h-3 w-3" />
                        Yol Tarifi
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="px-5 pb-5 pt-2 border-t border-white/5">
              <button
                onClick={handleAdd}
                disabled={!address.trim() || saving}
                className="w-full rounded-2xl bg-white py-3.5 text-sm font-bold text-black hover:bg-zinc-100 transition-colors disabled:opacity-40"
              >
                {saving ? (editLink ? "Kaydediliyor..." : "Ekleniyor...") : (editLink ? "Kaydet" : "Haritayı Ekle")}
              </button>
            </div>
    </DialogShell>
  );
}
