"use client";

import { useState, useRef } from "react";
import {
  IconX,
  IconCalendar,
  IconMapPin,
  IconClock,
  IconUpload,
} from "@tabler/icons-react";
import { DialogShell, DialogHeader } from "@/components/dashboard/dialog-shell";
import { useToast } from "@/components/ui/toast";
import type { Link as LinkType } from "@/lib/db/schema";
import { authFetch } from "@/lib/utils/auth-fetch";
import { getImageUrl } from "@/lib/image-url";
import { useIsMobile } from "@/hooks/use-media-query";

interface AddEventDialogProps {
  open: boolean;
  onClose: () => void;
  onAdded?: (link: LinkType) => void;
  editLink?: LinkType | null;
  pageId?: string;
}

export function AddEventDialog({ open, onClose, onAdded, editLink, pageId }: AddEventDialogProps) {
  const isMobile = useIsMobile();
  const { toast } = useToast();
  const editMeta = editLink?.metadata as { description?: string; eventDate?: string; location?: string } | null;
  const initDate = editMeta?.eventDate ? editMeta.eventDate.split("T")[0] : "";
  const initTime = editMeta?.eventDate?.includes("T") ? editMeta.eventDate.split("T")[1]?.slice(0, 5) : "";

  const [title, setTitle] = useState(editLink?.title || "");
  const [description, setDescription] = useState(editMeta?.description || "");
  const [date, setDate] = useState(initDate);
  const [time, setTime] = useState(initTime);
  const [location, setLocation] = useState(editMeta?.location || "");
  const [ticketUrl, setTicketUrl] = useState(editLink?.url && editLink.url !== "#event" ? editLink.url : "");
  const [thumbnailUrl, setThumbnailUrl] = useState(editLink?.thumbnailUrl || "");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const lastEditId = useRef<string | null>(null);
  if (editLink && editLink.id !== lastEditId.current) {
    lastEditId.current = editLink.id;
    const m = editLink.metadata as typeof editMeta;
    setTitle(editLink.title);
    setDescription(m?.description || "");
    setDate(m?.eventDate ? m.eventDate.split("T")[0] : "");
    setTime(m?.eventDate?.includes("T") ? m.eventDate.split("T")[1]?.slice(0, 5) || "" : "");
    setLocation(m?.location || "");
    setTicketUrl(editLink.url && editLink.url !== "#event" ? editLink.url : "");
    setThumbnailUrl(editLink.thumbnailUrl || "");
  }
  if (!editLink && lastEditId.current) {
    lastEditId.current = null;
  }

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
        setThumbnailUrl(data.url);
      }
    } finally {
      setUploading(false);
    }
  };

  const handleAdd = async () => {
    if (!title.trim() || !date) return;
    setSaving(true);
    try {
      const eventDateTime = time ? `${date}T${time}` : `${date}T00:00`;
      const payload = {
        title: title.trim(),
        url: ticketUrl.trim() || "#event",
        type: "event" as const,
        thumbnailUrl: thumbnailUrl || undefined,
        metadata: {
          description: description.trim() || undefined,
          eventDate: eventDateTime,
          location: location.trim() || undefined,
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
        onAdded?.(isEdit ? { ...editLink, ...payload, thumbnailUrl: thumbnailUrl || null, metadata: payload.metadata as Record<string, unknown> } : data.link);
        if (!isEdit) {
          setTitle("");
          setDescription("");
          setDate("");
          setTime("");
          setLocation("");
          setTicketUrl("");
          setThumbnailUrl("");
        }
        onClose();
      } else {
        toast("Etkinlik kaydedilemedi. Lütfen tekrar deneyin.", "error");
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
        title="Etkinlik Oluştur"
        icon={<IconCalendar className="h-4 w-4 text-brand-400" />}
      />

            <div className="flex-1 overflow-y-auto px-5 pb-4 space-y-4">
              {/* Cover image */}
              <div>
                <label className="text-xs text-zinc-400 mb-1.5 block">Kapak Görseli (opsiyonel)</label>
                {thumbnailUrl ? (
                  <div className="relative rounded-xl overflow-hidden aspect-[16/9]">
                    <img src={getImageUrl(thumbnailUrl, 672)} alt="" className="w-full h-full object-cover" />
                    <button
                      onClick={() => setThumbnailUrl("")}
                      className="absolute top-2 right-2 p-1.5 rounded-full bg-black/50 backdrop-blur-sm text-white/70 hover:text-red-400 transition-colors"
                    >
                      <IconX className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ) : (
                  <label className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-white/10 py-6 cursor-pointer hover:border-brand-500/50 transition-colors">
                    <IconUpload className="h-5 w-5 text-zinc-500" />
                    <span className="text-xs text-zinc-500">
                      {uploading ? "Yükleniyor..." : "Görsel yükle"}
                    </span>
                    <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                  </label>
                )}
              </div>

              {/* Title */}
              <div>
                <label className="text-xs text-zinc-400 mb-1.5 block">Etkinlik Adı *</label>
                <input
                  type="text"
                  autoFocus={!isMobile}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Konser, Buluşma, Workshop..."
                  className="w-full rounded-xl border border-white/10 bg-zinc-800 px-4 py-3 text-sm text-white placeholder:text-zinc-500 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                />
              </div>

              {/* Description */}
              <div>
                <label className="text-xs text-zinc-400 mb-1.5 block">Açıklama (opsiyonel)</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Etkinlik hakkında kısa bilgi..."
                  rows={2}
                  className="w-full rounded-xl border border-white/10 bg-zinc-800 px-4 py-3 text-sm text-white placeholder:text-zinc-500 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 resize-none"
                />
              </div>

              {/* Date & Time */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-zinc-400 mb-1.5 flex items-center gap-1">
                    <IconCalendar className="h-3 w-3" /> Tarih *
                  </label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-zinc-800 px-4 py-3 text-sm text-white focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 [color-scheme:dark]"
                  />
                </div>
                <div>
                  <label className="text-xs text-zinc-400 mb-1.5 flex items-center gap-1">
                    <IconClock className="h-3 w-3" /> Saat (opsiyonel)
                  </label>
                  <input
                    type="time"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-zinc-800 px-4 py-3 text-sm text-white focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 [color-scheme:dark]"
                  />
                </div>
              </div>

              {/* Location */}
              <div>
                <label className="text-xs text-zinc-400 mb-1.5 flex items-center gap-1">
                  <IconMapPin className="h-3 w-3" /> Konum (opsiyonel)
                </label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="İstanbul, Zorlu PSM"
                  className="w-full rounded-xl border border-white/10 bg-zinc-800 px-4 py-3 text-sm text-white placeholder:text-zinc-500 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                />
              </div>

              {/* Ticket URL */}
              <div>
                <label className="text-xs text-zinc-400 mb-1.5 block">Bilet / Kayıt Linki (opsiyonel)</label>
                <input
                  type="url"
                  autoCapitalize="off"
                  autoCorrect="off"
                  value={ticketUrl}
                  onChange={(e) => setTicketUrl(e.target.value)}
                  placeholder="https://biletix.com/etkinlik"
                  className="w-full rounded-xl border border-white/10 bg-zinc-800 px-4 py-3 text-sm text-white placeholder:text-zinc-500 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                />
              </div>
            </div>

            {/* Footer */}
            <div className="px-5 pb-5 pt-2 border-t border-white/5">
              <button
                onClick={handleAdd}
                disabled={!title.trim() || !date || saving}
                className="w-full rounded-2xl bg-white py-3.5 text-sm font-bold text-black hover:bg-zinc-100 transition-colors disabled:opacity-40"
              >
                {saving ? (editLink ? "Kaydediliyor..." : "Oluşturuluyor...") : (editLink ? "Kaydet" : "Etkinlik Oluştur")}
              </button>
            </div>
    </DialogShell>
  );
}
