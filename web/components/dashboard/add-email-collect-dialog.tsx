"use client";

import { useState, useRef } from "react";
import { IconMail } from "@tabler/icons-react";
import { DialogShell, DialogHeader } from "@/components/dashboard/dialog-shell";
import type { Link as LinkType } from "@/lib/db/schema";
import { useIsMobile } from "@/hooks/use-media-query";

interface AddEmailCollectDialogProps {
  open: boolean;
  onClose: () => void;
  onAdded?: (link: LinkType) => void;
  editLink?: LinkType | null;
  pageId?: string;
}

interface EmailCollectMeta {
  heading?: string;
  buttonText?: string;
  placeholder?: string;
  bgColor?: string;
  buttonColor?: string;
  buttonTextColor?: string;
  textColor?: string;
}

export function AddEmailCollectDialog({ open, onClose, onAdded, editLink, pageId }: AddEmailCollectDialogProps) {
  const isMobile = useIsMobile();
  const editMeta = (editLink?.metadata as EmailCollectMeta) || {};
  const [heading, setHeading] = useState(editMeta.heading || "Bültene Abone Ol");
  const [buttonText, setButtonText] = useState(editMeta.buttonText || "Abone Ol");
  const [placeholder, setPlaceholder] = useState(editMeta.placeholder || "E-posta adresin");
  const [bgColor, setBgColor] = useState(editMeta.bgColor || "");
  const [buttonColor, setButtonColor] = useState(editMeta.buttonColor || "");
  const [buttonTextColor, setButtonTextColor] = useState(editMeta.buttonTextColor || "");
  const [textColor, setTextColor] = useState(editMeta.textColor || "");
  const [saving, setSaving] = useState(false);

  const lastEditId = useRef<string | null>(null);
  if (editLink && editLink.id !== lastEditId.current) {
    lastEditId.current = editLink.id;
    const m = editLink.metadata as EmailCollectMeta;
    setHeading(m?.heading || "Bültene Abone Ol");
    setButtonText(m?.buttonText || "Abone Ol");
    setPlaceholder(m?.placeholder || "E-posta adresin");
    setBgColor(m?.bgColor || "");
    setButtonColor(m?.buttonColor || "");
    setButtonTextColor(m?.buttonTextColor || "");
    setTextColor(m?.textColor || "");
  }
  if (!editLink && lastEditId.current) {
    lastEditId.current = null;
  }

  const handleSave = async () => {
    setSaving(true);
    try {
      const metadata: EmailCollectMeta = {
        heading: heading.trim() || "Bültene Abone Ol",
        buttonText: buttonText.trim() || "Abone Ol",
        placeholder: placeholder.trim() || "E-posta adresin",
        ...(bgColor ? { bgColor } : {}),
        ...(buttonColor ? { buttonColor } : {}),
        ...(buttonTextColor ? { buttonTextColor } : {}),
        ...(textColor ? { textColor } : {}),
      };

      const payload = {
        title: heading.trim() || "Bültene Abone Ol",
        url: "#email-collect",
        type: "email-collect" as const,
        metadata,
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
          setHeading("Bültene Abone Ol");
          setButtonText("Abone Ol");
          setPlaceholder("E-posta adresin");
          setBgColor("");
          setButtonColor("");
          setButtonTextColor("");
          setTextColor("");
        }
        onClose();
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <DialogShell open={open} onClose={onClose} size="sm">
      <DialogHeader title="E-posta Toplama" icon={<IconMail className="h-4 w-4 text-brand-400" />} />

      <div className="flex-1 overflow-y-auto px-5 pb-4 space-y-4">
        <p className="text-xs text-zinc-500">
          Profiline bir e-posta toplama formu ekle. Ziyaretçilerin bültenine abone olmasını sağla.
        </p>

        {/* Heading */}
        <div>
          <label className="text-xs text-zinc-400 mb-1.5 block">Form Başlığı</label>
          <input
            type="text"
            autoFocus={!isMobile}
            value={heading}
            onChange={(e) => setHeading(e.target.value)}
            placeholder="Bültene Abone Ol"
            className="w-full rounded-xl border border-white/10 bg-zinc-800 px-4 py-3 text-sm text-white placeholder:text-zinc-500 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
          />
        </div>

        {/* Button text & placeholder */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-zinc-400 mb-1.5 block">Buton Metni</label>
            <input
              type="text"
              value={buttonText}
              onChange={(e) => setButtonText(e.target.value)}
              placeholder="Abone Ol"
              className="w-full rounded-xl border border-white/10 bg-zinc-800 px-4 py-3 text-sm text-white placeholder:text-zinc-500 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            />
          </div>
          <div>
            <label className="text-xs text-zinc-400 mb-1.5 block">Placeholder</label>
            <input
              type="text"
              value={placeholder}
              onChange={(e) => setPlaceholder(e.target.value)}
              placeholder="E-posta adresin"
              className="w-full rounded-xl border border-white/10 bg-zinc-800 px-4 py-3 text-sm text-white placeholder:text-zinc-500 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            />
          </div>
        </div>

        {/* Color overrides */}
        <div>
          <label className="text-xs text-zinc-400 mb-2 block">Özel Renkler <span className="text-zinc-600">(boş = profil teması)</span></label>
          <div className="grid grid-cols-2 gap-2">
            <ColorInput label="Buton" value={buttonColor} onChange={setButtonColor} />
            <ColorInput label="Buton yazısı" value={buttonTextColor} onChange={setButtonTextColor} />
            <ColorInput label="Arka plan" value={bgColor} onChange={setBgColor} />
            <ColorInput label="Metin" value={textColor} onChange={setTextColor} />
          </div>
        </div>

        {/* Preview */}
        <div>
          <label className="text-xs text-zinc-400 mb-1.5 block">Önizleme</label>
          <div className="rounded-xl border border-white/10 bg-zinc-800/50 p-4 space-y-2">
            {heading && <p className="text-sm font-medium text-center" style={{ color: textColor || "#e4e4e7" }}>{heading}</p>}
            <div className="flex items-center gap-2 rounded-xl overflow-hidden" style={{ backgroundColor: bgColor || "rgba(108,71,255,0.06)", borderColor: (buttonColor || "#6c47ff") + "25", borderWidth: "1px", borderStyle: "solid" }}>
              <div className="flex-1 px-3 py-2.5">
                <span className="text-xs opacity-40" style={{ color: textColor || "#e4e4e7" }}>{placeholder}</span>
              </div>
              <div className="px-3 py-2.5 text-xs font-semibold" style={{ backgroundColor: buttonColor || "#6c47ff", color: buttonTextColor || "#ffffff" }}>
                {buttonText}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="px-5 pb-5 pt-2 border-t border-white/5">
        <button
          onClick={handleSave}
          disabled={saving}
          className="w-full rounded-2xl bg-white py-3.5 text-sm font-bold text-black hover:bg-zinc-100 transition-colors disabled:opacity-40"
        >
          {saving ? (editLink ? "Kaydediliyor..." : "Ekleniyor...") : (editLink ? "Kaydet" : "Profilime Ekle")}
        </button>
      </div>
    </DialogShell>
  );
}

function ColorInput({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex items-center gap-2 rounded-lg border border-white/[0.06] bg-zinc-800 px-2.5 py-2">
      <input
        type="color"
        value={value || "#6c47ff"}
        onChange={(e) => onChange(e.target.value)}
        className="h-5 w-5 cursor-pointer rounded border-0 bg-transparent p-0 flex-shrink-0"
      />
      <div className="flex-1 min-w-0">
        <p className="text-[10px] text-zinc-500 leading-none mb-0.5">{label}</p>
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Tema"
          className="w-full bg-transparent text-xs text-zinc-300 outline-none uppercase placeholder:normal-case placeholder:text-zinc-600"
        />
      </div>
    </div>
  );
}
