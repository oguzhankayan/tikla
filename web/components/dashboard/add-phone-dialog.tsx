"use client";

import { useState, useRef } from "react";
import { IconPhone } from "@tabler/icons-react";
import { DialogShell, DialogHeader } from "@/components/dashboard/dialog-shell";
import type { Link as LinkType } from "@/lib/db/schema";
import { useIsMobile } from "@/hooks/use-media-query";

interface AddPhoneDialogProps {
  open: boolean;
  onClose: () => void;
  onAdded?: (link: LinkType) => void;
  editLink?: LinkType | null;
  pageId?: string;
}

export function AddPhoneDialog({ open, onClose, onAdded, editLink, pageId }: AddPhoneDialogProps) {
  const isMobile = useIsMobile();
  const editMeta = editLink?.metadata as { phoneNumber?: string } | null;
  const [title, setTitle] = useState(editLink?.title || "Beni Ara");
  const [phone, setPhone] = useState(editMeta?.phoneNumber || "");
  const [saving, setSaving] = useState(false);

  const lastEditId = useRef<string | null>(null);
  if (editLink && editLink.id !== lastEditId.current) {
    lastEditId.current = editLink.id;
    const m = editLink.metadata as typeof editMeta;
    setTitle(editLink.title);
    setPhone(m?.phoneNumber || "");
  }
  if (!editLink && lastEditId.current) {
    lastEditId.current = null;
  }

  const wasOpen = useRef(false);
  if (open && !wasOpen.current && !editLink) {
    setTitle("Beni Ara");
    setPhone("");
  }
  wasOpen.current = open;

  const cleanPhone = phone.replace(/[\s\-()]/g, "");

  const handleAdd = async () => {
    if (!cleanPhone) return;
    setSaving(true);
    try {
      const payload = {
        title: title.trim() || "Beni Ara",
        url: `tel:${cleanPhone}`,
        type: "link" as const,
        metadata: { phoneNumber: cleanPhone },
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
          setTitle("Beni Ara");
          setPhone("");
        }
        onClose();
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <DialogShell open={open} onClose={onClose} size="sm">
      <DialogHeader title={editLink ? "Telefonu Düzenle" : "Telefon Numarası"} icon={<IconPhone className="h-4 w-4 text-brand-400" />} />

      <div className="flex-1 overflow-y-auto px-5 pb-4 space-y-4">
        <p className="text-xs text-zinc-500">
          Profiline bir telefon butonu ekle. Ziyaretçiler tek tıkla arama başlatabilir.
        </p>

        <div>
          <label className="text-xs text-zinc-400 mb-1.5 block">Buton Başlığı</label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Beni Ara"
            className="w-full rounded-xl border border-white/10 bg-zinc-800/50 px-4 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 transition-colors"
          />
        </div>

        <div>
          <label className="text-xs text-zinc-400 mb-1.5 block">Telefon Numarası</label>
          <div className="relative">
            <IconPhone className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+90 5XX XXX XX XX"
              type="tel"
              autoComplete="tel"
              className="w-full rounded-xl border border-white/10 bg-zinc-800/50 pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 transition-colors"
            />
          </div>
          <p className="text-[11px] text-zinc-600 mt-1">Ülke kodu ile birlikte gir (örn. +90)</p>
        </div>
      </div>

      <div className="px-5 pb-5">
        <button
          onClick={handleAdd}
          disabled={!cleanPhone || saving}
          className="w-full rounded-xl bg-brand-500 py-2.5 text-sm font-semibold text-white hover:bg-brand-600 disabled:opacity-40 transition-colors"
        >
          {saving ? "Kaydediliyor..." : editLink ? "Güncelle" : "Ekle"}
        </button>
      </div>
    </DialogShell>
  );
}
