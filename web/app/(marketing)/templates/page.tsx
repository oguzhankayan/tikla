"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  IconArrowRight,
  IconEye,
  IconLink,
  IconBolt,
  IconX,
  IconTypography,
  IconPalette,
  IconPointer,
} from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import { useMarketingAuth } from "../marketing-shell";
import {
  TEMPLATES,
  CATEGORIES,
  type TemplateTheme,
} from "@/lib/templates-data";

/* ─── Social Icons SVGs ─── */
function TikTokIcon({ color = "currentColor" }: { color?: string }) {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill={color}>
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1v-3.51a6.37 6.37 0 0 0-.79-.05A6.34 6.34 0 0 0 3.15 15a6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.75a8.18 8.18 0 0 0 4.76 1.52V6.82a4.83 4.83 0 0 1-1-.13z" />
    </svg>
  );
}

function YoutubeIcon({ color = "currentColor" }: { color?: string }) {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill={color}>
      <path d="M23.5 6.19a3.02 3.02 0 0 0-2.12-2.14C19.53 3.5 12 3.5 12 3.5s-7.53 0-9.38.55A3.02 3.02 0 0 0 .5 6.19 31.68 31.68 0 0 0 0 12a31.68 31.68 0 0 0 .5 5.81 3.02 3.02 0 0 0 2.12 2.14c1.85.55 9.38.55 9.38.55s7.53 0 9.38-.55a3.02 3.02 0 0 0 2.12-2.14A31.68 31.68 0 0 0 24 12a31.68 31.68 0 0 0-.5-5.81zM9.55 15.57V8.43L15.82 12l-6.27 3.57z" />
    </svg>
  );
}

function XIcon({ color = "currentColor" }: { color?: string }) {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill={color}>
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function InstagramIcon({ color = "currentColor" }: { color?: string }) {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill={color}>
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z" />
    </svg>
  );
}

/* ─── Animation variants ─── */
const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  visible: (i: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, delay: i * 0.05, ease: "easeOut" as const },
  }),
};

const stagger = {
  visible: { transition: { staggerChildren: 0.06 } },
};

/* ─── Template style descriptions ─── */
const TEMPLATE_AUDIENCES: Record<string, string> = {
  air: "Sade tasarımı seven tasarımcılar ve profesyoneller için",
  bloom: "Yaratıcı ruhlu dijital sanatçılar ve illüstratörler için",
  breeze: "Moda bloggerlar ve stil danışmanları için",
  astrid: "Lüks marka stratejistleri ve danışmanlar için",
  aura: "Müzisyenler, prodüktörler ve sahne sanatçıları için",
  blocks: "Teknoloji girişimcileri ve yazılım ekipleri için",
  lake: "Sporcular, antrenörler ve outdoor tutkunları için",
  mineral: "Wellness koçları ve sağlıklı yaşam yazarları için",
  nourish: "Diyetisyenler ve beslenme danışmanları için",
  haven: "Kafe sahipleri, restoranlar ve butik işletmeler için",
  rise: "İçerik üreticileri ve podcast sunucuları için",
  sweat: "Kişisel antrenörler ve fitness koçları için",
};

/* ═══════════════════════════════════════════════════════════════
   TEMPLATE PHONE PREVIEW
   ═══════════════════════════════════════════════════════════════ */

function TemplatePhonePreview({
  template,
  size = "default",
}: {
  template: TemplateTheme;
  size?: "default" | "large" | "modal";
}) {
  const borderRadius =
    template.buttonShape === "pill"
      ? "9999px"
      : template.buttonShape === "square"
        ? "6px"
        : "12px";

  const iconColor = template.titleColor;
  const isModal = size === "modal";
  const isLarge = size === "large" || isModal;

  const dimensions = isModal
    ? "w-[280px] h-[520px]"
    : isLarge
      ? "w-[260px] h-[470px]"
      : "w-[220px] h-[400px]";

  const imgSize = isModal ? 280 : isLarge ? 260 : 220;
  const profileSize = isModal ? 80 : isLarge ? 72 : 64;

  return (
    <div
      className={`relative mx-auto ${dimensions} rounded-[28px] overflow-hidden shadow-lg shadow-black/8`}
    >
      <div className="absolute inset-0">
        <Image
          src={template.backgroundImage}
          alt={template.name}
          fill
          className="object-cover"
          sizes={`${imgSize}px`}
          priority={isModal}
        />
        <div
          className="absolute inset-0"
          style={{
            background: `linear-gradient(to bottom, ${template.bg}88 0%, ${template.bg}cc 35%, ${template.bg}ee 60%, ${template.bg}f5 100%)`,
          }}
        />
      </div>

      <div className="relative z-10 flex flex-col items-center h-full">
        <div className={isModal ? "mt-14 mb-3" : isLarge ? "mt-12 mb-2.5" : "mt-10 mb-2"}>
          <div
            className={`w-[${profileSize}px] h-[${profileSize}px] rounded-full overflow-hidden`}
            style={{
              boxShadow: `0 0 0 2px ${template.buttonColor}`,
              width: profileSize,
              height: profileSize,
            }}
          >
            <Image
              src={template.profileImage}
              alt={template.displayName}
              width={profileSize}
              height={profileSize}
              className="object-cover w-full h-full"
            />
          </div>
        </div>

        <h3
          className={`${isModal ? "text-base" : isLarge ? "text-[15px]" : "text-sm"} font-bold tracking-tight`}
          style={{
            color: template.titleColor,
            fontFamily: template.fontFamily,
          }}
        >
          {template.displayName}
        </h3>

        <p
          className={`mt-1 ${isModal ? "text-xs px-8" : isLarge ? "text-[11px] px-7" : "text-[10px] px-6"} text-center leading-tight max-w-[260px]`}
          style={{ color: template.textColor }}
        >
          {template.bio}
        </p>

        <div className="mt-2 flex items-center gap-3">
          <TikTokIcon color={iconColor} />
          <YoutubeIcon color={iconColor} />
          <XIcon color={iconColor} />
          <InstagramIcon color={iconColor} />
        </div>

        <div className={`mt-3 ${isModal ? "px-6" : isLarge ? "px-6" : "px-5"} w-full space-y-2`}>
          {template.links.map((label) => (
            <div
              key={label}
              className={`py-2 px-3 text-center ${isModal ? "text-xs py-2.5" : isLarge ? "text-xs" : "text-[11px]"} font-semibold backdrop-blur-sm`}
              style={{
                backgroundColor: template.buttonBg || template.buttonColor,
                color: template.buttonTextColor,
                borderRadius,
                fontFamily: template.fontFamily,
                border: template.buttonBorder || "none",
              }}
            >
              {label}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   TEMPLATE PREVIEW MODAL
   ═══════════════════════════════════════════════════════════════ */

function TemplatePreviewModal({
  template,
  onClose,
}: {
  template: TemplateTheme;
  onClose: () => void;
}) {
  const isPro = template.plan === "pro";
  const audience = TEMPLATE_AUDIENCES[template.id] || "";

  const buttonShapeLabel =
    template.buttonShape === "pill"
      ? "Yuvarlak (Pill)"
      : template.buttonShape === "square"
        ? "Köşeli (Square)"
        : "Yuvarlatılmış (Rounded)";

  // Close on Escape
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    },
    [onClose]
  );

  useEffect(() => {
    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [handleKeyDown]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      onClick={onClose}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />

      {/* Modal */}
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 8 }}
        transition={{ duration: 0.25, ease: "easeOut" }}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white shadow-2xl"
      >
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-zinc-100 text-zinc-500 hover:bg-zinc-200 hover:text-zinc-700 transition-colors"
        >
          <IconX className="h-4 w-4" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2">
          {/* Left: Phone preview with template-tinted background */}
          <div
            className="flex items-center justify-center py-10 px-6 rounded-t-2xl md:rounded-l-2xl md:rounded-tr-none"
            style={{
              backgroundColor: template.bg,
              // Ensure enough contrast for the phone to stand out
              backgroundImage:
                template.bg === "#ffffff" || template.bg === "#fff1f2" || template.bg === "#faf7f2" || template.bg === "#f5f0e8"
                  ? `linear-gradient(135deg, ${template.bg} 0%, ${template.buttonColor}08 100%)`
                  : undefined,
            }}
          >
            <TemplatePhonePreview template={template} size="modal" />
          </div>

          {/* Right: Template details */}
          <div className="p-6 sm:p-8 flex flex-col">
            {/* Header */}
            <div className="mb-6">
              <div className="flex items-center gap-2.5 mb-2">
                <h2
                  className="text-2xl font-bold text-zinc-900"
                  style={{ fontFamily: template.fontFamily }}
                >
                  {template.name}
                </h2>
                <span
                  className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    isPro
                      ? "bg-brand-600 text-white"
                      : "bg-zinc-900 text-white"
                  }`}
                >
                  {isPro ? "Pro" : "Ücretsiz"}
                </span>
              </div>
              <p className="text-sm text-zinc-500">{template.description}</p>
            </div>

            {/* Template-specific details */}
            <div className="space-y-3 mb-6">
              <div className="flex items-start gap-3">
                <IconTypography className="h-4 w-4 text-zinc-400 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-sm font-medium text-zinc-700">Yazı Tipi</p>
                  <p className="text-sm text-zinc-500" style={{ fontFamily: template.fontFamily }}>
                    {template.fontFamily}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <IconPalette className="h-4 w-4 text-zinc-400 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-sm font-medium text-zinc-700">Renk Paleti</p>
                  <div className="flex items-center gap-1.5 mt-1">
                    <span
                      className="h-5 w-5 rounded-full ring-1 ring-black/10"
                      style={{ backgroundColor: template.bg }}
                    />
                    <span
                      className="h-5 w-5 rounded-full ring-1 ring-black/10"
                      style={{ backgroundColor: template.buttonColor }}
                    />
                    <span
                      className="h-5 w-5 rounded-full ring-1 ring-black/10"
                      style={{ backgroundColor: template.titleColor }}
                    />
                    <span
                      className="h-5 w-5 rounded-full ring-1 ring-black/10"
                      style={{ backgroundColor: template.textColor }}
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <IconPointer className="h-4 w-4 text-zinc-400 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-sm font-medium text-zinc-700">Buton Stili</p>
                  <p className="text-sm text-zinc-500">{buttonShapeLabel}</p>
                </div>
              </div>
            </div>

            {/* Audience */}
            {audience && (
              <p className="text-sm text-zinc-500 mb-6 pb-6 border-b border-zinc-100">
                {audience}
              </p>
            )}

            {/* CTA */}
            <div className="mt-auto">
              <Link href={`/sign-up?template=${template.id}`} className="block">
                <Button variant="primary" size="lg" className="w-full">
                  Bu Şablonu Kullan
                  <IconArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <p className="text-center text-sm text-zinc-500 mt-2.5">
                30 saniyede yayına al
              </p>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   TEMPLATE CARD
   ═══════════════════════════════════════════════════════════════ */

function TemplateCard({
  template,
  index,
  featured = false,
  onPreview,
}: {
  template: TemplateTheme;
  index: number;
  featured?: boolean;
  onPreview: (template: TemplateTheme) => void;
}) {
  return (
    <motion.div
      variants={fadeUp}
      custom={index}
      className={`group flex flex-col items-center ${featured ? "sm:col-span-2 xl:col-span-1" : ""}`}
    >
      <div className="relative">
        {/* Plan badge */}
        <div className="absolute top-3 right-3 z-20">
          <span
            className={`inline-block rounded-full px-3 py-1 text-xs font-semibold tracking-wide ${
              template.plan === "free"
                ? "bg-zinc-900 text-white"
                : "bg-brand-600 text-white"
            }`}
          >
            {template.plan === "free" ? "Ücretsiz" : "Pro"}
          </span>
        </div>

        {/* Phone mockup — clicking opens modal */}
        <div
          className="transition-transform duration-300 group-hover:-translate-y-1.5 cursor-pointer"
          onClick={() => onPreview(template)}
        >
          <TemplatePhonePreview
            template={template}
            size={featured ? "large" : "default"}
          />
        </div>

        {/* Hover overlay with buttons */}
        <div className="absolute inset-0 z-10 flex items-end justify-center pb-5 opacity-0 group-hover:opacity-100 md:transition-opacity md:duration-200 max-md:opacity-100 max-md:pointer-events-auto pointer-events-none group-hover:pointer-events-auto rounded-[28px] overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/15 to-transparent" />
          <div className="relative z-10 flex flex-col gap-2.5 w-full px-4">
            <Link
              href={`/sign-up?template=${template.id}`}
              className="block w-full"
            >
              <Button
                variant="accent"
                size="sm"
                className="text-xs shadow-lg w-full justify-center"
              >
                Bu Şablonu Kullan
                <IconArrowRight className="ml-1.5 h-3.5 w-3.5" />
              </Button>
            </Link>
            <button
              onClick={() => onPreview(template)}
              className="w-full"
            >
              <Button
                variant="secondary"
                size="sm"
                className="bg-white/95 hover:bg-white text-zinc-900 text-xs shadow-lg w-full justify-center pointer-events-none"
              >
                <IconEye className="mr-1.5 h-3.5 w-3.5" />
                Önizle
              </Button>
            </button>
          </div>
        </div>
      </div>

      {/* Template name & description */}
      <div className="mt-4 text-center">
        <h3 className="text-base font-bold text-zinc-900">{template.name}</h3>
        <p className="mt-1 text-sm text-zinc-500 leading-snug">
          {template.description}
        </p>
      </div>
    </motion.div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   HERO SECTION
   ═══════════════════════════════════════════════════════════════ */

function TemplatesHero() {
  return (
    <section className="relative pt-32 pb-12 sm:pt-40 sm:pb-16">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 text-center">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-zinc-50 px-3.5 py-1.5 text-sm text-zinc-600 mb-6">
            <IconLink className="h-3.5 w-3.5" />
            <span>Deep link teknolojisi dahil</span>
          </div>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.08 }}
          className="font-display text-[2.25rem] font-black tracking-tight text-zinc-900 leading-[1.1] sm:text-5xl"
        >
          30 saniyede yayında.
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.16 }}
          className="mx-auto mt-5 max-w-lg text-lg text-zinc-500 leading-relaxed"
        >
          Beğendiğin şablonu seç, bio linkini oluştur. Her tıklama doğru
          uygulamaya yönlendirilir.
        </motion.p>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════
   CATEGORY FILTER
   ═══════════════════════════════════════════════════════════════ */

function CategoryFilter({
  active,
  onChange,
}: {
  active: string;
  onChange: (id: string) => void;
}) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none -mx-4 px-4 sm:mx-0 sm:px-0 sm:flex-wrap sm:overflow-visible">
      {CATEGORIES.map((cat) => (
        <button
          key={cat.id}
          onClick={() => onChange(cat.id)}
          className={`rounded-full px-4 py-2 text-sm font-medium whitespace-nowrap transition-colors duration-150 border ${
            active === cat.id
              ? "bg-zinc-900 text-white border-zinc-900"
              : "bg-white text-zinc-600 border-zinc-200 hover:border-zinc-300 hover:text-zinc-900"
          }`}
        >
          {cat.label}
        </button>
      ))}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   EMPTY STATE
   ═══════════════════════════════════════════════════════════════ */

function EmptyState({ onReset }: { onReset: () => void }) {
  return (
    <div className="py-24 text-center">
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-zinc-100">
        <IconBolt className="h-5 w-5 text-zinc-400" />
      </div>
      <p className="text-zinc-900 font-medium text-lg">
        Bu kategoride henüz şablon yok
      </p>
      <p className="mt-2 text-sm text-zinc-500 max-w-xs mx-auto">
        Yeni şablonlar ekleniyor. Şimdilik diğer kategorilere göz atabilirsiniz.
      </p>
      <button
        onClick={onReset}
        className="mt-5 text-sm font-medium text-brand-600 hover:text-brand-700 transition-colors"
      >
        Tüm şablonları gör
      </button>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   CTA SECTION
   ═══════════════════════════════════════════════════════════════ */

function CtaSection() {
  const isSignedIn = useMarketingAuth();

  return (
    <section className="py-20 sm:py-24 border-t border-zinc-100">
      <div className="mx-auto max-w-2xl px-4 sm:px-6 text-center">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4 }}
        >
          <h2 className="font-display text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl">
            Hangi şablonu seçersen seç, deep link hazır.
          </h2>
          <p className="mx-auto mt-3 max-w-md text-base text-zinc-500">
            Tıklayanlar doğru uygulamaya yönlendirilir. Kayıp tıklama kalmaz.
          </p>
          <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
            <Link href={isSignedIn ? "/dashboard/appearance" : "/sign-up"}>
              <Button variant="primary" size="lg">
                {isSignedIn ? "Temaları keşfet" : "Ücretsiz başla"}
                <IconArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
            <Link href="/pricing">
              <Button
                variant="secondary"
                size="lg"
                className="border-zinc-200 text-zinc-700 hover:text-zinc-900 hover:border-zinc-300 bg-white hover:bg-zinc-50"
              >
                Fiyatları gör
              </Button>
            </Link>
          </div>
          <div className="mt-8 flex items-center justify-center gap-6 text-sm text-zinc-400">
            <span>3 ücretsiz şablon</span>
            <span className="h-3.5 w-px bg-zinc-200" />
            <span>Deep link dahil</span>
            <span className="h-3.5 w-px bg-zinc-200" />
            <span>Hemen başla</span>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════
   PAGE
   ═══════════════════════════════════════════════════════════════ */

export default function TemplatesPage() {
  const [activeCategory, setActiveCategory] = useState("tumu");
  const [previewTemplate, setPreviewTemplate] = useState<TemplateTheme | null>(null);

  const filtered =
    activeCategory === "tumu"
      ? TEMPLATES
      : TEMPLATES.filter((t) => t.category.includes(activeCategory));

  const iShowingAll = activeCategory === "tumu";

  return (
    <>
      <TemplatesHero />

      <section className="pb-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10">
            <CategoryFilter
              active={activeCategory}
              onChange={setActiveCategory}
            />
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeCategory}
              initial="hidden"
              animate="visible"
              variants={stagger}
              className="grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3"
            >
              {filtered.map((template, i) => (
                <TemplateCard
                  key={template.id}
                  template={template}
                  index={i}
                  featured={iShowingAll && i < 3}
                  onPreview={setPreviewTemplate}
                />
              ))}
            </motion.div>
          </AnimatePresence>

          {filtered.length === 0 && (
            <EmptyState onReset={() => setActiveCategory("tumu")} />
          )}
        </div>
      </section>

      <CtaSection />

      {/* Preview modal */}
      <AnimatePresence>
        {previewTemplate && (
          <TemplatePreviewModal
            template={previewTemplate}
            onClose={() => setPreviewTemplate(null)}
          />
        )}
      </AnimatePresence>
    </>
  );
}
