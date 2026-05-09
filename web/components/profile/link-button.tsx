"use client";

import { useMemo, useState, useEffect, useCallback } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import type { Link } from "@/lib/db/schema";
import { trackLinkClick } from "@/lib/analytics";
import { PLATFORMS } from "@/lib/platforms";
import { PLATFORM_TABLER_ICONS } from "@/lib/tabler-platform-icons";
import { getImageUrl, isOwnStorageUrl } from "@/lib/image-url";
import { detectInAppClient } from "@/components/deep-link/detect-inapp";
import { normalizeLayout } from "@/components/dashboard/sortable-link-card";

interface LinkButtonProps {
  link: Link;
  buttonClasses: string;
  buttonColor: string;
  buttonTextColor: string;
  borderColor?: string;
}

function fgIsLight(hex: string): boolean {
  const c = hex.replace("#", "");
  if (c.length < 6) return false;
  const r = parseInt(c.substring(0, 2), 16);
  const g = parseInt(c.substring(2, 4), 16);
  const b = parseInt(c.substring(4, 6), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 > 128;
}

/** Try to detect a known platform from the link URL and return its icon info */
function detectPlatformIcon(url: string): { id: string; iconUrl: string; rasterIcon?: boolean } | null {
  if (!url) return null;
  const lower = url.toLowerCase();
  for (const p of PLATFORMS) {
    if (p.baseUrl && lower.includes(new URL(p.baseUrl).hostname)) {
      return { id: p.id, iconUrl: p.iconUrl, rasterIcon: p.rasterIcon };
    }
  }
  const domainMap: Record<string, string> = {
    "facebook.com": "facebook",
    "fb.com": "facebook",
    "instagram.com": "instagram",
    "x.com": "x",
    "twitter.com": "x",
    "tiktok.com": "tiktok",
    "youtube.com": "youtube",
    "youtu.be": "youtube",
    "linkedin.com": "linkedin",
    "spotify.com": "spotify",
    "soundcloud.com": "soundcloud",
    "twitch.tv": "twitch",
    "github.com": "github",
    "t.me": "telegram",
    "wa.me": "whatsapp",
    "pinterest.com": "pinterest",
    "reddit.com": "reddit",
    "discord.com": "discord",
    "discord.gg": "discord",
    "snapchat.com": "snapchat",
    "threads.net": "threads",
    "kick.com": "kick",
    "bsky.app": "bluesky",
  };
  for (const [domain, platformId] of Object.entries(domainMap)) {
    if (lower.includes(domain)) {
      const found = PLATFORMS.find((p) => p.id === platformId);
      if (found) return { id: found.id, iconUrl: found.iconUrl, rasterIcon: found.rasterIcon };
    }
  }
  return null;
}

function ThumbnailImage({ src, alt, sizes, className }: { src: string; alt: string; sizes: string; className?: string }) {
  return isOwnStorageUrl(src) ? (
    <Image src={getImageUrl(src, 672)} alt={alt} fill className={className || "object-cover"} sizes={sizes} />
  ) : (
    /* eslint-disable-next-line @next/next/no-img-element */
    <img src={src} alt={alt} className={`absolute inset-0 w-full h-full ${className || "object-cover"}`} loading="lazy" />
  );
}

function PlatformIconEl({ icon, fg, size = 20, className }: { icon: { id: string; iconUrl: string; rasterIcon?: boolean }; fg: string; size?: number; className?: string }) {
  const TIcon = PLATFORM_TABLER_ICONS[icon.id];
  const lightFg = fgIsLight(fg);
  if (TIcon) return <TIcon size={size} stroke={1.5} color={fg} className={className || "flex-shrink-0"} />;
  return (
    <img
      src={icon.iconUrl}
      alt=""
      width={size}
      height={size}
      className={`flex-shrink-0${icon.rasterIcon ? " rounded" : ""} ${className || ""}`}
      loading="lazy"
      style={icon.rasterIcon ? { opacity: 0.95 } : lightFg ? { filter: "brightness(0) invert(1)", opacity: 0.9 } : { filter: "brightness(0)", opacity: 0.7 }}
    />
  );
}

export function LinkButton({
  link,
  buttonClasses,
  buttonColor,
  buttonTextColor,
  borderColor,
}: LinkButtonProps) {
  const href = `/go/${link.id}`;
  const [isInApp, setIsInApp] = useState(false);

  useEffect(() => {
    const result = detectInAppClient();
    setIsInApp(result.isInApp);
  }, []);

  const handleClick = useCallback(
    (e: React.MouseEvent) => {
      trackLinkClick(link.id, link.type || "link");
      if (isInApp) {
        e.preventDefault();
        window.location.href = href;
      }
    },
    [isInApp, href, link.id, link.type],
  );

  const meta = link.metadata as {
    size?: string;
    backgroundColor?: string;
    titleColor?: string;
    useProfileColor?: boolean;
  } | null | undefined;

  const layout = normalizeLayout(meta?.size);
  const usesThemeColor = meta?.useProfileColor !== false;
  const bg = usesThemeColor ? (borderColor ? "transparent" : buttonColor) : (meta?.backgroundColor ?? (borderColor ? "transparent" : buttonColor));
  const fg = usesThemeColor ? buttonTextColor : (meta?.titleColor ?? buttonTextColor);
  const hasCustomBg = !usesThemeColor && !!meta?.backgroundColor;
  const platformIcon = useMemo(() => detectPlatformIcon(link.url), [link.url]);
  const outlineBorder = borderColor ? { borderColor, borderWidth: "2px", borderStyle: "solid" as const } : {};
  const hasThumbnail = !!link.thumbnailUrl;

  const commonLinkProps = {
    href,
    target: (isInApp ? "_self" : "_blank") as "_self" | "_blank",
    rel: "noopener noreferrer" as const,
    onClick: handleClick,
  };

  // ── Vertical: tall portrait card, image top, title band below ──
  if (layout === "vertical") {
    return (
      <motion.a
        {...commonLinkProps}
        className="block w-full overflow-hidden rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
        style={{ backgroundColor: borderColor ? "transparent" : bg, ...outlineBorder }}
        whileHover={{ y: -2 }}
        transition={{ type: "spring", stiffness: 400, damping: 17 }}
      >
        <div className="relative w-full aspect-square">
          {hasThumbnail ? (
            <ThumbnailImage src={link.thumbnailUrl!} alt={link.title || ""} sizes="(max-width: 768px) 100vw, 336px" />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center" style={{ background: hasCustomBg ? meta?.backgroundColor : `${bg}20` }}>
              {platformIcon ? <PlatformIconEl icon={platformIcon} fg={fg} size={32} /> : (
                <svg className="h-10 w-10 opacity-20" viewBox="0 0 24 24" fill="none" stroke={fg} strokeWidth="1.5"><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><path d="m21 15-5-5L5 21" /></svg>
              )}
            </div>
          )}
        </div>
        <div className="px-4 py-3 text-sm font-semibold flex items-center gap-2" style={{ color: fg }}>
          {platformIcon && <PlatformIconEl icon={platformIcon} fg={fg} size={18} />}
          <span className="truncate">{link.title}</span>
        </div>
      </motion.a>
    );
  }

  // ── Vertical Overlay: tall card, image with title overlaid at bottom ──
  if (layout === "vertical-overlay") {
    return (
      <motion.a
        {...commonLinkProps}
        className="block w-full overflow-hidden rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
        style={{ backgroundColor: borderColor ? "transparent" : bg, ...outlineBorder }}
        whileHover={{ y: -2 }}
        transition={{ type: "spring", stiffness: 400, damping: 17 }}
      >
        <div className="relative w-full aspect-[4/5]">
          {hasThumbnail ? (
            <ThumbnailImage src={link.thumbnailUrl!} alt={link.title || ""} sizes="(max-width: 768px) 100vw, 336px" />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center" style={{ background: hasCustomBg ? meta?.backgroundColor : `${bg}20` }}>
              {platformIcon ? <PlatformIconEl icon={platformIcon} fg={fg} size={32} /> : (
                <svg className="h-10 w-10 opacity-20" viewBox="0 0 24 24" fill="none" stroke={fg} strokeWidth="1.5"><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><path d="m21 15-5-5L5 21" /></svg>
              )}
            </div>
          )}
          {!hasCustomBg && <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/70 to-transparent" />}
          <div
            className="absolute inset-x-0 bottom-0 px-4 py-3 text-sm font-semibold flex items-center gap-2"
            style={{ color: hasCustomBg ? fg : "#fff", textShadow: hasCustomBg ? undefined : "0 1px 4px rgba(0,0,0,0.5)" }}
          >
            {platformIcon && <PlatformIconEl icon={platformIcon} fg={hasCustomBg ? fg : "#fff"} size={20} className="flex-shrink-0 drop-shadow-md" />}
            <span className="truncate">{link.title}</span>
          </div>
        </div>
        {hasCustomBg && (
          <div className="px-4 py-3 text-sm font-semibold flex items-center gap-2 justify-center" style={{ color: fg, backgroundColor: meta?.backgroundColor }}>
            {platformIcon && <PlatformIconEl icon={platformIcon} fg={fg} size={20} />}
            <span>{link.title}</span>
          </div>
        )}
      </motion.a>
    );
  }

  // ── Landscape: wide 16:9 image on top, title band below ──
  if (layout === "landscape") {
    return (
      <motion.a
        {...commonLinkProps}
        className="block w-full overflow-hidden rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
        style={{ backgroundColor: borderColor ? "transparent" : bg, ...outlineBorder }}
        whileHover={{ y: -2 }}
        transition={{ type: "spring", stiffness: 400, damping: 17 }}
      >
        <div className="relative w-full aspect-video">
          {hasThumbnail ? (
            <ThumbnailImage src={link.thumbnailUrl!} alt={link.title || ""} sizes="(max-width: 768px) 100vw, 672px" />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center" style={{ background: hasCustomBg ? meta?.backgroundColor : `${bg}20` }}>
              {platformIcon ? <PlatformIconEl icon={platformIcon} fg={fg} size={32} /> : (
                <svg className="h-10 w-10 opacity-20" viewBox="0 0 24 24" fill="none" stroke={fg} strokeWidth="1.5"><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><path d="m21 15-5-5L5 21" /></svg>
              )}
            </div>
          )}
        </div>
        <div className="px-4 py-3 text-sm font-semibold flex items-center gap-2" style={{ color: fg }}>
          {platformIcon && <PlatformIconEl icon={platformIcon} fg={fg} size={18} />}
          <span className="truncate">{link.title}</span>
        </div>
      </motion.a>
    );
  }

  // ── Grid: small card (parent handles 2-col grid) ──
  if (layout === "grid") {
    return (
      <motion.a
        {...commonLinkProps}
        className="block w-full overflow-hidden rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
        style={{ backgroundColor: borderColor ? "transparent" : bg, ...outlineBorder }}
        whileHover={{ y: -2 }}
        transition={{ type: "spring", stiffness: 400, damping: 17 }}
      >
        <div className="relative w-full aspect-square">
          {hasThumbnail ? (
            <ThumbnailImage src={link.thumbnailUrl!} alt={link.title || ""} sizes="(max-width: 768px) 50vw, 336px" />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center" style={{ background: hasCustomBg ? meta?.backgroundColor : `${bg}20` }}>
              {platformIcon ? <PlatformIconEl icon={platformIcon} fg={fg} size={28} /> : (
                <svg className="h-8 w-8 opacity-20" viewBox="0 0 24 24" fill="none" stroke={fg} strokeWidth="1.5"><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><path d="m21 15-5-5L5 21" /></svg>
              )}
            </div>
          )}
        </div>
        <div className="px-3 py-2.5 text-xs font-semibold truncate" style={{ color: fg }}>
          {link.title}
        </div>
      </motion.a>
    );
  }

  // ── Horizontal (default): classic link button ──
  const hasLeftIcon = !!link.thumbnailUrl || !!platformIcon;
  return (
    <motion.a
      {...commonLinkProps}
      className={`w-full flex items-center gap-3 px-4 font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 py-4 text-sm ${buttonClasses}`}
      style={{
        backgroundColor: borderColor ? "transparent" : bg,
        color: fg,
        ...outlineBorder,
      }}
      whileHover={{ y: -3, scale: 1.015 }}
      whileTap={{ scale: 0.98 }}
      transition={{ type: "spring", stiffness: 400, damping: 20 }}
    >
      {link.thumbnailUrl ? (
        <div className="h-8 w-8 flex-shrink-0 rounded-md overflow-hidden">
          {isOwnStorageUrl(link.thumbnailUrl) ? (
            <Image src={getImageUrl(link.thumbnailUrl, 64)} alt="" width={32} height={32} className="w-full h-full object-cover" />
          ) : (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img src={getImageUrl(link.thumbnailUrl, 64)} alt="" className="w-full h-full object-cover" loading="lazy" />
          )}
        </div>
      ) : platformIcon ? (
        <PlatformIconEl icon={platformIcon} fg={fg} />
      ) : null}
      <span className="flex-1 text-center">{link.title}</span>
      {hasLeftIcon && <span className={`${link.thumbnailUrl ? "w-8" : "w-5"} flex-shrink-0`} />}
    </motion.a>
  );
}
