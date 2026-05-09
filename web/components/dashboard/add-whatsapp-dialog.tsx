"use client";

import { useState, useRef } from "react";
import { IconBrandWhatsapp } from "@tabler/icons-react";
import { DialogShell, DialogHeader } from "@/components/dashboard/dialog-shell";
import type { Link as LinkType } from "@/lib/db/schema";
import { useIsMobile } from "@/hooks/use-media-query";

interface AddWhatsAppDialogProps {
  open: boolean;
  onClose: () => void;
  onAdded?: (link: LinkType) => void;
  editLink?: LinkType | null;
  pageId?: string;
}

export function AddWhatsAppDialog({ open, onClose, onAdded, editLink, pageId }: AddWhatsAppDialogProps) {
  const isMobile = useIsMobile();
  const editMeta = editLink?.metadata as { phoneNumber?: string; message?: string } | null;
  const [title, setTitle] = useState(editLink?.title || "WhatsApp'tan Yaz");
  const [phone, setPhone] = useState(editMeta?.phoneNumber || "");
  const [message, setMessage] = useState(editMeta?.message || "");
  const [saving, setSaving] = useState(false);

  const lastEditId = useRef<string | null>(null);
  if (editLink && editLink.id !== lastEditId.current) {
    lastEditId.current = editLink.id;
    const m = editLink.metadata as typeof editMeta;
    setTitle(editLink.title);
    setPhone(m?.phoneNumber || "");
    setMessage(m?.message || "");
  }
  if (!editLink && lastEditId.current) {
    lastEditId.current = null;
  }

  const wasOpen = useRef(false);
  if (open && !wasOpen.current && !editLink) {
    setTitle("WhatsApp'tan Yaz");
    setPhone("");
    setMessage("");
  }
  wasOpen.current = open;

  const cleanPhone = phone.replace(/[\s\-()+ ]/g, "");

  const buildWhatsAppUrl = () => {
    let waUrl = `https://wa.me/${cleanPhone}`;
    if (message.trim()) {
      waUrl += `?text=${encodeURIComponent(message.trim())}`;
    }
    return waUrl;
  };

  const handleAdd = async () => {
    if (!cleanPhone) return;
    setSaving(true);
    try {
      const payload = {
        title: title.trim() || "WhatsApp'tan Yaz",
        url: buildWhatsAppUrl(),
        type: "link" as const,
        metadata: {
          phoneNumber: cleanPhone,
          message: message.trim() || undefined,
          isWhatsApp: true,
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
          setTitle("WhatsApp'tan Yaz");
          setPhone("");
          setMessage("");
        }
        onClose();
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <DialogShell open={open} onClose={onClose} size="sm">
      <DialogHeader title={editLink ? "WhatsApp Düzenle" : "WhatsApp Bağlantısı"} icon={<IconBrandWhatsapp className="h-4 w-4 text-green-500" />} />

      <div className="flex-1 overflow-y-auto px-5 pb-4 space-y-4">
        <p className="text-xs text-zinc-500">
          Profiline bir WhatsApp butonu ekle. Ziyaretçiler tek tıkla sohbet başlatabilir.
        </p>

        <div>
          <label className="text-xs text-zinc-400 mb-1.5 block">Buton Başlığı</label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="WhatsApp'tan Yaz"
            className="w-full rounded-xl border border-white/10 bg-zinc-800/50 px-4 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 transition-colors"
          />
        </div>

        <div>
          <label className="text-xs text-zinc-400 mb-1.5 block">Telefon Numarası</label>
          <div className="relative">
            <IconBrandWhatsapp className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-green-500/60" />
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="905XXXXXXXXX"
              type="tel"
              autoComplete="tel"
              className="w-full rounded-xl border border-white/10 bg-zinc-800/50 pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 transition-colors"
            />
          </div>
          <p className="text-[11px] text-zinc-600 mt-1">Başında + olmadan ülke koduyla gir (örn. 905XXXXXXXXX)</p>
        </div>

        <div>
          <label className="text-xs text-zinc-400 mb-1.5 block">Önceden Yazılmış Mesaj <span className="text-zinc-600">(isteğe bağlı)</span></label>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Merhaba, bilgi almak istiyorum..."
            rows={3}
            className="w-full rounded-xl border border-white/10 bg-zinc-800/50 px-4 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 transition-colors resize-none"
          />
        </div>
      </div>

      <div className="px-5 pb-5">
        <button
          onClick={handleAdd}
          disabled={!cleanPhone || saving}
          className="w-full rounded-xl bg-green-600 py-2.5 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-40 transition-colors"
        >
          {saving ? "Kaydediliyor..." : editLink ? "Güncelle" : "Ekle"}
        </button>
      </div>
    </DialogShell>
  );
}
