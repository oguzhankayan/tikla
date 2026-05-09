"use client";

import { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  IconX,
  IconSearch,
  IconChevronDown,
  IconChevronUp,
  IconPlus,
} from "@tabler/icons-react";

import { DialogShell, DialogHeader } from "@/components/dashboard/dialog-shell";
import { PLATFORM_TABLER_ICONS } from "@/lib/tabler-platform-icons";
import { authFetch } from "@/lib/utils/auth-fetch";
import { useIsMobile } from "@/hooks/use-media-query";
import {
  PLATFORMS,
  CATEGORY_LABELS,
  getAllCategories,
  getPlatformsByCategory,
  getPlatformById,
  buildPlatformUrl,
  type Platform,
  type PlatformCategory,
} from "@/lib/platforms";

interface SocialIcon {
  platform: string;
  url: string;
}

interface ManagePlatformsDialogProps {
  open: boolean;
  onClose: () => void;
  socialIcons: SocialIcon[];
  onSaved: (icons: SocialIcon[]) => void;
  pageId?: string;
}

export function ManagePlatformsDialog({
  open,
  onClose,
  socialIcons,
  onSaved,
  pageId,
}: ManagePlatformsDialogProps) {
  const isMobile = useIsMobile();
  const [search, setSearch] = useState("");
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set());
  const [localIcons, setLocalIcons] = useState<SocialIcon[]>(socialIcons);
  const [selectedPlatform, setSelectedPlatform] = useState<Platform | null>(null);
  const [handleInput, setHandleInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  // Sync local state with props when dialog opens
  useEffect(() => {
    if (open) {
      setLocalIcons(socialIcons);
      setSelectedPlatform(null);
      setHandleInput("");
      setSearch("");
      setExpandedCategories(new Set());
      setSaveError(null);
    }
  }, [open, socialIcons]);

  const categories = getAllCategories();

  const filteredPlatforms = useMemo(() => {
    if (!search.trim()) return null;
    const q = search.toLowerCase();
    return PLATFORMS.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q)
    );
  }, [search]);

  const toggleCategory = (cat: string) => {
    setExpandedCategories((prev) => {
      const next = new Set(prev);
      if (next.has(cat)) next.delete(cat);
      else next.add(cat);
      return next;
    });
  };

  const handleSelectPlatform = (platform: Platform) => {
    setSelectedPlatform(platform);
    setHandleInput("");
  };

  const handleAddPlatform = () => {
    if (!selectedPlatform || !handleInput.trim()) return;
    const url = buildPlatformUrl(selectedPlatform, handleInput.trim());
    const newIcons = [...localIcons, { platform: selectedPlatform.id, url }];
    setLocalIcons(newIcons);
    setSelectedPlatform(null);
    setHandleInput("");
  };

  const handleRemovePlatform = (index: number) => {
    setLocalIcons((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSave = async () => {
    setSaving(true);
    setSaveError(null);
    try {
      if (pageId) {
        // Save to the specific page
        const res = await authFetch(`/api/pages/${pageId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ socialIcons: localIcons }),
        });
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          setSaveError(data.error || "Kaydedilemedi. Lütfen tekrar deneyin.");
          return;
        }
      } else {
        // Save to the global profile
        const res = await authFetch("/api/appearance", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ socialIcons: localIcons }),
        });
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          setSaveError(data.error || "Kaydedilemedi. Lütfen tekrar deneyin.");
          return;
        }
      }
      onSaved(localIcons);
      onClose();
    } catch {
      setSaveError("Bağlantı hatası. Lütfen tekrar deneyin.");
    } finally {
      setSaving(false);
    }
  };

  const addedPlatformData = localIcons
    .map((icon, index) => ({ icon, platform: getPlatformById(icon.platform), index }))
    .filter((d) => d.platform);

  return (
    <DialogShell open={open} onClose={onClose}>
      <DialogHeader title="Platform Yönet" subtitle="Stil seç, platform ara ve bağlantılarını ekle." />

            <div className="flex-1 overflow-y-auto">
              {/* Added platforms */}
              {addedPlatformData.length > 0 && (
                <div className="px-5 pt-4 pb-2">
                  <p className="text-xs text-zinc-400 mb-2">Eklenen platformlar</p>
                  <div className="flex flex-wrap gap-2">
                    {addedPlatformData.map(({ icon, platform, index }) => (
                      <div
                        key={`${icon.platform}-${index}`}
                        className="group relative flex items-center gap-2 rounded-full bg-zinc-800 border border-white/10 pl-1 pr-3 py-1"
                      >
                        <div
                          className="flex h-7 w-7 items-center justify-center rounded-full"
                          style={{ backgroundColor: platform!.color + "20" }}
                        >
                          {PLATFORM_TABLER_ICONS[platform!.id] ? (() => {
                            const TIcon = PLATFORM_TABLER_ICONS[platform!.id];
                            return <TIcon size={14} stroke={1.5} color={platform!.color} />;
                          })() : (
                            <img src={platform!.iconUrl} alt={platform!.name} className="h-3.5 w-3.5" />
                          )}
                        </div>
                        <span className="text-xs text-zinc-300">{platform!.name}</span>
                        <button
                          onClick={() => handleRemovePlatform(index)}
                          aria-label={`${platform!.name} kaldır`}
                          className="ml-1 text-zinc-600 hover:text-red-400 transition-colors"
                        >
                          <IconX className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Add platform input (when a platform is selected) */}
              <AnimatePresence>
                {selectedPlatform && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="px-5 py-3 border-b border-white/5 bg-zinc-800/50">
                      <div className="flex items-center gap-3 mb-3">
                        <div
                          className="flex h-9 w-9 items-center justify-center rounded-full"
                          style={{ backgroundColor: selectedPlatform.color + "20" }}
                        >
                          {PLATFORM_TABLER_ICONS[selectedPlatform.id] ? (() => {
                            const TIcon = PLATFORM_TABLER_ICONS[selectedPlatform.id];
                            return <TIcon size={16} stroke={1.5} color={selectedPlatform.color} />;
                          })() : (
                            <img src={selectedPlatform.iconUrl} alt={selectedPlatform.name} className="h-4 w-4" />
                          )}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-white">{selectedPlatform.name}</p>
                          <p className="text-[10px] text-zinc-500">
                            Kullanıcı adını veya linki gir
                          </p>
                        </div>
                        <button
                          onClick={() => setSelectedPlatform(null)}
                          aria-label="İptal"
                          className="ml-auto text-zinc-500 hover:text-white transition-colors"
                        >
                          <IconX className="h-4 w-4" />
                        </button>
                      </div>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          autoCapitalize="off"
                          autoCorrect="off"
                          autoComplete="off"
                          value={handleInput}
                          onChange={(e) => setHandleInput(e.target.value)}
                          onKeyDown={(e) => e.key === "Enter" && handleAddPlatform()}
                          placeholder={selectedPlatform.placeholder || "kullaniciadi"}
                          autoFocus={!isMobile}
                          className="flex-1 rounded-xl border border-white/10 bg-zinc-700/50 px-3 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                        />
                        <button
                          onClick={handleAddPlatform}
                          disabled={!handleInput.trim()}
                          aria-label="Ekle"
                          className="rounded-xl bg-brand-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-600 disabled:opacity-40 transition-colors"
                        >
                          <IconPlus className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* IconSearch */}
              <div className="px-5 pt-4">
                <div className="rounded-xl bg-zinc-800/50 border border-white/10 overflow-hidden">
                  <div className="flex items-center gap-2 px-3 py-1">
                    <p className="text-sm font-semibold text-white">Yeni bağlantı ekle</p>
                    <span className="ml-auto text-xs text-zinc-500">
                      {PLATFORMS.length} platform
                    </span>
                  </div>
                  <div className="border-t border-white/5 px-3 py-2">
                    <p className="text-xs text-zinc-500 mb-2">
                      Platform ara, seç ve kullanıcı adını gir.
                    </p>
                    <div className="relative">
                      <IconSearch className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
                      <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Platform ara..."
                        className="w-full rounded-xl border border-white/10 bg-zinc-700/30 pl-9 pr-3 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* IconSearch results */}
              {filteredPlatforms && (
                <div className="px-5 py-3">
                  <div className="rounded-xl border border-white/10 bg-zinc-800/30 overflow-hidden">
                    {filteredPlatforms.length === 0 ? (
                      <p className="text-xs text-zinc-500 text-center py-4">
                        Sonuç bulunamadı
                      </p>
                    ) : (
                      <div className="divide-y divide-white/5">
                        {filteredPlatforms.map((p) => (
                          <PlatformRow
                            key={p.id}
                            platform={p}
                            added={false}
                            onSelect={() => handleSelectPlatform(p)}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Categories */}
              {!filteredPlatforms && (
                <div className="px-5 py-3 space-y-2">
                  {categories.map((cat) => {
                    const platforms = getPlatformsByCategory(cat);
                    const isExpanded = expandedCategories.has(cat);
                    const visiblePlatforms = isExpanded
                      ? platforms
                      : platforms.slice(0, 4);
                    const remaining = platforms.length - 4;

                    return (
                      <div
                        key={cat}
                        className="rounded-xl border border-white/10 bg-zinc-800/30 overflow-hidden"
                      >
                        {/* Category header */}
                        <button
                          onClick={() => toggleCategory(cat)}
                          className="w-full flex items-center justify-between px-4 py-3 hover:bg-white/5 transition-colors"
                        >
                          <div>
                            <p className="text-[10px] font-semibold tracking-widest text-brand-400">
                              {CATEGORY_LABELS[cat]}
                            </p>
                            <p className="text-xs text-zinc-400">
                              {platforms.length} platform
                            </p>
                          </div>
                          {isExpanded ? (
                            <IconChevronUp className="h-4 w-4 text-zinc-500" />
                          ) : (
                            <IconChevronDown className="h-4 w-4 text-zinc-500" />
                          )}
                        </button>

                        {/* Platform previews */}
                        <div className="px-4 pb-3">
                          {!isExpanded ? (
                            /* Collapsed: icon grid (max 4 + "+N") */
                            <div className="flex items-center gap-2">
                              {visiblePlatforms.map((p) => (
                                <button
                                  key={p.id}
                                  onClick={() => handleSelectPlatform(p)}
                                  className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-zinc-700/50 hover:border-white/30 hover:scale-105 transition-all flex-shrink-0"
                                  aria-label={p.name}
                                >
                                  {PLATFORM_TABLER_ICONS[p.id] ? (() => {
                                    const TIcon = PLATFORM_TABLER_ICONS[p.id];
                                    return <TIcon size={20} stroke={1.5} color={p.color} />;
                                  })() : (
                                    <img src={p.iconUrl} alt={p.name} className="h-5 w-5" />
                                  )}
                                </button>
                              ))}
                              {remaining > 0 && (
                                <button
                                  onClick={() => toggleCategory(cat)}
                                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-zinc-700/50 text-xs text-zinc-400 hover:text-white hover:border-white/30 transition-colors flex-shrink-0"
                                >
                                  +{remaining}
                                </button>
                              )}
                            </div>
                          ) : (
                            /* Expanded: full list with names for ALL platforms */
                            <div className="divide-y divide-white/5">
                              {platforms.map((p) => (
                                <PlatformRow
                                  key={p.id}
                                  platform={p}
                                  added={false}
                                  onSelect={() => handleSelectPlatform(p)}
                                />
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="px-5 py-4 border-t border-white/5">
              {saveError && (
                <p className="text-xs text-red-400 text-center mb-2">{saveError}</p>
              )}
              <button
                onClick={handleSave}
                disabled={saving}
                className="w-full rounded-xl bg-white py-3 text-sm font-semibold text-zinc-900 hover:bg-zinc-100 disabled:opacity-50 transition-colors"
              >
                {saving ? "Kaydediliyor..." : "Kaydet"}
              </button>
            </div>
    </DialogShell>
  );
}

function PlatformRow({
  platform,
  onSelect,
}: {
  platform: Platform;
  added?: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      onClick={onSelect}
      className="w-full flex items-center gap-3 px-3 py-2.5 transition-colors hover:bg-white/5 cursor-pointer"
    >
      <div
        className="flex h-8 w-8 items-center justify-center rounded-lg"
        style={{ backgroundColor: platform.color + "18" }}
      >
        {PLATFORM_TABLER_ICONS[platform.id] ? (() => {
          const TIcon = PLATFORM_TABLER_ICONS[platform.id];
          return <TIcon size={16} stroke={1.5} color={platform.color} />;
        })() : (
          <img src={platform.iconUrl} alt={platform.name} className="h-4 w-4" />
        )}
      </div>
      <span className="flex-1 text-sm text-zinc-300 text-left">{platform.name}</span>
      <IconPlus className="h-3.5 w-3.5 text-zinc-600" />
    </button>
  );
}
