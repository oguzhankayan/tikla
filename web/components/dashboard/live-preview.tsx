"use client";

import { useState } from "react";
import Image from "next/image";
import type { Profile, Link as LinkType } from "@/lib/db/schema";
import { SocialIcons } from "@/components/profile/social-icons";
import { normalizeLayout } from "@/components/dashboard/sortable-link-card";
import { getImageUrl, isOwnStorageUrl } from "@/lib/image-url";

interface LivePreviewProps {
  user: {
    username: string;
    displayName: string | null;
    bio: string | null;
    avatarUrl: string | null;
    plan?: string;
    [key: string]: unknown;
  };
  profile: Profile | null;
  links: LinkType[];
  compact?: boolean;
}

/** Render an image using next/image for own storage, plain img for external URLs */
function PreviewImage({ src, alt, fill, width, height, sizes, className, style }: {
  src: string; alt: string; fill?: boolean; width?: number; height?: number;
  sizes?: string; className?: string; style?: React.CSSProperties;
}) {
  if (isOwnStorageUrl(src)) {
    const optimized = getImageUrl(src, fill ? 672 : (width || 400));
    return fill ? (
      <Image src={optimized} alt={alt} fill className={className} sizes={sizes} style={style} />
    ) : (
      <Image src={optimized} alt={alt} width={width!} height={height!} className={className} style={style} />
    );
  }
  // External URL — use plain img to avoid next/image domain restrictions
  return fill ? (
    /* eslint-disable-next-line @next/next/no-img-element */
    <img src={src} alt={alt} className={`absolute inset-0 w-full h-full ${className || "object-cover"}`} loading="lazy" style={style} />
  ) : (
    /* eslint-disable-next-line @next/next/no-img-element */
    <img src={src} alt={alt} width={width} height={height} className={className} loading="lazy" style={style} />
  );
}

function getButtonClasses(buttonShape: string | null, buttonStyle: string | null) {
  let shape = "rounded-xl";
  switch (buttonShape) {
    case "pill":   shape = "rounded-full"; break;
    case "square": shape = "rounded-none"; break;
  }
  let extra = "";
  if (buttonStyle === "outline") extra = " border-2";
  if (buttonStyle === "shadow") extra = " shadow-lg";
  return shape + extra;
}

function renderLink(
  link: LinkType,
  globalButtonClasses: string,
  globalButtonColor: string,
  globalButtonTextColor: string,
  isOutline: boolean,
  compact = false
) {
  const meta = link.metadata as {
    size?: string;
    backgroundColor?: string;
    titleColor?: string;
    useProfileColor?: boolean;
  } | null | undefined;

  const layout = normalizeLayout(meta?.size);
  const usesThemeColor = meta?.useProfileColor !== false;
  const bg = usesThemeColor ? (isOutline ? "transparent" : globalButtonColor) : (meta?.backgroundColor ?? (isOutline ? "transparent" : globalButtonColor));
  const fg = usesThemeColor ? (isOutline ? globalButtonColor : globalButtonTextColor) : (meta?.titleColor ?? (isOutline ? globalButtonColor : globalButtonTextColor));
  const hasCustomBg = !usesThemeColor && !!meta?.backgroundColor;
  const outlineBorder = isOutline ? { borderColor: fg, borderWidth: "2px", borderStyle: "solid" as const } : {};

  if (compact) {
    return (
      <div
        key={link.id}
        className={`w-full flex items-center justify-center gap-2 font-medium py-3 text-sm ${globalButtonClasses}`}
        style={{ background: isOutline ? "transparent" : bg, color: fg, ...outlineBorder }}
      >
        <span className="truncate">{link.title}</span>
      </div>
    );
  }

  // ── Vertical: tall portrait card, image fills top, title below ──
  if (layout === "vertical") {
    return (
      <div key={link.id} className="w-full overflow-hidden rounded-xl cursor-pointer transition-transform hover:scale-[1.01]"
        style={{ background: isOutline ? "transparent" : bg, ...outlineBorder }}>
        {link.thumbnailUrl ? (
          <div className="relative w-full aspect-square">
            <PreviewImage src={link.thumbnailUrl} alt="" fill className="object-cover" sizes="375px" />
          </div>
        ) : (
          <div className="w-full aspect-square flex items-center justify-center" style={{ background: hasCustomBg ? meta?.backgroundColor : `${bg}20` }}>
            <svg className="h-8 w-8 opacity-20" viewBox="0 0 24 24" fill="none" stroke={fg} strokeWidth="1.5"><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><path d="m21 15-5-5L5 21" /></svg>
          </div>
        )}
        <div className="px-3 py-2.5 text-xs font-semibold" style={{ color: fg }}>
          {link.title}
        </div>
      </div>
    );
  }

  // ── Vertical Overlay: tall card, image with title overlaid at bottom ──
  if (layout === "vertical-overlay") {
    return (
      <div key={link.id} className="w-full overflow-hidden rounded-xl cursor-pointer transition-transform hover:scale-[1.01]"
        style={{ background: isOutline ? "transparent" : bg, ...outlineBorder }}>
        <div className="relative w-full aspect-[4/5]">
          {link.thumbnailUrl ? (
            <PreviewImage src={link.thumbnailUrl} alt="" fill className="object-cover" sizes="375px" />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center" style={{ background: hasCustomBg ? meta?.backgroundColor : `${bg}20` }}>
              <svg className="h-8 w-8 opacity-20" viewBox="0 0 24 24" fill="none" stroke={fg} strokeWidth="1.5"><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><path d="m21 15-5-5L5 21" /></svg>
            </div>
          )}
          {!hasCustomBg && <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/70 to-transparent" />}
          <div className="absolute inset-x-0 bottom-0 px-3 py-2 text-xs font-semibold"
            style={{ color: hasCustomBg ? fg : "#fff", textShadow: hasCustomBg ? undefined : "0 1px 4px rgba(0,0,0,0.5)" }}>
            {link.title}
          </div>
        </div>
      </div>
    );
  }

  // ── Landscape: wide 16:9 image on top, title band below ──
  if (layout === "landscape") {
    return (
      <div key={link.id} className="w-full overflow-hidden rounded-xl cursor-pointer transition-transform hover:scale-[1.01]"
        style={{ background: isOutline ? "transparent" : bg, ...outlineBorder }}>
        {link.thumbnailUrl ? (
          <div className="relative w-full aspect-video">
            <PreviewImage src={link.thumbnailUrl} alt="" fill className="object-cover" sizes="375px" />
          </div>
        ) : (
          <div className="w-full aspect-video flex items-center justify-center" style={{ background: hasCustomBg ? meta?.backgroundColor : `${bg}20` }}>
            <svg className="h-8 w-8 opacity-20" viewBox="0 0 24 24" fill="none" stroke={fg} strokeWidth="1.5"><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><path d="m21 15-5-5L5 21" /></svg>
          </div>
        )}
        <div className="px-3 py-2.5 text-xs font-semibold" style={{ color: fg }}>
          {link.title}
        </div>
      </div>
    );
  }

  // ── Grid: small card (rendered at half-width by parent) ──
  if (layout === "grid") {
    return (
      <div key={link.id} className="w-full overflow-hidden rounded-xl cursor-pointer transition-transform hover:scale-[1.01]"
        style={{ background: isOutline ? "transparent" : bg, ...outlineBorder }}>
        {link.thumbnailUrl ? (
          <div className="relative w-full aspect-square">
            <PreviewImage src={link.thumbnailUrl} alt="" fill className="object-cover" sizes="180px" />
          </div>
        ) : (
          <div className="w-full aspect-square flex items-center justify-center" style={{ background: hasCustomBg ? meta?.backgroundColor : `${bg}20` }}>
            <svg className="h-6 w-6 opacity-20" viewBox="0 0 24 24" fill="none" stroke={fg} strokeWidth="1.5"><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><path d="m21 15-5-5L5 21" /></svg>
          </div>
        )}
        <div className="px-2 py-1.5 text-[10px] font-semibold truncate" style={{ color: fg }}>
          {link.title}
        </div>
      </div>
    );
  }

  // ── Horizontal (default): classic link button ──
  const showThumbIcon = !!link.thumbnailUrl;
  return (
    <div
      key={link.id}
      className={`w-full flex items-center gap-3 px-4 font-medium cursor-pointer transition-transform hover:scale-[1.01] py-3.5 text-sm ${globalButtonClasses}`}
      style={{ background: isOutline ? "transparent" : bg, color: fg, ...outlineBorder }}
    >
      {showThumbIcon && (
        <div className="h-6 w-6 flex-shrink-0 rounded-md overflow-hidden relative">
          <PreviewImage src={link.thumbnailUrl!} alt="" fill className="object-cover" sizes="24px" />
        </div>
      )}
      <span className="flex-1 text-center">{link.title}</span>
      {showThumbIcon && <span className="w-6 flex-shrink-0" />}
    </div>
  );
}

function renderContactForm(
  link: LinkType,
  globalButtonClasses: string,
  globalButtonColor: string,
  globalButtonTextColor: string,
  isOutline: boolean,
) {
  const meta = link.metadata as { description?: string } | null | undefined;
  const bg = isOutline ? "transparent" : globalButtonColor;
  const fg = isOutline ? globalButtonColor : globalButtonTextColor;

  return (
    <div
      key={link.id}
      className="w-full rounded-xl overflow-hidden"
      style={{
        background: isOutline ? "transparent" : bg,
        color: fg,
        borderColor: isOutline ? fg : undefined,
        borderWidth: isOutline ? "2px" : undefined,
        borderStyle: isOutline ? "solid" : undefined,
      }}
    >
      <div className="px-3 py-2.5">
        <p className="text-[10px] font-semibold flex items-center gap-1.5">
          <svg className="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect width="20" height="16" x="2" y="4" rx="2" />
            <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
          </svg>
          {link.title}
        </p>
        {meta?.description && <p className="text-[8px] opacity-50 mt-0.5">{meta.description}</p>}
        <div className="mt-2 space-y-1">
          <div className="h-4 rounded bg-black/10" />
          <div className="h-4 rounded bg-black/10" />
          <div className="h-6 rounded bg-black/10" />
        </div>
        <div
          className="mt-1.5 h-5 rounded text-center text-[8px] font-semibold leading-5"
          style={{ backgroundColor: fg, color: bg === "transparent" ? "#fff" : bg }}
        >
          Gönder
        </div>
      </div>
    </div>
  );
}

function renderEvent(
  link: LinkType,
  globalButtonClasses: string,
  globalButtonColor: string,
  globalButtonTextColor: string,
  isOutline: boolean,
) {
  const meta = link.metadata as { eventDate?: string; location?: string } | null | undefined;
  const eventDate = meta?.eventDate ? new Date(meta.eventDate) : null;
  const bg = isOutline ? "transparent" : globalButtonColor;
  const fg = isOutline ? globalButtonColor : globalButtonTextColor;

  return (
    <div key={link.id} className="w-full overflow-hidden rounded-xl">
      {link.thumbnailUrl && (
        <div className="relative w-full aspect-[16/9]">
          <PreviewImage src={link.thumbnailUrl} alt="" fill className="object-cover" sizes="375px" />
          <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/70 to-transparent" />
        </div>
      )}
      <div
        className="px-3 py-2.5 flex items-center gap-2.5"
        style={{
          background: isOutline ? "transparent" : bg,
          color: fg,
          borderColor: isOutline ? fg : undefined,
          borderWidth: isOutline && !link.thumbnailUrl ? "2px" : undefined,
          borderStyle: isOutline && !link.thumbnailUrl ? "solid" : undefined,
        }}
      >
        {eventDate && (
          <div className="flex flex-col items-center flex-shrink-0 opacity-80">
            <span className="text-[9px] font-bold uppercase">{eventDate.toLocaleDateString("tr-TR", { month: "short" })}</span>
            <span className="text-sm font-bold leading-tight">{eventDate.getDate()}</span>
          </div>
        )}
        <div className="flex-1 min-w-0">
          <p className="text-xs font-medium truncate">{link.title}</p>
          {meta?.location && <p className="text-[10px] opacity-60 truncate">{meta.location}</p>}
        </div>
      </div>
    </div>
  );
}

function renderMap(link: LinkType, globalButtonClasses: string) {
  const meta = link.metadata as { address?: string } | null | undefined;
  const addr = meta?.address || "";
  const embedUrl = addr
    ? `https://www.google.com/maps?q=${encodeURIComponent(addr)}&output=embed`
    : "";

  return (
    <div key={link.id} className="w-full overflow-hidden rounded-xl">
      {embedUrl && (
        <iframe
          src={embedUrl}
          className="w-full h-24 border-0 pointer-events-none"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      )}
      <div className="flex items-center gap-2 px-3 py-2">
        <svg className="h-3 w-3 text-red-400 flex-shrink-0" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />
        </svg>
        <span className="text-[10px] text-zinc-300 flex-1 truncate">{addr || link.title}</span>
      </div>
    </div>
  );
}

function renderMusicLink(
  link: LinkType,
  globalButtonClasses: string,
  globalButtonColor: string,
  globalButtonTextColor: string,
  isOutline: boolean,
) {
  const meta = link.metadata as { artist?: string; platformUrls?: Record<string, string> } | null | undefined;
  const bg = isOutline ? "transparent" : globalButtonColor;
  const fg = isOutline ? globalButtonColor : globalButtonTextColor;
  const platformLabels: Record<string, string> = {
    spotify: "Spotify", appleMusic: "Apple Music", youtubeMusic: "YouTube Music",
    deezer: "Deezer", tidal: "Tidal", amazonMusic: "Amazon Music", soundcloud: "SoundCloud",
  };
  const platformColors: Record<string, string> = {
    spotify: "#1DB954", appleMusic: "#FA2D48", youtubeMusic: "#FF0000",
    deezer: "#A238FF", tidal: "#000000", amazonMusic: "#25D1DA", soundcloud: "#FF5500",
  };
  const platforms = meta?.platformUrls ? Object.entries(meta.platformUrls) : [];

  return (
    <div key={link.id} className="w-full overflow-hidden rounded-xl">
      {link.thumbnailUrl && (
        <a
          href={platforms.length > 0 ? platforms[0][1] : "#"}
          target="_blank"
          rel="noopener noreferrer"
          className="block relative w-full aspect-square max-h-28 cursor-pointer"
        >
          <PreviewImage src={link.thumbnailUrl} alt="" fill className="object-cover" sizes="375px" />
          <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/70 to-transparent" />
        </a>
      )}
      <div
        className="px-3 py-2.5"
        style={{
          background: isOutline ? "transparent" : bg,
          color: fg,
          borderColor: isOutline ? fg : undefined,
          borderWidth: isOutline && !link.thumbnailUrl ? "2px" : undefined,
          borderStyle: isOutline && !link.thumbnailUrl ? "solid" : undefined,
        }}
      >
        <p className="text-xs font-semibold">{link.title}</p>
        {meta?.artist && <p className="text-[10px] opacity-60">{meta.artist}</p>}
        {platforms.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2">
            {platforms.map(([key]) => (
              <div
                key={key}
                className="rounded-full px-2 py-0.5 text-[8px] font-medium text-white"
                style={{ backgroundColor: platformColors[key] || "#555" }}
              >
                {platformLabels[key] || key}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function renderYouTube(
  link: LinkType,
  globalButtonClasses: string,
  globalButtonColor: string,
  globalButtonTextColor: string,
  isOutline: boolean,
) {
  const meta = link.metadata as { videoId?: string } | null;
  const thumb = meta?.videoId
    ? `https://img.youtube.com/vi/${meta.videoId}/hqdefault.jpg`
    : link.thumbnailUrl;
  const bg = isOutline ? "transparent" : globalButtonColor;
  const fg = isOutline ? globalButtonColor : globalButtonTextColor;

  return (
    <div key={link.id} className="w-full overflow-hidden rounded-xl">
      {thumb && (
        <div className="relative w-full aspect-video">
          <img src={thumb} alt="" className="absolute inset-0 w-full h-full object-cover" />
          <div className="absolute inset-0 bg-black/20" />
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="h-8 w-8 rounded-full bg-red-600 flex items-center justify-center">
              <svg className="h-3.5 w-3.5 text-white ml-0.5" viewBox="0 0 24 24" fill="currentColor">
                <path d="M8 5v14l11-7z" />
              </svg>
            </div>
          </div>
        </div>
      )}
      <div
        className="px-3 py-2 flex items-center justify-between gap-2"
        style={{
          background: isOutline ? "transparent" : bg,
          color: fg,
          borderColor: isOutline ? fg : undefined,
          borderWidth: isOutline && !thumb ? "2px" : undefined,
          borderStyle: isOutline && !thumb ? "solid" : undefined,
        }}
      >
        <span className="text-[10px] font-semibold truncate">{link.title || "YouTube Video"}</span>
        <span className="text-[8px] opacity-50 flex-shrink-0">YouTube&apos;da izle</span>
      </div>
    </div>
  );
}

function renderExclusiveContent(
  link: LinkType,
  buttonColor: string,
  buttonTextColor: string,
  textColor: string,
) {
  const meta = link.metadata as {
    description?: string;
    unlockButtonText?: string;
  } | null;
  const hasThumbnail = !!link.thumbnailUrl;

  return (
    <div key={link.id} className="w-full overflow-hidden rounded-xl border border-white/[0.08]" style={{ backgroundColor: `${buttonColor}10` }}>
      {/* Thumbnail with lock overlay */}
      <div className="relative w-full aspect-video">
        {hasThumbnail ? (
          <>
            <PreviewImage src={getImageUrl(link.thumbnailUrl!, 400)} alt="" fill className="object-cover" sizes="400px" />
            <div className="absolute inset-0 bg-black/50 backdrop-blur-[1px] flex items-center justify-center">
              <div className="h-8 w-8 rounded-full bg-white/15 flex items-center justify-center">
                <svg className="h-4 w-4 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
              </div>
            </div>
          </>
        ) : (
          <div className="absolute inset-0 flex items-center justify-center" style={{ backgroundColor: `${buttonColor}15` }}>
            <div className="h-8 w-8 rounded-full bg-white/10 flex items-center justify-center">
              <svg className="h-4 w-4" style={{ color: buttonColor }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
            </div>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-2.5">
        <p className="text-[10px] font-bold truncate" style={{ color: textColor }}>{link.title}</p>
        {meta?.description && (
          <p className="text-[8px] opacity-60 mt-0.5 line-clamp-1" style={{ color: textColor }}>{meta.description}</p>
        )}
        <div className="mt-1.5 flex items-center gap-1.5 rounded-md px-2 py-1" style={{ backgroundColor: `${buttonColor}20` }}>
          <svg className="h-2.5 w-2.5" style={{ color: buttonColor }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="2" y="4" width="20" height="16" rx="2" /><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
          </svg>
          <span className="text-[8px] font-semibold" style={{ color: buttonColor }}>
            {meta?.unlockButtonText || "İçeriği Aç"}
          </span>
        </div>
      </div>
    </div>
  );
}

function renderHeader(link: LinkType, textColor: string) {
  const meta = link.metadata as {
    alignment?: string;
    fontWeight?: number;
    titleColor?: string;
    useProfileColor?: boolean;
  } | null | undefined;

  const alignment = meta?.alignment ?? "center";
  const fontWeight = meta?.fontWeight ?? 600;
  const color = meta?.useProfileColor === false && meta?.titleColor ? meta.titleColor : textColor;

  const textAlignClass =
    alignment === "left" ? "text-left" :
    alignment === "right" ? "text-right" :
    "text-center";

  return (
    <div
      key={link.id}
      className={`w-full text-xs uppercase tracking-wide mt-3 mb-1 opacity-70 ${textAlignClass}`}
      style={{ color, fontWeight }}
    >
      {link.title}
    </div>
  );
}

/** Renders links with grid layout grouping — consecutive grid items go into a 2-col grid */
function LinksList({
  links,
  textColor,
  buttonClasses,
  buttonColor,
  buttonTextColor,
  isOutline,
}: {
  links: LinkType[];
  textColor: string;
  buttonClasses: string;
  buttonColor: string;
  buttonTextColor: string;
  isOutline: boolean;
}) {
  const elements: React.ReactNode[] = [];
  let gridBatch: LinkType[] = [];

  const flushGrid = () => {
    if (gridBatch.length === 0) return;
    elements.push(
      <div key={`grid-${gridBatch[0].id}`} className="grid grid-cols-2 gap-2">
        {gridBatch.map((gl) => renderLink(gl, buttonClasses, buttonColor, buttonTextColor, isOutline, false))}
      </div>
    );
    gridBatch = [];
  };

  for (const link of links) {
    const isGrid = link.type === "link" && normalizeLayout((link.metadata as { size?: string } | null)?.size) === "grid";
    if (isGrid) {
      gridBatch.push(link);
      continue;
    }
    flushGrid();
    if (link.type === "header") { elements.push(renderHeader(link, textColor)); continue; }
    if (link.type === "contact-form") { elements.push(renderContactForm(link, buttonClasses, buttonColor, buttonTextColor, isOutline)); continue; }
    if (link.type === "event") { elements.push(renderEvent(link, buttonClasses, buttonColor, buttonTextColor, isOutline)); continue; }
    if (link.type === "music-link") { elements.push(renderMusicLink(link, buttonClasses, buttonColor, buttonTextColor, isOutline)); continue; }
    if (link.type === "map") { elements.push(renderMap(link, buttonClasses)); continue; }
    if (link.type === "youtube") { elements.push(renderYouTube(link, buttonClasses, buttonColor, buttonTextColor, isOutline)); continue; }
    if (link.type === "exclusive-content") { elements.push(renderExclusiveContent(link, buttonColor, isOutline ? buttonColor : buttonTextColor, textColor)); continue; }
    if (link.type === "email-collect") {
      elements.push(
        <div key={link.id} className={`w-full flex items-center gap-2 overflow-hidden ${buttonClasses}`} style={{ backgroundColor: `${buttonColor}10`, borderColor: `${buttonColor}25`, borderWidth: "1px" }}>
          <div className="flex-1 flex items-center gap-1.5 px-2">
            <span className="text-[9px] opacity-40" style={{ color: textColor }}>✉</span>
            <span className="text-[9px] opacity-40" style={{ color: textColor }}>E-posta adresin</span>
          </div>
          <div className="px-2 py-1.5 text-[9px] font-semibold" style={{ backgroundColor: buttonColor, color: buttonTextColor }}>Abone Ol</div>
        </div>
      );
      continue;
    }
    elements.push(renderLink(link, buttonClasses, buttonColor, buttonTextColor, isOutline, false));
  }
  flushGrid();

  return <div className="flex flex-col gap-2.5">{elements}</div>;
}

function LinksTabs({
  links,
  textColor,
  buttonClasses,
  buttonColor,
  buttonTextColor,
  isOutline,
}: {
  links: LinkType[];
  textColor: string;
  buttonClasses: string;
  buttonColor: string;
  buttonTextColor: string;
  isOutline: boolean;
}) {
  const shopProducts = links.filter((l) => l.type === "shop-product");
  const nonShopLinks = links.filter((l) => l.type !== "shop-product");
  const hasShop = shopProducts.length > 0;
  const [tab, setTab] = useState<"links" | "shop">("links");

  return (
    <div className="w-full mt-2">
      {hasShop && (
        <div className="flex rounded-full p-0.5 mb-3" style={{ backgroundColor: `${buttonColor}20` }}>
          <button
            onClick={() => setTab("links")}
            className="flex-1 py-2 text-[10px] font-bold rounded-full transition-all"
            style={tab === "links" ? { backgroundColor: buttonColor, color: buttonTextColor } : { color: textColor, opacity: 0.6 }}
          >
            Linkler
          </button>
          <button
            onClick={() => setTab("shop")}
            className="flex-1 py-2 text-[10px] font-bold rounded-full transition-all flex items-center justify-center gap-1"
            style={tab === "shop" ? { backgroundColor: buttonColor, color: buttonTextColor } : { color: textColor, opacity: 0.6 }}
          >
            <svg className="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" /><line x1="3" y1="6" x2="21" y2="6" /><path d="M16 10a4 4 0 01-8 0" /></svg>
            Shop
          </button>
        </div>
      )}

      {/* Links tab */}
      {(tab === "links" || !hasShop) && (
        <LinksList
          links={nonShopLinks}
          textColor={textColor}
          buttonClasses={buttonClasses}
          buttonColor={buttonColor}
          buttonTextColor={buttonTextColor}
          isOutline={isOutline}
        />
      )}

      {/* Shop tab */}
      {tab === "shop" && hasShop && (
        <div className="grid grid-cols-2 gap-2">
          {shopProducts.map((product) => {
            const meta = product.metadata as { price?: string; currency?: string } | null;
            const sym = meta?.currency === "USD" ? "$" : meta?.currency === "EUR" ? "€" : "₺";
            return (
              <div
                key={product.id}
                className="overflow-hidden rounded-xl"
                style={{
                  background: isOutline ? "transparent" : buttonColor,
                  borderColor: isOutline ? buttonColor : undefined,
                  borderWidth: isOutline ? "2px" : undefined,
                  borderStyle: isOutline ? "solid" : undefined,
                }}
              >
                {product.thumbnailUrl && (
                  <div className="relative w-full aspect-square">
                    <PreviewImage src={product.thumbnailUrl} alt="" fill className="object-cover" sizes="180px" />
                  </div>
                )}
                <div className="px-2 py-1.5">
                  <p className="text-[9px] font-semibold truncate" style={{ color: isOutline ? buttonColor : buttonTextColor }}>{product.title}</p>
                  {meta?.price && (
                    <p className="text-[8px] font-bold" style={{ color: isOutline ? buttonColor : buttonTextColor, opacity: 0.7 }}>{sym}{meta.price}</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function LivePreview({ user, profile, links, compact = false }: LivePreviewProps) {
  const backgroundColor = profile?.backgroundColor || "#ffffff";
  const wallpaperStyle = (profile?.wallpaperStyle as string) || "fill";
  const gradientStartColor = (profile?.gradientStartColor as string) || backgroundColor;
  const gradientEndColor = (profile?.gradientEndColor as string) || backgroundColor;
  const gradientDirection = (profile?.gradientDirection as string) || "to bottom";
  const textColor = profile?.textColor || "#111827";
  const titleColor = profile?.titleColor || "#ffffff";
  const fontFamily = profile?.fontFamily || "Sora";
  // Handle backwards compatibility: buttonStyle may contain shape values
  const shapeValues = ["rounded", "pill", "square"];
  const rawButtonStyle = profile?.buttonStyle || "fill";
  const rawButtonShape = (profile?.buttonShape as string) || null;
  const buttonStyle = shapeValues.includes(rawButtonStyle) ? "fill" : rawButtonStyle;
  const buttonShape = rawButtonShape || (shapeValues.includes(rawButtonStyle) ? rawButtonStyle : "rounded");
  const buttonColor = profile?.buttonColor || "#6c47ff";
  const buttonTextColor = profile?.buttonTextColor || "#ffffff";
  const headerLayout = (profile?.headerLayout as string) || "classic";
  const titleSize = (profile?.titleSize as string) || "small";
  const showBranding = profile?.showBranding ?? true;
  const socialIcons = profile?.socialIcons || [];

  const backgroundImage = (profile?.backgroundImage as string) || null;
  const isBlurWallpaper = wallpaperStyle === "blur" && user.avatarUrl;
  let backgroundStyle: React.CSSProperties = { backgroundColor };
  if (wallpaperStyle === "gradient") {
    backgroundStyle = {
      background: `linear-gradient(${gradientDirection}, ${gradientStartColor}, ${gradientEndColor})`,
    };
  } else if (isBlurWallpaper) {
    backgroundStyle = { backgroundColor, position: "relative" as const, overflow: "hidden" as const };
  } else if (profile?.backgroundGradient) {
    backgroundStyle = { background: profile.backgroundGradient };
  }

  const buttonClasses = getButtonClasses(buttonShape, buttonStyle);
  const isOutline = buttonStyle === "outline";
  const displayName = user.displayName || `@${user.username}`;
  const isPaid = user.plan && user.plan !== "free";
  const hasProfileVideo = !!profile?.profileVideoUrl;
  const isHero = headerLayout === "hero";
  const titleFontSize = titleSize === "large" ? "text-xl" : "text-base";

  if (compact) {
    return (
      <div
        className="rounded-xl overflow-hidden"
        style={{ ...backgroundStyle, color: textColor, fontFamily: `'${fontFamily}', sans-serif` }}
      >
        <div className="px-4 py-4 flex flex-col items-center gap-2">
          {links.slice(0, 5).map((link) => {
            if (link.type === "header") return renderHeader(link, textColor);
            return renderLink(link, buttonClasses, buttonColor, buttonTextColor, isOutline, true);
          })}
          {links.length === 0 && (
            <p className="text-xs text-center opacity-40" style={{ color: textColor }}>
              Henüz bağlantı yok
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center min-h-full py-8">
      <div className="relative w-[375px] max-w-full">
        <div className="rounded-[2.5rem] border-[6px] border-zinc-800 bg-zinc-800 shadow-2xl shadow-black/50 overflow-hidden">
          {/* Notch */}
          <div className="relative z-10 flex justify-center pt-2 pb-1">
            <div className="h-6 w-32 rounded-full bg-zinc-900" />
          </div>

          {/* Page content */}
          <div
            className="relative min-h-[640px] max-h-[700px] overflow-y-auto flex flex-col items-center"
            style={{ ...backgroundStyle, color: textColor, fontFamily: `'${fontFamily}', sans-serif`, transition: "background 0.4s ease, color 0.3s ease" }}
          >
            {/* Background image layer */}
            {backgroundImage && (
              <div
                className="absolute inset-0 z-0"
                style={{
                  backgroundImage: `url(${getImageUrl(backgroundImage, 672)})`,
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                  opacity: 0.35,
                  filter: "blur(1px)",
                }}
              />
            )}
            {backgroundImage && !isBlurWallpaper && (
              <div
                className="absolute inset-0 z-0"
                style={{
                  ...(wallpaperStyle === "gradient"
                    ? { background: `linear-gradient(${gradientDirection}, ${gradientStartColor}, ${gradientEndColor})` }
                    : { backgroundColor }),
                  opacity: 0.7,
                }}
              />
            )}
            <div className="relative z-10 w-full max-w-md mx-auto px-5 py-6 flex flex-col items-center gap-3">
              {/* Hero Layout */}
              {isHero && (user.avatarUrl || hasProfileVideo) ? (
                <>
                  <div className="relative w-[calc(100%+2.5rem)] -mx-5 -mt-6">
                    {hasProfileVideo ? (
                      <video
                        src={profile!.profileVideoUrl!}
                        autoPlay
                        loop
                        muted
                        playsInline
                        className="w-full aspect-square object-cover block"
                        style={{
                          maskImage: "linear-gradient(to bottom, black 35%, transparent 100%)",
                          WebkitMaskImage: "linear-gradient(to bottom, black 35%, transparent 100%)",
                        }}
                      />
                    ) : (
                      <div className="relative w-full aspect-square">
                        <PreviewImage
                          src={user.avatarUrl!}
                          alt={displayName}
                          fill
                          className="object-cover"
                          sizes="375px"
                          style={{
                            maskImage: "linear-gradient(to bottom, black 35%, transparent 100%)",
                            WebkitMaskImage: "linear-gradient(to bottom, black 35%, transparent 100%)",
                          }}
                        />
                      </div>
                    )}
                    <div className="absolute inset-x-0 bottom-0 px-4 pb-1 flex flex-col items-center text-center">
                      <h1 className={`${titleFontSize} font-bold flex items-center gap-1`} style={{ color: titleColor }}>
                        {displayName}
                        {isPaid && (
                          <svg className="h-4 w-4 flex-shrink-0" viewBox="0 0 24 24" fill="none">
                            <circle cx="12" cy="12" r="10" fill="#3b82f6" />
                            <path d="M8.5 12.5l2 2 5-5" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        )}
                      </h1>
                    </div>
                  </div>
                  {user.bio && (
                    <p className="text-sm text-center max-w-xs" style={{ color: textColor }}>
                      {user.bio.length <= 150 ? user.bio : `${user.bio.slice(0, 150)}...`}
                    </p>
                  )}
                </>
              ) : (
                <>
                  {/* Classic Avatar */}
                  <div className="relative">
                    {hasProfileVideo ? (
                      <video
                        src={profile!.profileVideoUrl!}
                        autoPlay
                        loop
                        muted
                        playsInline
                        className="w-20 h-20 rounded-full object-cover border-2 border-white/20 shadow-md"
                      />
                    ) : user.avatarUrl ? (
                      <PreviewImage
                        src={user.avatarUrl}
                        alt={displayName}
                        width={80}
                        height={80}
                        className="w-20 h-20 rounded-full object-cover border-2 border-white/20 shadow-md"
                      />
                    ) : (
                      <div className="w-20 h-20 rounded-full bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center text-white text-2xl font-bold">
                        {(user.displayName?.[0] || user.username?.[0] || "?").toUpperCase()}
                      </div>
                    )}
                  </div>

                  {/* Display Name */}
                  <h1 className={`${titleFontSize} font-bold text-center flex items-center justify-center gap-1`} style={{ color: titleColor }}>
                    {displayName}
                    {isPaid && (
                      <svg className="h-4 w-4 flex-shrink-0" viewBox="0 0 24 24" fill="none">
                        <circle cx="12" cy="12" r="10" fill="#3b82f6" />
                        <path d="M8.5 12.5l2 2 5-5" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    )}
                  </h1>

                  {/* Bio */}
                  {user.bio && (
                    <p className="text-sm text-center max-w-xs" style={{ color: textColor }}>
                      {user.bio.length <= 150 ? user.bio : `${user.bio.slice(0, 150)}...`}
                    </p>
                  )}
                </>
              )}

              {/* Social Icons */}
              {socialIcons.length > 0 && (
                <div className="py-1">
                  <SocialIcons icons={socialIcons} size="sm" bgColor={backgroundColor} />
                </div>
              )}

              {/* Links + Shop tabs */}
              <LinksTabs
                links={links}
                textColor={textColor}
                buttonClasses={buttonClasses}
                buttonColor={buttonColor}
                buttonTextColor={buttonTextColor}
                isOutline={isOutline}
              />

              {/* Branding */}
              {showBranding && (
                <div className="mt-6 text-xs opacity-40" style={{ color: textColor }}>Powered by Tıkla</div>
              )}
            </div>
          </div>

          {/* Bottom bar */}
          <div className="flex justify-center py-2 bg-inherit" style={backgroundStyle}>
            <div className="h-1 w-32 rounded-full bg-current opacity-20" style={{ color: textColor }} />
          </div>
        </div>
      </div>
    </div>
  );
}
