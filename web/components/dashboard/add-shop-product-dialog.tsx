"use client";

import { useState, useRef } from "react";
import { DialogShell, DialogHeader } from "@/components/dashboard/dialog-shell";
import {
  IconX,
  IconShoppingBag,
  IconUpload,
  IconTag,
  IconPercentage,
  IconLoader2,
} from "@tabler/icons-react";
import { useToast } from "@/components/ui/toast";
import type { Link as LinkType } from "@/lib/db/schema";
import { authFetch } from "@/lib/utils/auth-fetch";
import { getImageUrl } from "@/lib/image-url";
import { useIsMobile } from "@/hooks/use-media-query";

interface AddShopProductDialogProps {
  open: boolean;
  onClose: () => void;
  onAdded?: (link: LinkType) => void;
  editLink?: LinkType | null;
  pageId?: string;
}

export function AddShopProductDialog({ open, onClose, onAdded, editLink, pageId }: AddShopProductDialogProps) {
  const isMobile = useIsMobile();
  const { toast } = useToast();
  const editMeta = editLink?.metadata as {
    price?: string;
    originalPrice?: string;
    currency?: string;
  } | null;

  const [title, setTitle] = useState(editLink?.title || "");
  const [productUrl, setProductUrl] = useState(editLink?.url && editLink.url !== "#shop" ? editLink.url : "");
  const [thumbnailUrl, setThumbnailUrl] = useState(editLink?.thumbnailUrl || "");
  const [price, setPrice] = useState(editMeta?.price || "");
  const [originalPrice, setOriginalPrice] = useState(editMeta?.originalPrice || "");
  const [currency, setCurrency] = useState(editMeta?.currency || "TRY");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showDiscount, setShowDiscount] = useState(!!editMeta?.originalPrice);
  const [fetchingMeta, setFetchingMeta] = useState(false);

  // Reset state when dialog opens (new product) or editLink changes
  const lastEditId = useRef<string | null>(null);
  const wasOpen = useRef(false);
  if (editLink && editLink.id !== lastEditId.current) {
    lastEditId.current = editLink.id;
    const m = editLink.metadata as typeof editMeta;
    setTitle(editLink.title);
    setProductUrl(editLink.url && editLink.url !== "#shop" ? editLink.url : "");
    setThumbnailUrl(editLink.thumbnailUrl || "");
    setPrice(m?.price || "");
    setOriginalPrice(m?.originalPrice || "");
    setCurrency(m?.currency || "TRY");
    setShowDiscount(!!m?.originalPrice);
  }
  if (!editLink && lastEditId.current) {
    lastEditId.current = null;
  }
  // Reset form when dialog opens fresh (no editLink)
  if (open && !wasOpen.current && !editLink) {
    setTitle("");
    setProductUrl("");
    setThumbnailUrl("");
    setPrice("");
    setOriginalPrice("");
    setCurrency("TRY");
    setShowDiscount(false);
    setFetchingMeta(false);
  }
  wasOpen.current = open;

  const fetchProductMeta = async (rawUrl: string) => {
    const normalized = rawUrl.trim();
    if (!normalized) return;
    const fullUrl = normalized.startsWith("http") ? normalized : `https://${normalized}`;
    try { new URL(fullUrl); } catch { return; }
    setFetchingMeta(true);
    try {
      const res = await authFetch("/api/links/fetch-thumbnail", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: fullUrl }),
      });
      if (res.ok) {
        const d = await res.json();
        if (d.title && !title.trim()) setTitle(d.title);
        if (d.thumbnailUrl && !thumbnailUrl) setThumbnailUrl(d.thumbnailUrl);
        if (d.price && !price.trim()) {
          // Clean price string: "199.90 TL" → "199.90"
          const cleaned = d.price.replace(/[^\d.,]/g, "");
          if (cleaned) setPrice(cleaned);
        }
      }
    } catch { /* ignore */ } finally {
      setFetchingMeta(false);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast("Dosya boyutu 5MB'dan büyük olamaz.", "error");
      return;
    }
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("type", "thumbnail");
      const res = await authFetch("/api/upload", { method: "POST", body: formData });
      if (res.ok) {
        const data = await res.json();
        setThumbnailUrl(data.url);
      } else {
        toast("Görsel yüklenemedi.", "error");
      }
    } catch {
      toast("Bağlantı hatası.", "error");
    } finally {
      setUploading(false);
    }
  };


  const handleAdd = async () => {
    if (!title.trim()) return;
    setSaving(true);
    try {
      const payload = {
        title: title.trim(),
        url: productUrl.trim() || "#shop",
        type: "shop-product" as const,
        thumbnailUrl: thumbnailUrl || undefined,
        metadata: {
          price: price.trim() || undefined,
          originalPrice: showDiscount && originalPrice.trim() ? originalPrice.trim() : undefined,
          currency,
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
          setProductUrl("");
          setThumbnailUrl("");
          setPrice("");
          setOriginalPrice("");
          setShowDiscount(false);
        }
        onClose();
      } else {
        toast("Ürün kaydedilemedi. Lütfen tekrar deneyin.", "error");
      }
    } catch {
      toast("Bağlantı hatası. Lütfen tekrar deneyin.", "error");
    } finally {
      setSaving(false);
    }
  };

  const currencySymbols: Record<string, string> = {
    TRY: "\u20BA",
    USD: "$",
    EUR: "\u20AC",
    GBP: "\u00A3",
  };

  return (
    <DialogShell open={open} onClose={onClose}>
            <DialogHeader
              title={editLink ? "Ürünü Düzenle" : "Ürün Ekle"}
              icon={<IconShoppingBag className="h-4 w-4 text-emerald-400" />}
            />

            <div className="flex-1 overflow-y-auto px-5 pb-4 space-y-4">
              {/* Product image */}
              <div>
                <label className="text-xs text-zinc-400 mb-1.5 block">Ürün Görseli</label>

                {thumbnailUrl ? (
                  <div className="relative rounded-xl overflow-hidden aspect-square max-h-48">
                    <img src={getImageUrl(thumbnailUrl, 400)} alt="" className="w-full h-full object-cover" />
                    <button
                      onClick={() => setThumbnailUrl("")}
                      className="absolute top-2 right-2 p-1.5 rounded-full bg-black/50 backdrop-blur-sm text-white/70 hover:text-red-400 transition-colors"
                    >
                      <IconX className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ) : (
                  <label className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-white/10 py-8 cursor-pointer hover:border-emerald-500/50 transition-colors">
                    <IconUpload className="h-5 w-5 text-zinc-500" />
                    <span className="text-xs text-zinc-500">
                      {uploading ? "Yükleniyor..." : "Görsel yükle (maks 5MB)"}
                    </span>
                    <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                  </label>
                )}
              </div>

              {/* Product name */}
              <div>
                <label className="text-xs text-zinc-400 mb-1.5 block">Ürün Adı *</label>
                <input
                  type="text"
                  autoFocus={!isMobile}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && e.preventDefault()}
                  placeholder="Örn: iPhone 15 Kılıf"
                  className="w-full rounded-xl border border-white/10 bg-zinc-800 px-4 py-3 text-sm text-white placeholder:text-zinc-500 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                />
              </div>

              {/* Product URL */}
              <div>
                <label className="text-xs text-zinc-400 mb-1.5 block">Ürün Linki</label>
                <div className="relative">
                  <input
                    type="url"
                    autoCapitalize="off"
                    autoCorrect="off"
                    value={productUrl}
                    onChange={(e) => setProductUrl(e.target.value)}
                    onBlur={() => fetchProductMeta(productUrl)}
                    placeholder="https://ornek-site.com/urun-linki"
                    className="w-full rounded-xl border border-white/10 bg-zinc-800 px-4 py-3 text-sm text-white placeholder:text-zinc-500 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                  />
                  {fetchingMeta && (
                    <div className="absolute right-3 top-1/2 -translate-y-1/2">
                      <IconLoader2 className="h-4 w-4 text-zinc-400 animate-spin" />
                    </div>
                  )}
                </div>
              </div>

              {/* Price */}
              <div>
                <label className="text-xs text-zinc-400 mb-1.5 flex items-center gap-1">
                  <IconTag className="h-3 w-3" /> Fiyat
                </label>
                <div className="flex gap-2">
                  <select
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                    className="rounded-xl border border-white/10 bg-zinc-800 px-3 py-3 text-sm text-white focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                  >
                    <option value="TRY">{"\u20BA"} TRY</option>
                    <option value="USD">$ USD</option>
                    <option value="EUR">{"\u20AC"} EUR</option>
                    <option value="GBP">{"\u00A3"} GBP</option>
                  </select>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={price}
                    onChange={(e) => {
                      const v = e.target.value.replace(/[^0-9.,]/g, "");
                      setPrice(v);
                    }}
                    placeholder="99.90"
                    className="flex-1 rounded-xl border border-white/10 bg-zinc-800 px-4 py-3 text-sm text-white placeholder:text-zinc-500 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                  />
                </div>
              </div>

              {/* Discount toggle */}
              <div>
                <button
                  type="button"
                  onClick={() => setShowDiscount(!showDiscount)}
                  className="flex items-center gap-2 text-sm text-zinc-400 hover:text-zinc-200 transition-colors"
                >
                  <IconPercentage className="h-4 w-4" />
                  {showDiscount ? "İndirimi Kaldır" : "İndirimli Fiyat Ekle"}
                </button>

                {showDiscount && (
                  <div className="mt-3 space-y-2">
                    <label className="text-xs text-zinc-400 block">Eski Fiyat (üstü çizili gösterilir)</label>
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-zinc-500">{currencySymbols[currency] || currency}</span>
                      <input
                        type="text"
                        inputMode="decimal"
                        value={originalPrice}
                        onChange={(e) => {
                          const v = e.target.value.replace(/[^0-9.,]/g, "");
                          setOriginalPrice(v);
                        }}
                        placeholder="149.90"
                        className="flex-1 rounded-xl border border-white/10 bg-zinc-800 px-4 py-3 text-sm text-white placeholder:text-zinc-500 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="px-5 pb-5 pt-2 border-t border-white/5">
              {/* Preview card */}
              {(title || thumbnailUrl || price) && (
                <div className="mb-3 rounded-xl border border-white/10 bg-zinc-800/50 p-3">
                  <p className="text-[10px] text-zinc-500 uppercase tracking-wider mb-2">Önizleme</p>
                  <div className="flex items-center gap-3">
                    {thumbnailUrl ? (
                      <img src={getImageUrl(thumbnailUrl, 64)} alt="" className="h-14 w-14 rounded-lg object-cover flex-shrink-0" />
                    ) : (
                      <div className="h-14 w-14 rounded-lg bg-zinc-700 flex items-center justify-center flex-shrink-0">
                        <IconShoppingBag className="h-5 w-5 text-zinc-500" />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-white truncate">{title || "Ürün Adı"}</p>
                      {price && (
                        <div className="flex items-center gap-2 mt-0.5">
                          {showDiscount && originalPrice && (
                            <span className="text-xs text-zinc-500 line-through">
                              {currencySymbols[currency]}{originalPrice}
                            </span>
                          )}
                          <span className="text-sm font-bold text-emerald-400">
                            {currencySymbols[currency]}{price}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              <button
                onClick={handleAdd}
                disabled={!title.trim() || saving || uploading}
                className="w-full rounded-2xl bg-white py-3.5 text-sm font-bold text-black hover:bg-zinc-100 transition-colors disabled:opacity-40"
              >
                {saving ? (editLink ? "Kaydediliyor..." : "Ekleniyor...") : (editLink ? "Kaydet" : "Ürün Ekle")}
              </button>
            </div>
    </DialogShell>
  );
}
