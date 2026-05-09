"use client";

import { useState, useRef, useEffect } from "react";
import {
  IconSparkles,
  IconLoader2,
  IconCheck,
  IconPlus,
  IconX,
  IconRotate,
  IconAlertTriangle,
  IconCrown,
} from "@tabler/icons-react";
import Link from "next/link";
import { DialogShell, DialogHeader } from "@/components/dashboard/dialog-shell";
import { cn } from "@/lib/utils";
import { useToast } from "@/components/ui/toast";
import { authFetch } from "@/lib/utils/auth-fetch";
import { THEME_PRESETS } from "@/lib/theme-presets";
import { PLATFORMS } from "@/lib/platforms";
import type { PlanType } from "@/lib/plan-limits";

interface GeneratedProfile {
  bio: string;
  displayName: string;
  socialIcons: { platform: string; url: string }[];
  links: { title: string; url: string; size?: string }[];
  theme: { themeId: string; fontFamily?: string };
  suggestions?: string[];
}

interface AIProfileDialogProps {
  open: boolean;
  onClose: () => void;
  onApplied: () => void;
  plan?: PlanType;
  currentBio?: string | null;
  currentDisplayName?: string | null;
  pageId?: string;
}

export function AIProfileDialog({
  open,
  onClose,
  onApplied,
  plan = "free",
  currentBio,
  currentDisplayName,
  pageId,
}: AIProfileDialogProps) {
  const { toast } = useToast();

  // Step state: "input" | "confirm" | "preview"
  const [step, setStep] = useState<"input" | "confirm" | "preview">("input");
  const [prompt, setPrompt] = useState("");
  const [socialLinks, setSocialLinks] = useState("");
  const [generating, setGenerating] = useState(false);
  const [applying, setApplying] = useState(false);
  const [result, setResult] = useState<GeneratedProfile | null>(null);
  const [error, setError] = useState("");

  // Track selected items for apply
  const [selectedLinks, setSelectedLinks] = useState<Set<number>>(new Set());
  const [selectedSocials, setSelectedSocials] = useState<Set<number>>(new Set());
  const [applyBio, setApplyBio] = useState(true);
  const [applyTheme, setApplyTheme] = useState(true);
  const [applyDisplayName, setApplyDisplayName] = useState(true);
  const [pageLinkCount, setPageLinkCount] = useState(0);
  const [existingLinkIds, setExistingLinkIds] = useState<string[]>([]);
  const [limitReached, setLimitReached] = useState(false);

  const wasOpen = useRef(false);
  if (open && !wasOpen.current) {
    setStep("input");
    setPrompt("");
    setSocialLinks("");
    setGenerating(false);
    setApplying(false);
    setResult(null);
    setError("");
    setPageLinkCount(0);
    setExistingLinkIds([]);
    setLimitReached(false);
  }
  wasOpen.current = open;

  // Fetch actual page link count when dialog opens with a pageId
  useEffect(() => {
    if (!open || !pageId) return;
    authFetch(`/api/links?pageId=${pageId}`)
      .then((res) => (res.ok ? res.json() : []))
      .then((links: { id: string }[]) => {
        setPageLinkCount(links.length);
        setExistingLinkIds(links.map((l) => l.id));
      })
      .catch(() => {});
  }, [open, pageId]);

  const handleStartGenerate = () => {
    if (!prompt.trim() || prompt.trim().length < 10) {
      setError("Kendinizi en az birkaç kelimeyle tanımlayın.");
      return;
    }
    // If existing content, show confirmation first
    if (pageLinkCount > 0) {
      setStep("confirm");
      return;
    }
    handleGenerate();
  };

  const handleGenerate = async () => {
    setStep("input");
    setGenerating(true);
    setError("");

    try {
      const links = socialLinks
        .split("\n")
        .map((l) => l.trim())
        .filter((l) => l.length > 0)
        .map((l) => (l.startsWith("http://") || l.startsWith("https://") ? l : `https://${l}`));

      const res = await authFetch("/api/ai/generate-profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: prompt.trim(),
          socialLinks: links.length > 0 ? links : undefined,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        if (data.limitReached) {
          setLimitReached(true);
          return;
        }
        setError(data.error || "Profil oluşturulamadı. Tekrar deneyin.");
        return;
      }

      const data = await res.json();
      setResult(data.profile);

      // Select all items by default
      setSelectedLinks(
        new Set(data.profile.links.map((_: unknown, i: number) => i))
      );
      setSelectedSocials(
        new Set(data.profile.socialIcons.map((_: unknown, i: number) => i))
      );
      setApplyBio(true);
      setApplyTheme(true);
      setApplyDisplayName(true);
      setStep("preview");
    } catch {
      setError("Bağlantı hatası. Lütfen tekrar deneyin.");
    } finally {
      setGenerating(false);
    }
  };

  const handleApply = async () => {
    if (!result) return;
    setApplying(true);

    try {
      const promises: Promise<Response>[] = [];

      if (pageId) {
        // ── Page-specific: everything goes to /api/pages/[id] ──
        const pageBody: Record<string, unknown> = {};
        if (applyBio) pageBody.bio = result.bio;
        if (applyDisplayName) pageBody.displayName = result.displayName;
        if (applyTheme) {
          const theme = THEME_PRESETS.find(
            (t) => t.id === result.theme.themeId
          );
          if (theme) {
            pageBody.themeId = theme.id;
            pageBody.backgroundColor = theme.bg;
            pageBody.buttonColor = theme.buttonColor;
            pageBody.buttonTextColor = theme.buttonTextColor;
            pageBody.textColor = theme.textColor;
            pageBody.titleColor = theme.titleColor;
            pageBody.fontFamily =
              result.theme.fontFamily || theme.fontFamily;
            pageBody.wallpaperStyle = theme.wallpaperStyle;
            pageBody.buttonStyle = theme.buttonStyle;
            pageBody.buttonShape = theme.buttonShape;
            if (theme.gradientStart)
              pageBody.gradientStartColor = theme.gradientStart;
            if (theme.gradientEnd)
              pageBody.gradientEndColor = theme.gradientEnd;
          }
        }
        if (selectedSocials.size > 0) {
          pageBody.socialIcons = result.socialIcons
            .filter((_, i) => selectedSocials.has(i))
            .map((icon) => ({ platform: icon.platform, url: icon.url }));
        }
        if (Object.keys(pageBody).length > 0) {
          promises.push(
            authFetch(`/api/pages/${pageId}`, {
              method: "PATCH",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(pageBody),
            })
          );
        }
      } else {
        // ── Main profile: bio/displayName → settings, theme/socials → appearance ──
        if (applyBio || applyDisplayName) {
          const settingsBody: Record<string, string> = {};
          if (applyBio) settingsBody.bio = result.bio;
          if (applyDisplayName) settingsBody.displayName = result.displayName;
          promises.push(
            authFetch("/api/settings", {
              method: "PATCH",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(settingsBody),
            })
          );
        }

        if (applyTheme || selectedSocials.size > 0) {
          const appearanceBody: Record<string, unknown> = {};
          if (applyTheme) {
            const theme = THEME_PRESETS.find(
              (t) => t.id === result.theme.themeId
            );
            if (theme) {
              appearanceBody.themeId = theme.id;
              appearanceBody.backgroundColor = theme.bg;
              appearanceBody.buttonColor = theme.buttonColor;
              appearanceBody.buttonTextColor = theme.buttonTextColor;
              appearanceBody.textColor = theme.textColor;
              appearanceBody.titleColor = theme.titleColor;
              appearanceBody.fontFamily =
                result.theme.fontFamily || theme.fontFamily;
              appearanceBody.wallpaperStyle = theme.wallpaperStyle;
              appearanceBody.buttonStyle = theme.buttonStyle;
              appearanceBody.buttonShape = theme.buttonShape;
              if (theme.gradientStart)
                appearanceBody.gradientStartColor = theme.gradientStart;
              if (theme.gradientEnd)
                appearanceBody.gradientEndColor = theme.gradientEnd;
            }
          }
          if (selectedSocials.size > 0) {
            appearanceBody.socialIcons = result.socialIcons
              .filter((_, i) => selectedSocials.has(i))
              .map((icon) => ({
                platform: icon.platform,
                url: icon.url,
              }));
          }
          promises.push(
            authFetch("/api/appearance", {
              method: "PATCH",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(appearanceBody),
            })
          );
        }
      }

      // Run profile/appearance updates first
      const profileResults = await Promise.all(promises);

      // Delete existing page links before adding new ones
      if (pageId && existingLinkIds.length > 0) {
        try {
          await Promise.all(
            existingLinkIds.map((id) =>
              authFetch(`/api/links/${id}`, { method: "DELETE" })
            )
          );
        } catch {
          // Continue even if delete fails
        }
      }

      // Create new links
      const linkPromises: Promise<Response>[] = [];
      const linksToAdd = result.links.filter((_, i) => selectedLinks.has(i));
      for (const link of linksToAdd) {
        linkPromises.push(
          authFetch("/api/links", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              title: link.title,
              url: link.url,
              type: "link",
              metadata: link.size ? { size: link.size } : undefined,
              ...(pageId ? { pageId } : {}),
            }),
          })
        );
      }

      const linkResults = await Promise.all(linkPromises);
      const allResults = [...profileResults, ...linkResults];
      const failed = allResults.filter((r) => !r.ok);

      if (failed.length > 0) {
        toast(
          `${allResults.length - failed.length}/${allResults.length} işlem başarılı`,
          "info"
        );
      } else {
        toast("Profilin AI ile oluşturuldu!", "success");
      }

      onApplied();
      onClose();
    } catch {
      toast("Profil uygulanırken hata oluştu.", "error");
    } finally {
      setApplying(false);
    }
  };

  const toggleLink = (i: number) => {
    setSelectedLinks((prev) => {
      const next = new Set(prev);
      next.has(i) ? next.delete(i) : next.add(i);
      return next;
    });
  };

  const toggleSocial = (i: number) => {
    setSelectedSocials((prev) => {
      const next = new Set(prev);
      next.has(i) ? next.delete(i) : next.add(i);
      return next;
    });
  };

  const getPlatformName = (id: string) =>
    PLATFORMS.find((p) => p.id === id)?.name || id;

  const getThemeName = (id: string) =>
    THEME_PRESETS.find((t) => t.id === id)?.name || id;

  return (
    <DialogShell open={open} onClose={onClose} size="lg">
      <DialogHeader
        title="AI ile Profil Oluştur"
        subtitle="Kendini anlat, gerisini bize bırak"
        icon={<IconSparkles className="h-4 w-4 text-brand-400" />}
      />

      <div className="overflow-y-auto px-5 pb-5 max-h-[70vh]">
        {limitReached && (
          <div className="space-y-5">
            <div className="flex items-start gap-3 py-2">
              <IconSparkles className="h-5 w-5 text-brand-400 mt-0.5 shrink-0" />
              <div>
                <h3 className="text-base font-semibold text-white">
                  AI kullanım hakkın doldu
                </h3>
                <p className="text-sm text-zinc-400 mt-1 leading-relaxed">
                  Ücretsiz planda 1 kez AI profil oluşturma hakkın var. Sınırsız kullanmak için planını yükselt.
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={onClose}
                className="flex-1 rounded-xl border border-zinc-700 bg-zinc-800 px-4 py-3 text-sm font-medium text-zinc-300 hover:text-white hover:bg-zinc-700 transition-colors"
              >
                Kapat
              </button>
              <Link
                href="/dashboard/billing"
                onClick={onClose}
                className="flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-brand-600 px-4 py-3 text-sm font-semibold text-white hover:bg-brand-700 transition-colors"
              >
                Planı Yükselt
              </Link>
            </div>
          </div>
        )}

        {step === "input" && !limitReached && (
          <div className="space-y-4">
            {/* Prompt input */}
            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-1.5">
                Kendini anlat
              </label>
              <textarea
                value={prompt}
                onChange={(e) => {
                  setPrompt(e.target.value);
                  setError("");
                }}
                placeholder="Moda içerik üreticisiyim, Instagram ve TikTok'ta paylaşım yapıyorum, e-ticaret affiliate linkleri paylaşıyorum..."
                className="w-full rounded-xl border border-zinc-700 bg-zinc-800 px-4 py-3 text-sm text-white placeholder:text-zinc-500 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500 resize-none"
                rows={4}
                maxLength={500}
              />
              <p className="mt-1 text-xs text-zinc-500">
                {prompt.length}/500 karakter
              </p>
            </div>

            {/* Social links input */}
            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-1.5">
                Sosyal medya linklerin{" "}
                <span className="text-zinc-500 font-normal">(opsiyonel)</span>
              </label>
              <textarea
                value={socialLinks}
                onChange={(e) => setSocialLinks(e.target.value)}
                placeholder={"https://instagram.com/kullaniciadi\nhttps://tiktok.com/@kullaniciadi\nhttps://youtube.com/@kullaniciadi"}
                className="w-full rounded-xl border border-zinc-700 bg-zinc-800 px-4 py-3 text-sm text-white placeholder:text-zinc-500 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500 resize-none font-mono"
                rows={3}
              />
              <p className="mt-1 text-xs text-zinc-500">
                Her satıra bir link yapıştır
              </p>
            </div>

            {error && (
              <p className="text-sm text-red-400 bg-red-500/10 rounded-lg px-3 py-2">
                {error}
              </p>
            )}

            {/* Generate button */}
            <button
              onClick={handleStartGenerate}
              disabled={generating || prompt.trim().length < 10}
              className={cn(
                "w-full flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition-colors",
                generating || prompt.trim().length < 10
                  ? "bg-zinc-700 text-zinc-400 cursor-not-allowed"
                  : "bg-brand-600 text-white hover:bg-brand-700"
              )}
            >
              {generating ? (
                <>
                  <IconLoader2 className="h-4 w-4 animate-spin" />
                  Profil oluşturuluyor...
                </>
              ) : (
                <>
                  <IconSparkles className="h-4 w-4" />
                  Oluştur
                </>
              )}
            </button>
            <p className="text-center text-xs text-zinc-500">
              {plan === "free"
                ? "Ücretsiz planda 1 kullanım hakkı"
                : "Sınırsız kullanım"}
            </p>
          </div>
        )}

        {step === "confirm" && (
          <div className="space-y-5">
            <div className="flex items-start gap-3 py-2">
              <IconAlertTriangle className="h-5 w-5 text-amber-400 mt-0.5 shrink-0" />
              <div>
                <h3 className="text-base font-semibold text-white">
                  Mevcut sayfa sıfırlanacak
                </h3>
                <p className="text-sm text-zinc-400 mt-1 leading-relaxed">
                  Bu sayfada <span className="text-white font-medium">{pageLinkCount} link</span> ve mevcut profil bilgileri var.
                  AI ile yeniden oluşturulduğunda tüm mevcut içerik silinip yerine yenisi konulacak.
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setStep("input")}
                className="flex-1 rounded-xl border border-zinc-700 bg-zinc-800 px-4 py-3 text-sm font-medium text-zinc-300 hover:text-white hover:bg-zinc-700 transition-colors"
              >
                Vazgeç
              </button>
              <button
                onClick={handleGenerate}
                className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-3 text-sm font-semibold text-white hover:bg-brand-700 transition-colors"
              >
                Devam Et
              </button>
            </div>
          </div>
        )}

        {step === "preview" && result && (
          <div className="space-y-5">
            {/* Bio */}
            <PreviewSection
              title="Bio"
              checked={applyBio}
              onToggle={() => setApplyBio(!applyBio)}
            >
              <p className="text-sm text-zinc-300 leading-relaxed">
                {result.bio}
              </p>
            </PreviewSection>

            {/* Display Name */}
            <PreviewSection
              title="Görünen Ad"
              checked={applyDisplayName}
              onToggle={() => setApplyDisplayName(!applyDisplayName)}
            >
              <p className="text-sm text-zinc-300">{result.displayName}</p>
            </PreviewSection>

            {/* Social Icons */}
            {result.socialIcons.length > 0 && (
              <PreviewSection title="Sosyal Medya" noToggle>
                <div className="space-y-1.5">
                  {result.socialIcons.map((icon, i) => (
                    <label
                      key={i}
                      className="flex items-center gap-3 rounded-lg px-3 py-2 hover:bg-zinc-800/50 cursor-pointer transition-colors"
                    >
                      <input
                        type="checkbox"
                        checked={selectedSocials.has(i)}
                        onChange={() => toggleSocial(i)}
                        className="rounded border-zinc-600 bg-zinc-800 text-brand-500 focus:ring-brand-500 focus:ring-offset-0"
                      />
                      <span className="text-sm text-zinc-300 font-medium">
                        {getPlatformName(icon.platform)}
                      </span>
                      <span className="text-xs text-zinc-500 truncate flex-1 text-right">
                        {icon.url}
                      </span>
                    </label>
                  ))}
                </div>
              </PreviewSection>
            )}

            {/* Links */}
            {result.links.length > 0 && (
              <PreviewSection title="Linkler" noToggle>
                <div className="space-y-1.5">
                  {result.links.map((link, i) => (
                    <label
                      key={i}
                      className="flex items-center gap-3 rounded-lg px-3 py-2 hover:bg-zinc-800/50 cursor-pointer transition-colors"
                    >
                      <input
                        type="checkbox"
                        checked={selectedLinks.has(i)}
                        onChange={() => toggleLink(i)}
                        className="rounded border-zinc-600 bg-zinc-800 text-brand-500 focus:ring-brand-500 focus:ring-offset-0"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-zinc-300 font-medium">
                          {link.title}
                        </p>
                        <p className="text-xs text-zinc-500 truncate">
                          {link.url}
                        </p>
                      </div>
                      {link.size && (
                        <span className="text-[10px] uppercase tracking-wider text-zinc-500 bg-zinc-800 px-2 py-0.5 rounded">
                          {link.size}
                        </span>
                      )}
                    </label>
                  ))}
                </div>
              </PreviewSection>
            )}

            {/* Theme */}
            <PreviewSection
              title="Tema"
              checked={applyTheme}
              onToggle={() => setApplyTheme(!applyTheme)}
            >
              <div className="flex items-center gap-3">
                <ThemePreview themeId={result.theme.themeId} />
                <div>
                  <p className="text-sm text-zinc-300 font-medium">
                    {getThemeName(result.theme.themeId)}
                  </p>
                  {result.theme.fontFamily && (
                    <p className="text-xs text-zinc-500">
                      Font: {result.theme.fontFamily}
                    </p>
                  )}
                </div>
              </div>
            </PreviewSection>

            {/* Suggestions */}
            {result.suggestions && result.suggestions.length > 0 && (
              <div className="rounded-xl border border-yellow-500/20 bg-yellow-500/5 p-4">
                <h4 className="text-xs font-semibold text-yellow-400 uppercase tracking-wider mb-2">
                  Öneriler
                </h4>
                <ul className="space-y-1">
                  {result.suggestions.map((s, i) => (
                    <li key={i} className="text-xs text-yellow-300/80">
                      {s}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Action buttons */}
            <div className="flex gap-3 pt-2">
              <button
                onClick={() => setStep("input")}
                className="flex-1 flex items-center justify-center gap-2 rounded-xl border border-zinc-700 px-4 py-3 text-sm font-medium text-zinc-300 hover:bg-zinc-800 transition-colors"
              >
                <IconRotate className="h-3.5 w-3.5" />
                Yeniden Oluştur
              </button>
              <button
                onClick={handleApply}
                disabled={applying}
                className={cn(
                  "flex-1 flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition-colors",
                  applying
                    ? "bg-zinc-700 text-zinc-400 cursor-not-allowed"
                    : "bg-brand-600 text-white hover:bg-brand-700"
                )}
              >
                {applying ? (
                  <>
                    <IconLoader2 className="h-4 w-4 animate-spin" />
                    Uygulanıyor...
                  </>
                ) : (
                  <>
                    <IconCheck className="h-4 w-4" />
                    Uygula
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </DialogShell>
  );
}

/* ─── Preview Section ─── */
function PreviewSection({
  title,
  children,
  checked,
  onToggle,
  noToggle,
}: {
  title: string;
  children: React.ReactNode;
  checked?: boolean;
  onToggle?: () => void;
  noToggle?: boolean;
}) {
  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-800/30 p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
          {title}
        </h3>
        {!noToggle && onToggle && (
          <button
            onClick={onToggle}
            className={cn(
              "relative h-5 w-9 rounded-full transition-colors",
              checked ? "bg-brand-500" : "bg-zinc-700"
            )}
          >
            <span
              className={cn(
                "absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-white transition-transform",
                checked && "translate-x-4"
              )}
            />
          </button>
        )}
      </div>
      {children}
    </div>
  );
}

/* ─── Theme Preview ─── */
function ThemePreview({ themeId }: { themeId: string }) {
  const theme = THEME_PRESETS.find((t) => t.id === themeId);
  if (!theme) return null;

  return (
    <div
      className="h-12 w-12 rounded-lg border border-zinc-700 overflow-hidden flex items-center justify-center"
      style={{
        background:
          theme.wallpaperStyle === "gradient" && theme.gradientStart
            ? `linear-gradient(to bottom, ${theme.gradientStart}, ${theme.gradientEnd || theme.bg})`
            : theme.bg,
      }}
    >
      <div
        className="h-2 w-6 rounded-full"
        style={{ backgroundColor: theme.buttonColor }}
      />
    </div>
  );
}
