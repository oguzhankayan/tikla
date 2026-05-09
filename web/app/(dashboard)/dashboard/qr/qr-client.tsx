"use client";

import { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import { motion } from "framer-motion";
import {
  IconDownload,
  IconCopy,
  IconCheck,
  IconChevronDown,
  IconQrcode,
  IconPalette,
  IconMaximize,
  IconBulb,
  IconShare,
} from "@tabler/icons-react";
import { Header } from "@/components/dashboard/header";
import { cn } from "@/lib/utils";

interface PageInfo {
  id: string;
  title: string;
  slug: string;
  isMain: boolean;
}

interface QrClientProps {
  username: string;
  pages: PageInfo[];
}

const COLOR_PRESETS = [
  { label: "Klasik", fg: "#000000", bg: "#ffffff" },
  { label: "Marka", fg: "#7c3aed", bg: "#ffffff" },
  { label: "Koyu", fg: "#ffffff", bg: "#18181b" },
  { label: "Okyanus", fg: "#0ea5e9", bg: "#f0f9ff" },
  { label: "Orman", fg: "#16a34a", bg: "#f0fdf4" },
];

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.08 } },
};
const item = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0 },
};

export function QrClient({ username, pages }: QrClientProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [copied, setCopied] = useState(false);
  const [selectedPreset, setSelectedPreset] = useState(0);
  const [size, setSize] = useState(280);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const mainPage = pages.find((p) => p.isMain);
  const [selectedSlug, setSelectedSlug] = useState<string | null>(
    mainPage ? null : pages[0]?.slug ?? null
  );

  const currentUrl =
    selectedSlug === null
      ? `https://tikla.to/${username}`
      : `https://tikla.to/${selectedSlug}`;

  const currentLabel =
    selectedSlug === null
      ? `tikla.to/${username}`
      : `tikla.to/${selectedSlug}`;

  const currentPageTitle =
    selectedSlug === null
      ? "Ana Sayfa"
      : pages.find((p) => p.slug === selectedSlug)?.title ?? selectedSlug;

  const downloadSlug = selectedSlug ?? username;
  const preset = COLOR_PRESETS[selectedPreset];

  // Close dropdown on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  useEffect(() => {
    if (!canvasRef.current) return;

    QRCode.toCanvas(canvasRef.current, currentUrl, {
      width: size,
      margin: 2,
      color: {
        dark: preset.fg,
        light: preset.bg,
      },
      errorCorrectionLevel: "H",
    }).catch(() => {});
  }, [currentUrl, size, preset]);

  const handleDownload = () => {
    if (!canvasRef.current) return;
    const link = document.createElement("a");
    link.download = `tikla-${downloadSlug}-qr.png`;
    link.href = canvasRef.current.toDataURL("image/png");
    link.click();
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(currentUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback
    }
  };

  const handleSelectPage = (slug: string | null) => {
    setSelectedSlug(slug);
    setDropdownOpen(false);
  };

  const pageOptions: { slug: string | null; label: string; urlLabel: string }[] = [
    { slug: null, label: "Ana Sayfa", urlLabel: `tikla.to/${username}` },
    ...pages
      .filter((p) => !p.isMain)
      .map((p) => ({
        slug: p.slug,
        label: p.title,
        urlLabel: `tikla.to/${p.slug}`,
      })),
  ];

  const hasMultiplePages = pageOptions.length > 1;

  return (
    <div className="flex-1 flex flex-col min-h-0">
      <Header title="QR Kod" />

      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {/* Page Header */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-brand-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-brand-500/20">
                <IconQrcode className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">QR Kod</h1>
                <p className="text-sm text-zinc-400 mt-0.5">
                  Profiliniz için özel QR kod oluşturun ve paylaşın
                </p>
              </div>
            </div>
          </motion.div>

          <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className="grid lg:grid-cols-[1fr_320px] gap-6"
          >
            {/* Left Column: QR Preview */}
            <div className="space-y-6">
              {/* QR Code Card */}
              <motion.div
                variants={item}
                className="rounded-2xl border border-white/[0.06] bg-zinc-900/80 p-6 sm:p-8"
              >
                <div className="flex flex-col items-center gap-6">
                  {/* URL Display */}
                  <div className="flex items-center gap-2 rounded-xl border border-white/[0.06] bg-white/[0.03] px-4 py-2.5 w-full max-w-xs">
                    <IconShare className="h-3.5 w-3.5 text-zinc-500 shrink-0" />
                    <span className="text-sm font-medium text-zinc-300 truncate flex-1">
                      {currentLabel}
                    </span>
                    <button
                      onClick={handleCopyLink}
                      className="rounded-lg p-1.5 text-zinc-400 hover:text-white hover:bg-white/[0.06] transition-all shrink-0"
                      title="Linki kopyala"
                    >
                      {copied ? (
                        <IconCheck className="h-3.5 w-3.5 text-emerald-400" />
                      ) : (
                        <IconCopy className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>

                  {/* QR Code */}
                  <motion.div
                    key={`${selectedSlug}-${selectedPreset}`}
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.3, ease: "easeOut" }}
                    className="rounded-2xl p-5 shadow-xl"
                    style={{ backgroundColor: preset.bg }}
                  >
                    <canvas ref={canvasRef} />
                  </motion.div>

                  {/* Actions */}
                  <div className="flex items-center gap-3">
                    <button
                      onClick={handleDownload}
                      className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-6 py-2.5 text-sm font-medium text-white hover:bg-brand-500 transition-colors shadow-sm"
                    >
                      <IconDownload className="h-4 w-4" />
                      PNG İndir
                    </button>
                    <button
                      onClick={handleCopyLink}
                      className="inline-flex items-center gap-2 rounded-xl border border-white/[0.06] bg-white/[0.03] px-5 py-2.5 text-sm font-medium text-zinc-300 hover:bg-white/[0.06] transition-colors"
                    >
                      {copied ? (
                        <>
                          <IconCheck className="h-4 w-4 text-emerald-400" />
                          Kopyalandı
                        </>
                      ) : (
                        <>
                          <IconCopy className="h-4 w-4" />
                          Link Kopyala
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </motion.div>

              {/* Tips */}
              <motion.div
                variants={item}
                className="rounded-2xl border border-white/[0.04] bg-zinc-900/50 p-5"
              >
                <div className="flex items-start gap-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-amber-500/10 mt-0.5">
                    <IconBulb className="h-4 w-4 text-amber-400" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-white mb-1">İpucu</h3>
                    <p className="text-sm text-zinc-400 leading-relaxed">
                      QR kodunuzu kartvizitinize, sosyal medya gönderilerinize veya
                      basılı materyallerinize ekleyerek ziyaretçilerinizin
                      bio sayfanıza kolayca erişimini sağlayabilirsiniz.
                    </p>
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Right Column: Settings */}
            <div className="space-y-5">
              {/* Page Selector */}
              {hasMultiplePages && (
                <motion.div
                  variants={item}
                  className="rounded-2xl border border-white/[0.06] bg-zinc-900/80 p-5"
                >
                  <div className="flex items-center gap-2 mb-3">
                    <IconQrcode className="h-4 w-4 text-zinc-400" />
                    <h3 className="text-sm font-semibold text-white">Sayfa Seç</h3>
                  </div>
                  <div className="relative" ref={dropdownRef}>
                    <button
                      onClick={() => setDropdownOpen(!dropdownOpen)}
                      className="w-full flex items-center justify-between gap-2 rounded-xl border border-white/[0.06] bg-white/[0.03] px-4 py-3 text-sm text-left transition-colors hover:border-white/[0.12]"
                    >
                      <div className="min-w-0 flex-1">
                        <span className="font-medium text-white">{currentPageTitle}</span>
                        <span className="ml-2 text-xs text-zinc-500">{currentLabel}</span>
                      </div>
                      <IconChevronDown
                        className={cn(
                          "h-4 w-4 text-zinc-400 shrink-0 transition-transform",
                          dropdownOpen && "rotate-180"
                        )}
                      />
                    </button>

                    {dropdownOpen && (
                      <div className="absolute z-10 mt-2 w-full rounded-xl border border-white/[0.08] bg-zinc-900 shadow-2xl shadow-black/40 overflow-hidden">
                        {pageOptions.map((opt) => (
                          <button
                            key={opt.slug ?? "__main__"}
                            onClick={() => handleSelectPage(opt.slug)}
                            className={cn(
                              "w-full flex items-center justify-between px-4 py-3 text-sm text-left transition-colors hover:bg-white/[0.04]",
                              selectedSlug === opt.slug
                                ? "bg-brand-500/10 text-white"
                                : "text-zinc-300"
                            )}
                          >
                            <span className="font-medium">{opt.label}</span>
                            <span className="text-zinc-500 text-xs">{opt.urlLabel}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </motion.div>
              )}

              {/* Color Theme */}
              <motion.div
                variants={item}
                className="rounded-2xl border border-white/[0.06] bg-zinc-900/80 p-5"
              >
                <div className="flex items-center gap-2 mb-4">
                  <IconPalette className="h-4 w-4 text-zinc-400" />
                  <h3 className="text-sm font-semibold text-white">Renk Teması</h3>
                </div>

                <div className="space-y-2">
                  {COLOR_PRESETS.map((p, i) => (
                    <button
                      key={p.label}
                      onClick={() => setSelectedPreset(i)}
                      className={cn(
                        "w-full flex items-center gap-3 rounded-xl border px-4 py-3 text-sm font-medium transition-all text-left",
                        selectedPreset === i
                          ? "border-brand-500/50 bg-brand-500/10 text-white ring-1 ring-brand-500/20"
                          : "border-white/[0.06] bg-white/[0.02] text-zinc-400 hover:border-white/[0.12] hover:text-white"
                      )}
                    >
                      <span
                        className="h-5 w-5 rounded-full border border-white/20 shrink-0"
                        style={{
                          background: `linear-gradient(135deg, ${p.fg} 50%, ${p.bg} 50%)`,
                        }}
                      />
                      <span className="flex-1">{p.label}</span>
                      {selectedPreset === i && (
                        <IconCheck className="h-4 w-4 text-brand-400 shrink-0" />
                      )}
                    </button>
                  ))}
                </div>
              </motion.div>

              {/* Size */}
              <motion.div
                variants={item}
                className="rounded-2xl border border-white/[0.06] bg-zinc-900/80 p-5"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <IconMaximize className="h-4 w-4 text-zinc-400" />
                    <h3 className="text-sm font-semibold text-white">Boyut</h3>
                  </div>
                  <span className="text-xs font-mono text-zinc-500 bg-white/[0.04] rounded-lg px-2 py-1 tabular-nums">
                    {size}px
                  </span>
                </div>

                <div className="space-y-3">
                  <input
                    type="range"
                    min={160}
                    max={400}
                    step={20}
                    value={size}
                    onChange={(e) => setSize(Number(e.target.value))}
                    className="w-full accent-brand-600 h-1.5"
                  />
                  <div className="flex justify-between text-[10px] text-zinc-600 font-mono">
                    <span>160px</span>
                    <span>280px</span>
                    <span>400px</span>
                  </div>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
