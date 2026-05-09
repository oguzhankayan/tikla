"use client";

import { useState, useRef } from "react";
import {
  IconAlignLeft,
  IconAlignCenter,
  IconAlignRight,
  IconToggleLeft,
  IconToggleRight,
} from "@tabler/icons-react";
import { DialogShell, DialogHeader } from "@/components/dashboard/dialog-shell";
import { ColorPicker } from "@/components/dashboard/color-picker";
import { cn } from "@/lib/utils";
import { useToast } from "@/components/ui/toast";
import { useIsMobile } from "@/hooks/use-media-query";
import type { Link as LinkType } from "@/lib/db/schema";

interface AddHeaderDialogProps {
  open: boolean;
  onClose: () => void;
  onAdded?: (header: LinkType) => void;
  editLink?: LinkType | null;
  pageId?: string;
}

type Alignment = "left" | "center" | "right";
type ColorTab = "title" | "background";

const ALIGNMENTS: { value: Alignment; icon: React.ElementType; label: string }[] = [
  { value: "left", icon: IconAlignLeft, label: "Sol" },
  { value: "center", icon: IconAlignCenter, label: "Orta" },
  { value: "right", icon: IconAlignRight, label: "Sağ" },
];

export function AddHeaderDialog({ open, onClose, onAdded, editLink, pageId }: AddHeaderDialogProps) {
  const isMobile = useIsMobile();
  const { toast } = useToast();
  const editMeta = editLink?.metadata as { alignment?: Alignment; fontWeight?: number; useProfileColor?: boolean; titleColor?: string; backgroundColor?: string } | null;
  const [title, setTitle] = useState(editLink?.title || "");
  const [alignment, setAlignment] = useState<Alignment>(editMeta?.alignment || "center");
  const [fontWeight, setFontWeight] = useState(editMeta?.fontWeight ? Math.round(((editMeta.fontWeight - 300) / 600) * 100) : 50);
  const [colorTab, setColorTab] = useState<ColorTab>("title");
  const [useProfileColor, setUseProfileColor] = useState(editMeta?.useProfileColor ?? true);
  const [titleColor, setTitleColor] = useState(editMeta?.titleColor || "#ffffff");
  const [bgColor, setBgColor] = useState(editMeta?.backgroundColor || "transparent");
  const [saving, setSaving] = useState(false);

  // Re-populate when editLink changes
  const lastEditId = useRef<string | null>(null);
  if (editLink && editLink.id !== lastEditId.current) {
    lastEditId.current = editLink.id;
    const m = editLink.metadata as typeof editMeta;
    setTitle(editLink.title);
    setAlignment(m?.alignment || "center");
    setFontWeight(m?.fontWeight ? Math.round(((m.fontWeight - 300) / 600) * 100) : 50);
    setUseProfileColor(m?.useProfileColor ?? true);
    setTitleColor(m?.titleColor || "#ffffff");
    setBgColor(m?.backgroundColor || "transparent");
  }
  if (!editLink && lastEditId.current) {
    lastEditId.current = null;
  }

  const resolvedFontWeight = Math.round((fontWeight / 100) * 600 + 300); // 300-900

  const handleAdd = async () => {
    if (!title.trim()) return;
    setSaving(true);
    try {
      const payload = {
        title: title.trim(),
        url: "#",
        type: "header" as const,
        metadata: {
          alignment,
          fontWeight: resolvedFontWeight,
          titleColor: useProfileColor ? undefined : titleColor,
          backgroundColor: bgColor === "transparent" ? undefined : bgColor,
          useProfileColor,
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
          setAlignment("center");
          setFontWeight(50);
          setUseProfileColor(true);
        }
        onClose();
      } else {
        toast("Başlık kaydedilemedi. Lütfen tekrar deneyin.", "error");
      }
    } catch {
      toast("Bağlantı hatası. Lütfen tekrar deneyin.", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <DialogShell open={open} onClose={onClose} size="sm">
      <DialogHeader title="Başlık" />

            <div className="flex-1 overflow-y-auto px-5 pb-4 space-y-5">
              {/* Alignment */}
              <div className="grid grid-cols-3 gap-2">
                {ALIGNMENTS.map(({ value, icon: Icon, label }) => (
                  <button
                    key={value}
                    onClick={() => setAlignment(value)}
                    className={cn(
                      "flex flex-col items-center justify-center gap-1.5 rounded-xl border py-4 transition-colors",
                      alignment === value
                        ? "border-brand-500 bg-brand-500/10 text-brand-400"
                        : "border-white/10 bg-zinc-800/50 text-zinc-400 hover:bg-zinc-800"
                    )}
                  >
                    <Icon className="h-5 w-5" />
                    <span className="text-xs font-medium">{label}</span>
                  </button>
                ))}
              </div>

              {/* Title input */}
              <input
                type="text"
                autoFocus={!isMobile}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleAdd()}
                placeholder="Başlığınızı buraya girin"
                className="w-full rounded-2xl border border-white/10 bg-zinc-800 px-4 py-3 text-sm text-white placeholder:text-zinc-500 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 text-center"
                style={{
                  textAlign: alignment,
                  fontWeight: resolvedFontWeight,
                }}
              />

              {/* Font weight */}
              <div>
                <p className="text-sm text-zinc-300 mb-3">Font Ağırlığı</p>
                <div className="flex items-center gap-3">
                  <span className="text-zinc-500 text-sm font-light">A</span>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={fontWeight}
                    onChange={(e) => setFontWeight(Number(e.target.value))}
                    className="flex-1 accent-brand-500"
                  />
                  <span className="text-white text-base font-bold">A</span>
                </div>
              </div>

              {/* Customize Color */}
              <div>
                <p className="text-sm text-zinc-300 mb-3">Rengi Özelleştir</p>

                {/* Use theme color toggle */}
                <div className="flex items-center justify-between mb-4">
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
                      {(["title", "background"] as ColorTab[]).map((t) => (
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
                      value={colorTab === "title" ? titleColor : bgColor}
                      onChange={colorTab === "title" ? setTitleColor : setBgColor}
                      allowTransparent={colorTab === "background"}
                    />
                  </>
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="px-5 pb-5 pt-2 border-t border-white/5">
              <button
                onClick={handleAdd}
                disabled={!title.trim() || saving}
                className="w-full rounded-2xl bg-white py-3.5 text-sm font-bold text-black hover:bg-zinc-100 transition-colors disabled:opacity-40"
              >
                {saving ? (editLink ? "Kaydediliyor..." : "Ekleniyor...") : (editLink ? "Kaydet" : "Ekle")}
              </button>
            </div>
    </DialogShell>
  );
}
