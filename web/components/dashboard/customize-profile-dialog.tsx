"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import {
  IconX,
  IconChevronLeft,
  IconChevronRight,
  IconArrowsShuffle,
  IconUser,
  IconSquare,
  IconTypography,
  IconPalette,
  IconBrush,
  IconCode,
  IconPhoto as ImageIcon,
} from "@tabler/icons-react";
import { cn } from "@/lib/utils";
import { getImageUrl } from "@/lib/image-url";
import { DialogShell } from "@/components/dashboard/dialog-shell";
import { useToast } from "@/components/ui/toast";
import { ProUpgradeDialog } from "@/components/dashboard/pro-upgrade-dialog";
import { authFetch } from "@/lib/utils/auth-fetch";
import type { Profile } from "@/lib/db/schema";
import { getAllGoogleFontsUrl } from "@/lib/fonts";

/* ═══════════════════════════════════════════════════════════════════════════
   Types & constants
   ═══════════════════════════════════════════════════════════════════════════ */

interface CustomizeProfileDialogProps {
  open: boolean;
  onClose: () => void;
  profile: Profile | null;
  avatarUrl?: string | null;
  onSaved?: (updated: Partial<Profile>) => void;
  userPlan?: string;
  pageId?: string;
}


import {
  FREE_THEME_IDS,
  FREE_FONT_VALUES,
  THEME_PRESETS,
  FONT_OPTIONS,
  BUTTON_SHAPES,
  BUTTON_STYLES,
  WALLPAPER_STYLES,
  HEADER_LAYOUTS,
  TITLE_SIZES,
  type ThemePreset,
} from "@/lib/theme-presets";

type Panel =
  | "main"
  | "themes"
  | "header"
  | "wallpaper"
  | "buttons"
  | "text"
  | "colors"
  | "css";

/* ═══════════════════════════════════════════════════════════════════════════
   Color helpers
   ═══════════════════════════════════════════════════════════════════════════ */

function hexToHsv(hex: string): [number, number, number] {
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;
  const max = Math.max(r, g, b),
    min = Math.min(r, g, b);
  const d = max - min;
  let h = 0;
  if (d !== 0) {
    switch (max) {
      case r:
        h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
        break;
      case g:
        h = ((b - r) / d + 2) / 6;
        break;
      case b:
        h = ((r - g) / d + 4) / 6;
        break;
    }
  }
  const s = max === 0 ? 0 : d / max;
  return [Math.round(h * 360), Math.round(s * 100), Math.round(max * 100)];
}

function hsvToHex(h: number, s: number, v: number): string {
  s /= 100;
  v /= 100;
  const c = v * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = v - c;
  let r = 0, g = 0, b = 0;
  if (h < 60) { r = c; g = x; }
  else if (h < 120) { r = x; g = c; }
  else if (h < 180) { g = c; b = x; }
  else if (h < 240) { g = x; b = c; }
  else if (h < 300) { r = x; b = c; }
  else { r = c; b = x; }
  return (
    "#" +
    [r + m, g + m, b + m]
      .map((ch) =>
        Math.round(ch * 255)
          .toString(16)
          .padStart(2, "0")
      )
      .join("")
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   Mini Color Picker (inline with hex input + swatch)
   ═══════════════════════════════════════════════════════════════════════════ */

function InlineColorPicker({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (hex: string) => void;
}) {
  return (
    <div className="space-y-1.5">
      <label className="text-sm font-medium text-zinc-300">{label}</label>
      <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-zinc-800/60 px-3 py-2.5">
        <input
          type="text"
          value={value.toUpperCase()}
          onChange={(e) => {
            const v = e.target.value;
            if (/^#[0-9a-fA-F]{0,6}$/.test(v)) onChange(v);
          }}
          className="flex-1 bg-transparent text-sm text-white font-mono focus:outline-none"
        />
        <label className="relative">
          <div
            className="h-7 w-7 rounded-full border border-white/20 cursor-pointer"
            style={{ backgroundColor: value }}
          />
          <input
            type="color"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
          />
        </label>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   Full Color Picker (with square + hue bar)
   ═══════════════════════════════════════════════════════════════════════════ */

function FullColorPicker({
  value,
  onChange,
}: {
  value: string;
  onChange: (hex: string) => void;
}) {
  const [hsv, setHsv] = useState<[number, number, number]>(() => {
    try {
      return hexToHsv(value || "#6c47ff");
    } catch {
      return [270, 70, 55];
    }
  });
  const [hexInput, setHexInput] = useState(value || "#6c47ff");
  const squareRef = useRef<HTMLDivElement>(null);
  const hueRef = useRef<HTMLDivElement>(null);
  const draggingSquare = useRef(false);
  const draggingHue = useRef(false);

  useEffect(() => {
    setHexInput(value || "#000000");
    try {
      setHsv(hexToHsv(value || "#000000"));
    } catch {
      /* noop */
    }
  }, [value]);

  const updateFromSquare = useCallback(
    (clientX: number, clientY: number) => {
      const rect = squareRef.current?.getBoundingClientRect();
      if (!rect) return;
      const s = Math.max(
        0,
        Math.min(100, ((clientX - rect.left) / rect.width) * 100)
      );
      const v = Math.max(
        0,
        Math.min(100, 100 - ((clientY - rect.top) / rect.height) * 100)
      );
      const newHsv: [number, number, number] = [hsv[0], s, v];
      setHsv(newHsv);
      const hex = hsvToHex(...newHsv);
      setHexInput(hex);
      onChange(hex);
    },
    [hsv, onChange]
  );

  const updateFromHue = useCallback(
    (clientX: number) => {
      const rect = hueRef.current?.getBoundingClientRect();
      if (!rect) return;
      const h = Math.max(
        0,
        Math.min(360, ((clientX - rect.left) / rect.width) * 360)
      );
      const newHsv: [number, number, number] = [h, hsv[1], hsv[2]];
      setHsv(newHsv);
      const hex = hsvToHex(...newHsv);
      setHexInput(hex);
      onChange(hex);
    },
    [hsv, onChange]
  );

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      if (draggingSquare.current) updateFromSquare(e.clientX, e.clientY);
      if (draggingHue.current) updateFromHue(e.clientX);
    };
    const onTouchMove = (e: TouchEvent) => {
      if (!draggingSquare.current && !draggingHue.current) return;
      e.preventDefault();
      const touch = e.touches[0];
      if (draggingSquare.current) updateFromSquare(touch.clientX, touch.clientY);
      if (draggingHue.current) updateFromHue(touch.clientX);
    };
    const onUp = () => {
      draggingSquare.current = false;
      draggingHue.current = false;
    };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("touchend", onUp);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onUp);
    };
  }, [updateFromSquare, updateFromHue]);

  const pureHue = hsvToHex(hsv[0], 100, 100);
  const thumbL = hsv[1];
  const thumbT = 100 - hsv[2];
  const huePercent = (hsv[0] / 360) * 100;

  return (
    <div className="space-y-3">
      <div
        ref={squareRef}
        className="relative h-44 w-full rounded-xl cursor-crosshair select-none"
        style={{
          background: `linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, ${pureHue})`,
        }}
        onMouseDown={(e) => {
          draggingSquare.current = true;
          updateFromSquare(e.clientX, e.clientY);
        }}
        onTouchStart={(e) => {
          draggingSquare.current = true;
          const touch = e.touches[0];
          updateFromSquare(touch.clientX, touch.clientY);
        }}
      >
        <div
          className="absolute h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-md pointer-events-none"
          style={{
            left: `${thumbL}%`,
            top: `${thumbT}%`,
            background: hexInput,
          }}
        />
      </div>
      <div
        ref={hueRef}
        className="relative h-3.5 w-full rounded-full cursor-pointer select-none"
        style={{
          background:
            "linear-gradient(to right, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00)",
        }}
        onMouseDown={(e) => {
          draggingHue.current = true;
          updateFromHue(e.clientX);
        }}
        onTouchStart={(e) => {
          draggingHue.current = true;
          const touch = e.touches[0];
          updateFromHue(touch.clientX);
        }}
      >
        <div
          className="absolute top-1/2 h-4.5 w-4.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-md pointer-events-none"
          style={{ left: `${huePercent}%`, background: pureHue }}
        />
      </div>
      <div className="flex items-center gap-3">
        <div
          className="h-8 w-8 rounded-lg border border-white/10 flex-shrink-0"
          style={{ background: hexInput }}
        />
        <input
          type="text"
          value={hexInput.toUpperCase()}
          onChange={(e) => {
            const v = e.target.value;
            setHexInput(v);
            if (/^#[0-9a-fA-F]{6}$/.test(v)) {
              try {
                const parsed = hexToHsv(v);
                setHsv(parsed);
                onChange(v);
              } catch {
                /* noop */
              }
            }
          }}
          className="flex-1 rounded-xl border border-white/10 bg-zinc-800 px-3 py-2 text-sm text-white font-mono focus:outline-none focus:border-brand-500"
        />
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   Main Dialog Component
   ═══════════════════════════════════════════════════════════════════════════ */

export function CustomizeProfileDialog({
  open,
  onClose,
  profile,
  avatarUrl,
  onSaved,
  userPlan = "free",
  pageId,
}: CustomizeProfileDialogProps) {
  const { toast } = useToast();
  const [panel, setPanel] = useState<Panel>("main");
  const [saving, setSaving] = useState(false);
  const [showUpgradeDialog, setShowUpgradeDialog] = useState(false);
  const isFree = userPlan === "free";

  // ── All appearance state ──────────────────────────────────────────────
  const [bgColor, setBgColor] = useState(
    profile?.backgroundColor ?? "#000000"
  );
  const [titleColor, setTitleColor] = useState(
    profile?.titleColor ?? "#ffffff"
  );
  const [textColor, setTextColor] = useState(
    profile?.textColor ?? "#e4e4e7"
  );
  const [buttonColor, setButtonColor] = useState(
    profile?.buttonColor ?? "#6c47ff"
  );
  const [buttonTextColor, setButtonTextColor] = useState(
    profile?.buttonTextColor ?? "#ffffff"
  );
  const [fontFamily, setFontFamily] = useState(
    profile?.fontFamily ?? "Sora"
  );
  const [wallpaperStyle, setWallpaperStyle] = useState(
    (profile?.wallpaperStyle as string) ?? "fill"
  );
  const [gradientStart, setGradientStart] = useState(
    (profile?.gradientStartColor as string) ?? "#6c47ff"
  );
  const [gradientEnd, setGradientEnd] = useState(
    (profile?.gradientEndColor as string) ?? "#ec4899"
  );
  const [gradientDir, setGradientDir] = useState(
    (profile?.gradientDirection as string) ?? "to bottom"
  );
  const [headerLayout, setHeaderLayout] = useState(
    (profile?.headerLayout as string) ?? "classic"
  );
  const [titleSize, setTitleSize] = useState(
    (profile?.titleSize as string) ?? "small"
  );
  const [buttonStyle, setButtonStyle] = useState(
    profile?.buttonStyle ?? "fill"
  );
  const [buttonShape, setButtonShape] = useState(
    (profile?.buttonShape as string) ?? "rounded"
  );
  const [themeId, setThemeId] = useState(profile?.themeId ?? "custom");
  const [backgroundImage, setBackgroundImage] = useState(
    (profile?.backgroundImage as string) ?? ""
  );
  const [bgImageUploading, setBgImageUploading] = useState(false);
  const bgImageInputRef = useRef<HTMLInputElement>(null);
  const [customCss, setCustomCss] = useState(
    (profile?.customCss as string) ?? ""
  );
  const isBusinessPlan = userPlan === "business";

  // Sync when profile prop changes
  useEffect(() => {
    if (profile) {
      setBgColor(profile.backgroundColor ?? "#000000");
      setTitleColor(profile.titleColor ?? "#ffffff");
      setTextColor(profile.textColor ?? "#e4e4e7");
      setButtonColor(profile.buttonColor ?? "#6c47ff");
      setButtonTextColor(profile.buttonTextColor ?? "#ffffff");
      setFontFamily(profile.fontFamily ?? "Sora");
      setWallpaperStyle((profile.wallpaperStyle as string) ?? "fill");
      setGradientStart((profile.gradientStartColor as string) ?? "#6c47ff");
      setGradientEnd((profile.gradientEndColor as string) ?? "#ec4899");
      setGradientDir((profile.gradientDirection as string) ?? "to bottom");
      setHeaderLayout((profile.headerLayout as string) ?? "classic");
      setTitleSize((profile.titleSize as string) ?? "small");
      setButtonStyle(profile.buttonStyle ?? "fill");
      setButtonShape((profile.buttonShape as string) ?? "rounded");
      setThemeId(profile.themeId ?? "custom");
      setBackgroundImage((profile.backgroundImage as string) ?? "");
      setCustomCss((profile.customCss as string) ?? "");
    }
  }, [profile]);

  // Reset panel when dialog opens
  useEffect(() => {
    if (open) setPanel("main");
  }, [open]);

  // ── Apply theme preset ────────────────────────────────────────────────
  const applyTheme = (preset: ThemePreset) => {
    setThemeId(preset.id);
    setBgColor(preset.bg);
    setButtonColor(preset.buttonColor);
    setButtonTextColor(preset.buttonTextColor);
    setTextColor(preset.textColor);
    setTitleColor(preset.titleColor);
    setFontFamily(preset.fontFamily);
    setButtonStyle(preset.buttonStyle);
    setButtonShape(preset.buttonShape);
    setWallpaperStyle(preset.wallpaperStyle);
    if (preset.gradientStart) setGradientStart(preset.gradientStart);
    if (preset.gradientEnd) setGradientEnd(preset.gradientEnd);
  };

  // ── IconArrowsShuffle random preset ─────────────────────────────────────────────
  const shuffleTheme = () => {
    const random =
      THEME_PRESETS[Math.floor(Math.random() * THEME_PRESETS.length)];
    applyTheme(random);
  };

  // ── Save ──────────────────────────────────────────────────────────────
  const handleSave = async () => {
    setSaving(true);
    try {
      // Build gradient string
      let backgroundGradient: string | null = null;
      if (wallpaperStyle === "gradient") {
        backgroundGradient = `linear-gradient(${gradientDir}, ${gradientStart}, ${gradientEnd})`;
      }

      const payload = {
        themeId,
        backgroundColor: bgColor,
        titleColor,
        textColor,
        buttonColor,
        buttonTextColor,
        fontFamily,
        wallpaperStyle,
        gradientStartColor: gradientStart,
        gradientEndColor: gradientEnd,
        gradientDirection: gradientDir,
        backgroundGradient,
        headerLayout,
        titleSize,
        buttonStyle,
        buttonShape,
        backgroundImage: backgroundImage || null,
        ...(isBusinessPlan ? { customCss: customCss || null } : {}),
      };

      if (pageId) {
        // Save to the specific page
        const res = await authFetch(`/api/pages/${pageId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (res.ok) {
          onSaved?.({ ...payload } as Partial<Profile>);
          onClose();
        } else {
          const err = await res.json().catch(() => ({}));
          // Page appearance save failed
          if (res.status === 401) {
            toast("Oturumunuz sona erdi. Lütfen sayfayı yenileyip tekrar deneyin.", "error");
          } else {
            toast(`Görünüm kaydedilemedi: ${err.error || res.statusText}`, "error");
          }
        }
      } else {
        // Save to the global profile
        const res = await authFetch("/api/appearance", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (res.ok) {
          const data = await res.json();
          onSaved?.({ ...payload, ...data.profile });
          onClose();
        } else {
          const err = await res.json().catch(() => ({}));
          // Appearance save failed
          if (res.status === 401) {
            toast("Oturumunuz sona erdi. Lütfen sayfayı yenileyip tekrar deneyin.", "error");
          } else {
            toast(`Görünüm kaydedilemedi: ${err.error || res.statusText}`, "error");
          }
        }
      }
    } catch {
      toast("Bağlantı hatası. Lütfen tekrar deneyin.", "error");
    } finally {
      setSaving(false);
    }
  };

  // ── Background style for preview ──────────────────────────────────────
  const getBackgroundStyle = (): React.CSSProperties => {
    if (wallpaperStyle === "gradient") {
      return { background: `linear-gradient(${gradientDir}, ${gradientStart}, ${gradientEnd})` };
    }
    return { backgroundColor: bgColor };
  };

  // ── Sub-panel header ──────────────────────────────────────────────────
  const SubPanelHeader = ({ title }: { title: string }) => (
    <div className="flex items-center gap-3 px-5 pt-5 pb-4">
      <button
        onClick={() => setPanel("main")}
        className="rounded-full p-1.5 bg-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-700 transition-colors"
      >
        <IconChevronLeft className="h-4 w-4" />
      </button>
      <h2 className="text-base font-semibold text-white">{title}</h2>
    </div>
  );

  // ── Panel content ─────────────────────────────────────────────────────

  const renderMain = () => (
    <>
      {/* Header */}
      <div className="flex items-center justify-between px-5 pt-5 pb-3">
        <h2 className="text-base font-semibold text-white">Temayı Özelleştir</h2>
        <button
          onClick={onClose}
          className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
          aria-label="Kapat"
        >
          <IconX className="h-5 w-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-5 pb-4 space-y-4">
        {/* Theme preview card */}
        <div className="space-y-2">
          <p className="text-xs font-medium text-zinc-400">Tema</p>
          <button
            onClick={() => setPanel("themes")}
            className="w-full rounded-2xl overflow-hidden border border-white/10 hover:border-white/20 transition-colors"
          >
            <div
              className="relative h-28 flex items-end p-4"
              style={getBackgroundStyle()}
            >
              <div className="flex items-center gap-3">
                <span
                  className="text-2xl font-bold"
                  style={{ color: titleColor, fontFamily: `'${fontFamily}', sans-serif` }}
                >
                  Aa
                </span>
                <div
                  className="h-8 w-8 rounded-lg"
                  style={{ backgroundColor: buttonColor }}
                />
              </div>
              <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-1.5 text-zinc-400">
                <span className="text-xs">
                  {themeId === "custom"
                    ? "Özel"
                    : THEME_PRESETS.find((t) => t.id === themeId)?.name ?? "Özel"}
                </span>
                <IconChevronRight className="h-4 w-4" />
              </div>
            </div>
          </button>
        </div>

        {/* Customize sections */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-zinc-400">Temayı özelleştir</p>
            <button
              onClick={shuffleTheme}
              className="flex items-center gap-1.5 rounded-full border border-white/10 px-3 py-1.5 text-xs font-medium text-zinc-300 hover:bg-white/5 transition-colors"
            >
              <IconArrowsShuffle className="h-3 w-3" />
              Karıştır
            </button>
          </div>

          {/* Section rows */}
          {[
            {
              id: "header" as Panel,
              icon: IconUser,
              label: "Başlık",
              detail: headerLayout === "classic" ? "Klasik" : "Hero",
              preview: (
                <div className="h-10 w-10 rounded-xl bg-zinc-800 flex items-center justify-center overflow-hidden">
                  {avatarUrl ? (
                    <img src={getImageUrl(avatarUrl, 64)} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <IconUser className="h-5 w-5 text-zinc-500" />
                  )}
                </div>
              ),
            },
            {
              id: "wallpaper" as Panel,
              icon: ImageIcon,
              label: "Duvar Kağıdı",
              detail:
                wallpaperStyle === "fill"
                  ? "Düz Renk"
                  : wallpaperStyle === "gradient"
                  ? "Gradyan"
                  : "Bulanık",
              preview: (
                <div
                  className="h-10 w-10 rounded-xl"
                  style={
                    wallpaperStyle === "gradient"
                      ? { background: `linear-gradient(to bottom, ${gradientStart}, ${gradientEnd})` }
                      : { backgroundColor: bgColor }
                  }
                />
              ),
            },
            {
              id: "buttons" as Panel,
              icon: IconSquare,
              label: "Butonlar",
              detail:
                buttonStyle === "fill"
                  ? "Dolu"
                  : buttonStyle === "outline"
                  ? "Çerçeve"
                  : "Gölge",
              preview: (
                <div className="h-10 w-10 rounded-xl bg-zinc-800 flex items-center justify-center">
                  <div
                    className="h-5 w-8"
                    style={{
                      backgroundColor:
                        buttonStyle === "outline" ? "transparent" : buttonColor,
                      border:
                        buttonStyle === "outline"
                          ? `2px solid ${buttonColor}`
                          : "none",
                      borderRadius:
                        buttonShape === "pill"
                          ? "9999px"
                          : buttonShape === "square"
                          ? "2px"
                          : "6px",
                    }}
                  />
                </div>
              ),
            },
            {
              id: "text" as Panel,
              icon: IconTypography,
              label: "Yazı Tipi",
              detail: fontFamily,
              preview: (
                <div className="h-10 w-10 rounded-xl bg-zinc-800 flex items-center justify-center">
                  <span
                    className="text-lg font-semibold text-zinc-300"
                    style={{ fontFamily: `'${fontFamily}', sans-serif` }}
                  >
                    Aa
                  </span>
                </div>
              ),
            },
            {
              id: "colors" as Panel,
              icon: IconPalette,
              label: "Renkler",
              detail: "",
              preview: (
                <div className="h-10 w-10 rounded-xl bg-zinc-800 flex items-center justify-center gap-0.5 p-1.5">
                  <div className="flex-1 h-full rounded-sm" style={{ backgroundColor: bgColor }} />
                  <div className="flex-1 h-full rounded-sm" style={{ backgroundColor: buttonColor }} />
                  <div className="flex-1 h-full rounded-sm" style={{ backgroundColor: textColor }} />
                </div>
              ),
            },
            ...(isBusinessPlan
              ? [
                  {
                    id: "css" as Panel,
                    icon: IconCode,
                    label: "Özel CSS",
                    detail: customCss ? "Aktif" : "",
                    preview: (
                      <div className="h-10 w-10 rounded-xl bg-zinc-800 flex items-center justify-center">
                        <IconCode className="h-5 w-5 text-emerald-400" />
                      </div>
                    ),
                  },
                ]
              : []),
          ].map((section) => (
            <button
              key={section.id}
              onClick={() => setPanel(section.id)}
              className="w-full flex items-center gap-3 rounded-2xl border border-white/10 bg-zinc-800/40 p-3 hover:bg-zinc-800/70 transition-colors"
            >
              {section.preview}
              <div className="flex-1 text-left">
                <p className="text-sm font-medium text-white">{section.label}</p>
              </div>
              <div className="flex items-center gap-1.5 text-zinc-500">
                <span className="text-xs">{section.detail}</span>
                <IconChevronRight className="h-4 w-4" />
              </div>
            </button>
          ))}
        </div>
      </div>
    </>
  );

  const renderThemes = () => (
    <>
      <SubPanelHeader title="Tema" />
      <div className="flex-1 overflow-y-auto px-5 pb-4">
        {/* Custom option */}
        <button
          onClick={() => {
            setThemeId("custom");
            setPanel("main");
          }}
          className={cn(
            "w-full flex items-center gap-3 rounded-2xl border p-3 mb-3 transition-colors",
            themeId === "custom"
              ? "border-brand-500 bg-brand-500/10"
              : "border-white/10 bg-zinc-800/40 hover:bg-zinc-800/70"
          )}
        >
          <div className="h-12 w-12 rounded-xl bg-zinc-800 flex items-center justify-center">
            <IconBrush className="h-5 w-5 text-zinc-400" />
          </div>
          <span className="text-sm font-medium text-white">Özel</span>
        </button>

        {/* Presets grid */}
        <div className="grid grid-cols-3 gap-2.5">
          {THEME_PRESETS.map((preset) => {
            const isLocked = isFree && !FREE_THEME_IDS.includes(preset.id);
            return (
              <button
                key={preset.id}
                onClick={() => {
                  if (isLocked) {
                    setShowUpgradeDialog(true);
                    return;
                  }
                  applyTheme(preset);
                  setPanel("main");
                }}
                className={cn(
                  "rounded-2xl border overflow-hidden transition-all relative",
                  isLocked
                    ? "border-white/5 opacity-60"
                    : themeId === preset.id
                      ? "border-brand-500 ring-2 ring-brand-500/30"
                      : "border-white/10 hover:border-white/20"
                )}
              >
                {isLocked && (
                  <div className="absolute top-1.5 right-1.5 z-10 rounded-full bg-brand-500 px-1.5 py-0.5 text-[8px] font-bold text-white">
                    PRO
                  </div>
                )}
                <div
                  className="h-20 p-2.5 flex flex-col justify-between"
                  style={
                    preset.wallpaperStyle === "gradient" && preset.gradientStart
                      ? {
                          background: `linear-gradient(to bottom, ${preset.gradientStart}, ${preset.gradientEnd})`,
                        }
                      : { backgroundColor: preset.bg }
                  }
                >
                  <span
                    className="text-lg font-bold leading-none"
                    style={{
                      color: preset.titleColor,
                      fontFamily: `'${preset.fontFamily}', sans-serif`,
                    }}
                  >
                    Aa
                  </span>
                  <div
                    className="h-4 w-full rounded"
                    style={{
                      backgroundColor:
                        preset.buttonStyle === "outline"
                          ? "transparent"
                          : preset.buttonColor,
                      border:
                        preset.buttonStyle === "outline"
                          ? `1.5px solid ${preset.buttonColor}`
                          : "none",
                      borderRadius:
                        preset.buttonShape === "pill"
                          ? "9999px"
                          : preset.buttonShape === "square"
                          ? "2px"
                          : "6px",
                    }}
                  />
                </div>
                <div className="px-2 py-1.5">
                  <span className="text-[10px] font-medium text-zinc-400">
                    {preset.name}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </>
  );

  const renderHeader = () => (
    <>
      <SubPanelHeader title="Başlık" />
      <div className="flex-1 overflow-y-auto px-5 pb-4 space-y-6">
        {/* Profile image */}
        <div className="space-y-2">
          <p className="text-sm font-medium text-zinc-300">Profil resmi</p>
          <div className="flex items-center gap-3">
            {avatarUrl ? (
              <img
                src={getImageUrl(avatarUrl, 128)}
                alt=""
                className="h-14 w-14 rounded-full object-cover border border-white/10"
              />
            ) : (
              <div className="h-14 w-14 rounded-full bg-zinc-700 flex items-center justify-center">
                <IconUser className="h-6 w-6 text-zinc-400" />
              </div>
            )}
          </div>
        </div>

        {/* Profile image layout */}
        <div className="space-y-2">
          <p className="text-sm font-medium text-zinc-300">Profil resmi duzeni</p>
          <div className="grid grid-cols-2 gap-2">
            {HEADER_LAYOUTS.map((layout) => {
              const isLocked = isFree && layout.id === "hero";
              return (
                <button
                  key={layout.id}
                  onClick={() => {
                    if (isLocked) {
                      setShowUpgradeDialog(true);
                      return;
                    }
                    setHeaderLayout(layout.id);
                  }}
                  className={cn(
                    "rounded-xl border py-3 text-center transition-colors relative",
                    headerLayout === layout.id
                      ? "border-brand-500 bg-brand-500/10 text-white"
                      : "border-white/10 bg-zinc-800/40 text-zinc-400 hover:bg-zinc-800/70"
                  )}
                >
                  <span className="text-xs font-medium">{layout.label}</span>
                  {isLocked && (
                    <span className="absolute top-1 right-1 rounded px-1.5 py-0.5 text-[9px] font-bold bg-brand-500/20 text-brand-400">
                      PRO
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Title size */}
        <div className="space-y-2">
          <p className="text-sm font-medium text-zinc-300">Boyut</p>
          <div className="grid grid-cols-2 gap-2">
            {TITLE_SIZES.map((size) => (
              <button
                key={size.id}
                onClick={() => setTitleSize(size.id)}
                className={cn(
                  "rounded-xl border py-3 text-center transition-colors",
                  titleSize === size.id
                    ? "border-brand-500 bg-brand-500/10 text-white"
                    : "border-white/10 bg-zinc-800/40 text-zinc-400 hover:bg-zinc-800/70"
                )}
              >
                <span className="text-xs font-medium">{size.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Title font color */}
        <InlineColorPicker
          label="Başlık font rengi"
          value={titleColor}
          onChange={setTitleColor}
        />
      </div>
    </>
  );

  const renderWallpaper = () => (
    <>
      <SubPanelHeader title="Duvar Kağıdı" />
      <div className="flex-1 overflow-y-auto px-5 pb-4 space-y-6">
        {/* Wallpaper style */}
        <div className="space-y-2">
          <p className="text-sm font-medium text-zinc-300">Duvar kağıdı stili</p>
          <div className="grid grid-cols-2 gap-2">
            {WALLPAPER_STYLES.map((style) => (
              <button
                key={style.id}
                onClick={() => setWallpaperStyle(style.id)}
                className={cn(
                  "rounded-2xl border overflow-hidden transition-all",
                  wallpaperStyle === style.id
                    ? "border-brand-500 ring-2 ring-brand-500/30"
                    : "border-white/10 hover:border-white/20"
                )}
              >
                <div
                  className="h-20 rounded-xl m-1"
                  style={
                    style.id === "gradient"
                      ? { background: `linear-gradient(to bottom, ${gradientStart}, ${gradientEnd})` }
                      : { backgroundColor: bgColor }
                  }
                />
                <p className="text-[10px] font-medium text-zinc-400 text-center py-1.5">
                  {style.label}
                </p>
              </button>
            ))}
          </div>
        </div>

        {/* Color inputs based on style */}
        {wallpaperStyle === "fill" && (
          <div className="space-y-3">
            <p className="text-sm font-medium text-zinc-300">Arka plan rengi</p>
            <FullColorPicker value={bgColor} onChange={setBgColor} />
          </div>
        )}

        {wallpaperStyle === "gradient" && (
          <div className="space-y-4">
            <div className="space-y-3">
              <p className="text-sm font-medium text-zinc-300">Başlangıç rengi</p>
              <FullColorPicker value={gradientStart} onChange={(v) => { setGradientStart(v); setBgColor(v); }} />
            </div>
            <div className="space-y-3">
              <p className="text-sm font-medium text-zinc-300">Bitiş rengi</p>
              <FullColorPicker value={gradientEnd} onChange={setGradientEnd} />
            </div>
          </div>
        )}

        {/* Background image */}
        <div className="space-y-3 pt-2 border-t border-white/10">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-zinc-300">Arka plan görseli</p>
              <p className="text-xs text-zinc-500 mt-0.5">Seçili duvar kağıdının altında görünür</p>
            </div>
            {backgroundImage && (
              <button
                onClick={() => setBackgroundImage("")}
                className="text-xs text-red-400 hover:text-red-300 transition-colors"
              >
                Kaldır
              </button>
            )}
          </div>

          {backgroundImage ? (
            <div className="relative rounded-xl overflow-hidden border border-white/10">
              <img src={getImageUrl(backgroundImage, 672)} alt="" className="w-full h-32 object-cover" />
              <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                <button
                  onClick={() => bgImageInputRef.current?.click()}
                  className="rounded-lg bg-white/20 backdrop-blur-sm px-3 py-1.5 text-xs font-medium text-white hover:bg-white/30 transition-colors"
                >
                  Değiştir
                </button>
              </div>
            </div>
          ) : (
            <button
              onClick={() => bgImageInputRef.current?.click()}
              disabled={bgImageUploading}
              className="w-full rounded-xl border-2 border-dashed border-white/10 hover:border-white/20 p-6 flex flex-col items-center gap-2 text-zinc-500 hover:text-zinc-400 transition-colors"
            >
              {bgImageUploading ? (
                <div className="h-5 w-5 border-2 border-zinc-500 border-t-transparent rounded-full animate-spin" />
              ) : (
                <ImageIcon className="h-5 w-5" />
              )}
              <span className="text-xs font-medium">
                {bgImageUploading ? "Yükleniyor..." : "Görsel yükle"}
              </span>
            </button>
          )}

          <input
            ref={bgImageInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              if (file.size > 5 * 1024 * 1024) {
                toast("Görsel en fazla 5 MB olabilir.", "error");
                return;
              }
              setBgImageUploading(true);
              try {
                const formData = new FormData();
                formData.append("file", file);
                formData.append("type", "background");
                const res = await fetch("/api/upload", { method: "POST", body: formData });
                if (res.ok) {
                  const data = await res.json();
                  setBackgroundImage(data.url);
                } else {
                  toast("Görsel yüklenemedi. Farklı bir dosya deneyin.", "error");
                }
              } catch {
                toast("Görsel yüklenirken bağlantı hatası oluştu.", "error");
              } finally {
                setBgImageUploading(false);
                e.target.value = "";
              }
            }}
          />
        </div>
      </div>
    </>
  );

  const renderButtons = () => (
    <>
      <SubPanelHeader title="Butonlar" />
      <div className="flex-1 overflow-y-auto px-5 pb-4 space-y-6">
        {/* Button style */}
        <div className="space-y-2">
          <p className="text-sm font-medium text-zinc-300">Buton stili</p>
          <div className="grid grid-cols-3 gap-2">
            {BUTTON_STYLES.map((style) => {
              const isOutline = style.id === "outline";
              const isShadow = style.id === "shadow";
              return (
                <button
                  key={style.id}
                  onClick={() => setButtonStyle(style.id)}
                  className={cn(
                    "rounded-xl border py-4 flex flex-col items-center gap-2 transition-colors",
                    buttonStyle === style.id
                      ? "border-brand-500 bg-brand-500/10"
                      : "border-white/10 bg-zinc-800/40 hover:bg-zinc-800/70"
                  )}
                >
                  <div
                    className="h-5 w-16"
                    style={{
                      backgroundColor: isOutline ? "transparent" : buttonColor,
                      border: isOutline ? `2px solid ${buttonColor}` : "none",
                      borderRadius:
                        buttonShape === "pill"
                          ? "9999px"
                          : buttonShape === "square"
                          ? "3px"
                          : "6px",
                      boxShadow: isShadow
                        ? `0 4px 12px ${buttonColor}40`
                        : "none",
                    }}
                  />
                  <span className="text-[10px] font-medium text-zinc-400">
                    {style.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Button shape */}
        <div className="space-y-2">
          <p className="text-sm font-medium text-zinc-300">Buton şekli</p>
          <div className="grid grid-cols-3 gap-2">
            {BUTTON_SHAPES.map((shape) => (
              <button
                key={shape.id}
                onClick={() => setButtonShape(shape.id)}
                className={cn(
                  "rounded-xl border py-4 flex flex-col items-center gap-2 transition-colors",
                  buttonShape === shape.id
                    ? "border-brand-500 bg-brand-500/10"
                    : "border-white/10 bg-zinc-800/40 hover:bg-zinc-800/70"
                )}
              >
                <div
                  className="h-5 w-16 bg-zinc-500"
                  style={{ borderRadius: shape.radius }}
                />
                <span className="text-[10px] font-medium text-zinc-400">
                  {shape.label}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Button color */}
        <InlineColorPicker
          label="Buton rengi"
          value={buttonColor}
          onChange={setButtonColor}
        />

        {/* Button text color */}
        <InlineColorPicker
          label="Buton yazı rengi"
          value={buttonTextColor}
          onChange={setButtonTextColor}
        />
      </div>
    </>
  );

  const renderText = () => (
    <>
      <SubPanelHeader title="Yazı Tipi" />
      <div className="flex-1 overflow-y-auto px-5 pb-4 space-y-2">
        {FONT_OPTIONS.map((font) => {
          const isLocked = isFree && !FREE_FONT_VALUES.includes(font.value);
          return (
            <button
              key={font.value}
              onClick={() => {
                if (isLocked) {
                  setShowUpgradeDialog(true);
                  return;
                }
                setFontFamily(font.value);
              }}
              className={cn(
                "w-full flex items-center justify-between rounded-xl border px-4 py-3.5 transition-colors",
                isLocked
                  ? "border-white/5 opacity-60"
                  : fontFamily === font.value
                    ? "border-brand-500 bg-brand-500/10"
                    : "border-white/10 bg-zinc-800/40 hover:bg-zinc-800/70"
              )}
            >
              <span
                className="text-sm font-medium text-white"
                style={{ fontFamily: `'${font.value}', sans-serif` }}
              >
                {font.label}
              </span>
              {isLocked ? (
                <span className="rounded-full bg-brand-500 px-1.5 py-0.5 text-[9px] font-bold text-white">
                  PRO
                </span>
              ) : (
                fontFamily === font.value && (
                  <span className="text-xs font-semibold text-brand-400">
                    Secili
                  </span>
                )
              )}
            </button>
          );
        })}
      </div>
    </>
  );

  const renderColors = () => (
    <>
      <SubPanelHeader title="Renkler" />
      <div className="flex-1 overflow-y-auto px-5 pb-4 space-y-5">
        <InlineColorPicker
          label="Arka plan"
          value={bgColor}
          onChange={setBgColor}
        />
        <InlineColorPicker
          label="Butonlar"
          value={buttonColor}
          onChange={setButtonColor}
        />
        <InlineColorPicker
          label="Buton yazısı"
          value={buttonTextColor}
          onChange={setButtonTextColor}
        />
        <InlineColorPicker
          label="Sayfa yazısı"
          value={textColor}
          onChange={setTextColor}
        />
        <InlineColorPicker
          label="Başlık yazısı"
          value={titleColor}
          onChange={setTitleColor}
        />
      </div>
    </>
  );

  const renderCss = () => (
    <>
      <SubPanelHeader title="Özel CSS" />
      <div className="flex-1 overflow-y-auto px-5 pb-4 space-y-4">
        <p className="text-xs text-zinc-500">
          Profil sayfana özel CSS kuralları ekle. Sayfandaki elementlere stil verebilirsin.
        </p>
        <textarea
          rows={12}
          value={customCss}
          onChange={(e) => setCustomCss(e.target.value)}
          placeholder={`.profile-container {\n  /* özel stiller */\n}`}
          className="w-full rounded-xl border border-white/[0.06] bg-zinc-800 px-4 py-3 text-sm text-emerald-400 font-mono transition-colors placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent resize-none"
          spellCheck={false}
        />
        <p className="text-[11px] text-zinc-600">
          Değişiklikler kaydettikten sonra profil sayfanda görünür.
        </p>
      </div>
    </>
  );

  // ── Render ────────────────────────────────────────────────────────────

  return (
    <>
    {/* Lazy-load all Google Fonts when the customize dialog is open (for theme/font previews) */}
    {open && (
      <link rel="stylesheet" href={getAllGoogleFontsUrl()} />
    )}
    <DialogShell open={open} onClose={onClose} size="sm" hideClose>
            {/* Panel content */}
            {panel === "main" && renderMain()}
            {panel === "themes" && renderThemes()}
            {panel === "header" && renderHeader()}
            {panel === "wallpaper" && renderWallpaper()}
            {panel === "buttons" && renderButtons()}
            {panel === "text" && renderText()}
            {panel === "colors" && renderColors()}
            {panel === "css" && renderCss()}

            {/* Footer — always visible */}
            <div className="px-5 pb-5 pt-3 border-t border-white/5">
              <button
                onClick={handleSave}
                disabled={saving}
                className="w-full rounded-2xl bg-brand-500 py-3.5 text-sm font-bold text-white hover:bg-brand-600 transition-colors disabled:opacity-50"
              >
                {saving ? "Kaydediliyor..." : "Kaydet"}
              </button>
            </div>
    </DialogShell>
    {showUpgradeDialog && (
      <ProUpgradeDialog
        open={showUpgradeDialog}
        onClose={() => setShowUpgradeDialog(false)}
      />
    )}
    </>
  );
}
