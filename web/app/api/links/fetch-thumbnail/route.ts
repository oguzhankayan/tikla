import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { checkRateLimit, apiRatelimit } from "@/lib/rate-limit";

// Extract thumbnail URL from known platforms without external dependencies
function extractThumbnail(url: string): string | null {
  try {
    const u = new URL(url);

    // YouTube
    if (
      u.hostname.includes("youtube.com") ||
      u.hostname.includes("youtu.be")
    ) {
      let videoId: string | null = null;
      if (u.hostname.includes("youtu.be")) {
        videoId = u.pathname.slice(1);
      } else {
        videoId = u.searchParams.get("v");
      }
      if (videoId) {
        return `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
      }
    }

    // Spotify
    if (u.hostname.includes("spotify.com")) {
      // We'll fetch the OG image from Spotify's page
      return null; // handled by OG fetch below
    }

    // SoundCloud - needs OG fetch
    if (u.hostname.includes("soundcloud.com")) {
      return null;
    }

    // Apple Music - needs OG fetch
    if (u.hostname.includes("music.apple.com")) {
      return null;
    }

    return null;
  } catch {
    return null;
  }
}

// Check if a URL points to a private/internal IP range
function isPrivateUrl(urlString: string): boolean {
  try {
    const u = new URL(urlString);
    const hostname = u.hostname.toLowerCase();

    if (!["http:", "https:"].includes(u.protocol)) return true;

    if (
      hostname === "localhost" ||
      hostname === "127.0.0.1" ||
      hostname === "::1" ||
      hostname === "[::1]" ||
      hostname === "0.0.0.0" ||
      hostname.endsWith(".local") ||
      hostname.endsWith(".internal")
    ) {
      return true;
    }

    const privateRanges = [
      /^127\./, /^10\./, /^192\.168\./, /^0\./,
      /^172\.(1[6-9]|2[0-9]|3[01])\./,
      /^169\.254\./, // Link-local / cloud metadata
      /^100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\./,
    ];
    for (const range of privateRanges) {
      if (range.test(hostname)) return true;
    }

    return false;
  } catch {
    return true;
  }
}

interface OgMeta {
  image: string | null;
  title: string | null;
  description: string | null;
  price: string | null;
}

// Extract a meta tag value from HTML by property or name
function extractMeta(html: string, attr: "property" | "name", value: string): string | null {
  // property/name before content
  const m1 = html.match(
    new RegExp(`<meta[^>]*${attr}=["']${value}["'][^>]*content=["']([^"']+)["']`, "i")
  );
  if (m1?.[1]) return m1[1];
  // content before property/name
  const m2 = html.match(
    new RegExp(`<meta[^>]*content=["']([^"']+)["'][^>]*${attr}=["']${value}["']`, "i")
  );
  return m2?.[1] ?? null;
}

// Fetch OG metadata from a URL (max 1 redirect)
async function fetchOgMeta(url: string, depth = 0): Promise<OgMeta> {
  const empty: OgMeta = { image: null, title: null, description: null, price: null };
  if (depth > 1) return empty;
  try {
    if (isPrivateUrl(url)) return empty;

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);

    const res = await fetch(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (compatible; TiklaBot/1.0; +https://tikla.to)",
        Accept: "text/html",
      },
      signal: controller.signal,
      redirect: "manual",
    });

    clearTimeout(timeout);

    // Handle redirects manually to prevent SSRF via redirect chains
    if ([301, 302, 303, 307, 308].includes(res.status)) {
      const location = res.headers.get("location");
      if (!location) return empty;
      const resolved = new URL(location, url).href;
      if (isPrivateUrl(resolved)) return empty;
      return fetchOgMeta(resolved, depth + 1);
    }

    if (!res.ok) return empty;

    // Read only first 50KB to find OG tags quickly
    const reader = res.body?.getReader();
    if (!reader) return empty;

    let html = "";
    const decoder = new TextDecoder();
    let bytesRead = 0;
    const maxBytes = 50 * 1024;

    while (bytesRead < maxBytes) {
      const { done, value } = await reader.read();
      if (done) break;
      html += decoder.decode(value, { stream: true });
      bytesRead += value.length;

      // Check if we've passed the </head> tag - no need to read body
      if (html.includes("</head>")) break;
    }

    reader.cancel();

    // Extract OG metadata
    const image =
      extractMeta(html, "property", "og:image") ??
      extractMeta(html, "name", "twitter:image");

    const title =
      extractMeta(html, "property", "og:title") ??
      extractMeta(html, "name", "twitter:title") ??
      html.match(/<title[^>]*>([^<]+)<\/title>/i)?.[1]?.trim() ?? null;

    const description =
      extractMeta(html, "property", "og:description") ??
      extractMeta(html, "name", "description");

    const price =
      extractMeta(html, "property", "product:price:amount") ??
      extractMeta(html, "property", "og:price:amount") ??
      extractMeta(html, "property", "product:price");

    return { image, title, description, price };
  } catch {
    return empty;
  }
}

// Clean up product titles from common e-commerce suffixes
function cleanProductTitle(title: string, url: string): string {
  try {
    const u = new URL(url);
    const host = u.hostname.toLowerCase();
    if (host.includes("trendyol.com") || host.includes("ty.gl")) {
      // Remove " - Fiyatı & Yorumları", " - Fiyatı, Yorumları", " Fiyatı, Yorumları" etc.
      return title.replace(/\s*[-–]\s*Fiyat[ıi].*$/i, "").replace(/\s*Fiyat[ıi].*$/i, "").trim();
    }
    if (host.includes("hepsiburada.com")) {
      // Remove " Fiyatı, Yorumları - Hepsiburada" etc.
      return title.replace(/\s*Fiyat[ıi].*$/i, "").replace(/\s*[-–]\s*Hepsiburada\s*$/i, "").trim();
    }
    if (host.includes("n11.com")) {
      return title.replace(/\s*[-–]\s*n11\.com\s*$/i, "").trim();
    }
    return title;
  } catch {
    return title;
  }
}

export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Oturum bulunamadı. Sayfayı yenileyip tekrar dene." }, { status: 401 });
    }

    const limited = await checkRateLimit(apiRatelimit, `thumbnail:${userId}`);
    if (limited) return limited;

    const { url } = await request.json();
    if (!url || typeof url !== "string") {
      return NextResponse.json({ error: "URL required" }, { status: 400 });
    }

    // Try direct extraction first (YouTube etc.)
    const directThumb = extractThumbnail(url);
    if (directThumb) {
      // Still fetch OG for title/description even if we have a direct thumbnail
      const og = await fetchOgMeta(url);
      return NextResponse.json({
        thumbnailUrl: directThumb,
        title: og.title ? cleanProductTitle(og.title, url) : null,
        description: og.description,
        price: og.price,
      });
    }

    // Fall back to OG metadata fetch
    const og = await fetchOgMeta(url);
    return NextResponse.json({
      thumbnailUrl: og.image,
      title: og.title ? cleanProductTitle(og.title, url) : null,
      description: og.description,
      price: og.price,
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch thumbnail" },
      { status: 500 }
    );
  }
}
