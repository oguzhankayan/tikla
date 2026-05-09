"use client";

import { useState, useRef } from "react";
import { IconMail } from "@tabler/icons-react";
import { DialogShell, DialogHeader } from "@/components/dashboard/dialog-shell";
import type { Link as LinkType } from "@/lib/db/schema";
import { useIsMobile } from "@/hooks/use-media-query";

interface AddContactFormDialogProps {
  open: boolean;
  onClose: () => void;
  onAdded?: (link: LinkType) => void;
  editLink?: LinkType | null;
  pageId?: string;
}

export function AddContactFormDialog({ open, onClose, onAdded, editLink, pageId }: AddContactFormDialogProps) {
  const isMobile = useIsMobile();
  const editMeta = editLink?.metadata as { description?: string } | null;
  const [title, setTitle] = useState(editLink?.title || "Bana Ulaş");
  const [description, setDescription] = useState(editMeta?.description || "");
  const [saving, setSaving] = useState(false);

  const lastEditId = useRef<string | null>(null);
  if (editLink && editLink.id !== lastEditId.current) {
    lastEditId.current = editLink.id;
    const m = editLink.metadata as typeof editMeta;
    setTitle(editLink.title);
    setDescription(m?.description || "");
  }
  if (!editLink && lastEditId.current) {
    lastEditId.current = null;
  }

  const handleAdd = async () => {
    if (!title.trim()) return;
    setSaving(true);
    try {
      const payload = {
        title: title.trim(),
        url: "#contact-form",
        type: "contact-form" as const,
        metadata: {
          description: description.trim() || undefined,
          fields: ["name", "email", "message"],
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
          setTitle("Bana Ulaş");
          setDescription("");
        }
        onClose();
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <DialogShell open={open} onClose={onClose} size="sm">
      <DialogHeader title="İletişim Formu" icon={<IconMail className="h-4 w-4 text-brand-400" />} />

      <div className="flex-1 overflow-y-auto px-5 pb-4 space-y-4">
        <p className="text-xs text-zinc-500">
          Profiline bir iletişim formu ekle. Ziyaretçilerin sana doğrudan mesaj göndermesini sağla.
        </p>

        {/* Title */}
        <div>
          <label className="text-xs text-zinc-400 mb-1.5 block">Form Başlığı</label>
          <input
            type="text"
            autoFocus={!isMobile}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Bana Ulaş"
            className="w-full rounded-xl border border-white/10 bg-zinc-800 px-4 py-3 text-sm text-white placeholder:text-zinc-500 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
          />
        </div>

        {/* Description */}
        <div>
          <label className="text-xs text-zinc-400 mb-1.5 block">Açıklama (opsiyonel)</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Sorularınız veya iş birliği teklifleriniz için bana yazabilirsiniz."
            rows={3}
            className="w-full rounded-xl border border-white/10 bg-zinc-800 px-4 py-3 text-sm text-white placeholder:text-zinc-500 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 resize-none"
          />
        </div>

        {/* Preview */}
        <div>
          <label className="text-xs text-zinc-400 mb-1.5 block">Önizleme</label>
          <div className="rounded-xl border border-white/10 bg-zinc-800/50 p-4 space-y-2.5">
            <p className="text-sm font-medium text-white">{title || "Bana Ulaş"}</p>
            {description && <p className="text-xs text-zinc-500">{description}</p>}
            <div className="space-y-2">
              <div className="h-8 rounded-lg bg-zinc-700/50 px-3 flex items-center text-xs text-zinc-500">Ad Soyad</div>
              <div className="h-8 rounded-lg bg-zinc-700/50 px-3 flex items-center text-xs text-zinc-500">E-posta</div>
              <div className="h-14 rounded-lg bg-zinc-700/50 px-3 pt-2 text-xs text-zinc-500">Mesajınız...</div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="px-5 pb-5 pt-2 border-t border-white/5">
        <button
          onClick={handleAdd}
          disabled={!title.trim() || saving}
          className="w-full rounded-2xl bg-white py-3.5 text-sm font-bold text-black hover:bg-zinc-100 transition-colors disabled:opacity-40"
        >
          {saving ? (editLink ? "Kaydediliyor..." : "Ekleniyor...") : (editLink ? "Kaydet" : "Profilime Ekle")}
        </button>
      </div>
    </DialogShell>
  );
}
