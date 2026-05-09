/**
 * Image URL helper — works with both R2 and legacy Cloudinary URLs.
 *
 * R2 images are stored with variants:
 *   base_sm.webp (64px)  — icons, small thumbnails
 *   base_md.webp (400px) — medium cards, blur backgrounds
 *   base_lg.webp (672px) — big cards, avatars, full-width
 *   base_original.webp   — original quality
 *
 * Legacy Cloudinary URLs get on-the-fly transforms (f_auto,q_auto,w_X).
 * These will keep working until all images are migrated.
 */

const R2_PUBLIC_URL = process.env.R2_PUBLIC_URL || process.env.NEXT_PUBLIC_R2_PUBLIC_URL || "";

type ImageSize = "sm" | "md" | "lg" | "original";

/** Pick the best variant for a given target width */
function sizeForWidth(width?: number): ImageSize {
  if (!width) return "lg";
  if (width <= 64) return "sm";
  if (width <= 400) return "md";
  return "lg";
}

/**
 * Rewrite old .r2.dev URLs to the current R2_PUBLIC_URL (custom domain).
 * DB may contain URLs like https://pub-xxx.r2.dev/... from before custom domain setup.
 * These .r2.dev URLs have broken SSL, so we rewrite them to the working domain.
 */
function rewriteR2Domain(url: string): string {
  if (!R2_PUBLIC_URL) return url;
  // Already on the correct domain
  if (url.startsWith(R2_PUBLIC_URL)) return url;
  // Rewrite .r2.dev URLs → custom domain
  const r2DevMatch = url.match(/^https?:\/\/[^/]+\.r2\.dev\/(.+)$/);
  if (r2DevMatch) return `${R2_PUBLIC_URL}/${r2DevMatch[1]}`;
  return url;
}

/** Returns true if the URL points to R2 storage */
function isR2Url(url: string): boolean {
  if (!url) return false;
  if (R2_PUBLIC_URL && url.startsWith(R2_PUBLIC_URL)) return true;
  // Match generic R2 domains + custom CDN domain + variant suffix pattern
  if (url.includes(".r2.dev") || url.includes(".r2.cloudflarestorage.com")) return true;
  if (url.includes("cdn.tikla.to")) return true;
  // Detect by variant suffix pattern (uploaded images always have _lg.webp etc.)
  if (/_(sm|md|lg|original)\.webp/.test(url)) return true;
  return false;
}

/** Returns true if the URL points to legacy Cloudinary */
function isCloudinaryUrl(url: string): boolean {
  return !!url && url.includes("res.cloudinary.com");
}

/**
 * Get the optimized image URL for a given width.
 * Drop-in replacement for `optimizeCloudinaryUrl`.
 *
 * - R2 URLs → appends variant suffix (_sm, _md, _lg)
 * - Cloudinary URLs → inserts on-the-fly transforms (backward compat)
 * - Other URLs → returned as-is
 */
export function getImageUrl(url: string, width?: number): string {
  if (!url) return url;

  if (isR2Url(url)) {
    const variant = sizeForWidth(width);
    // Rewrite old .r2.dev URLs to custom domain first
    const rewritten = rewriteR2Domain(url);
    // Strip existing variant suffix, then append the right one
    const base = rewritten.replace(/_(sm|md|lg|original)\.webp$/, "");
    return `${base}_${variant}.webp`;
  }

  if (isCloudinaryUrl(url)) {
    // Legacy: keep working with on-the-fly transforms
    if (/\/upload\/[a-z]_/.test(url)) return url; // already transformed
    const parts = width ? `f_auto,q_auto,w_${width}` : "f_auto,q_auto";
    return url.replace("/upload/", `/upload/${parts}/`);
  }

  // External URLs (YouTube thumbnails, etc.) — return as-is
  return url;
}

/**
 * Check if a URL is from our own storage (R2 or Cloudinary).
 * Used by components to decide whether to use next/image optimization.
 */
export function isOwnStorageUrl(url: string): boolean {
  return isR2Url(url) || isCloudinaryUrl(url);
}
