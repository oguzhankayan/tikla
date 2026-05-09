/**
 * URL validation for /go/url route to prevent open redirect attacks.
 */

const ALLOWED_DOMAINS = [
  // Social
  "instagram.com",
  "snapchat.com",
  "facebook.com",
  "fb.com",
  "x.com",
  "twitter.com",
  "tiktok.com",
  "youtube.com",
  "youtu.be",
  "pinterest.com",
  "pin.it",
  "reddit.com",
  "tumblr.com",
  "discord.com",
  "discord.gg",
  "threads.net",
  "bsky.app",
  "vk.com",
  // Business
  "linkedin.com",
  "t.me",
  "telegram.me",
  "wa.me",
  "whatsapp.com",
  "github.com",
  "behance.net",
  "zoom.us",
  "notion.so",
  "slack.com",
  "join.skype.com",
  "skype.com",
  // Music
  "spotify.com",
  "open.spotify.com",
  "soundcloud.com",
  "music.apple.com",
  "itunes.apple.com",
  "music.youtube.com",
  "deezer.com",
  "deezer.page.link",
  "tidal.com",
  "bandcamp.com",
  "audiomack.com",
  "music.amazon.com",
  // Entertainment
  "steamcommunity.com",
  "store.steampowered.com",
  "twitch.tv",
  "kick.com",
  "crunchyroll.com",
  "myanimelist.net",
  "xbox.com",
  "playstation.com",
  // Lifestyle
  "etsy.com",
  "depop.com",
  "tripadvisor.com",
  "yelp.com",
  "goodreads.com",
  "strava.com",
  "alltrails.com",
  // Turkish e-commerce
  "trendyol.com",
  "ty.gl",
  "m.trendyol.com",
  "hepsiburada.com",
  "amazon.com.tr",
  "amzn.to",
  "amzn.eu",
  "n11.com",
  "gittigidiyor.com",
  "ciceksepeti.com",
  "boyner.com.tr",
  "lcw.com",
  "lcwaikiki.com",
  "sahibinden.com",
  // Turkish services
  "getir.com",
  "yemeksepeti.com",
  "bitaksi.com",
  // Other
  "linktr.ee",
  "beacons.ai",
  "tikla.to",
];

const BLOCKED_SCHEMES = ["javascript:", "data:", "file:", "vbscript:"];

const INTERNAL_IP_PATTERNS = [
  /^127\./,
  /^10\./,
  /^172\.(1[6-9]|2\d|3[01])\./,
  /^192\.168\./,
  /^0\./,
  /^::1$/,
  /^fc00:/i,
  /^fe80:/i,
];

/**
 * Validates a URL against the allowed domain whitelist.
 * Returns the validated URL string or null if blocked.
 */
export function validateRedirectUrl(rawUrl: string): string | null {
  // Block dangerous schemes
  const lowerUrl = rawUrl.trim().toLowerCase();
  for (const scheme of BLOCKED_SCHEMES) {
    if (lowerUrl.startsWith(scheme)) return null;
  }

  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return null;
  }

  // Only allow http/https
  if (!["http:", "https:"].includes(parsed.protocol)) {
    return null;
  }

  // Block localhost
  if (parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1" || parsed.hostname === "::1") {
    return null;
  }

  // Block internal IPs
  for (const pattern of INTERNAL_IP_PATTERNS) {
    if (pattern.test(parsed.hostname)) {
      return null;
    }
  }

  // Check against domain whitelist (allow subdomains)
  const hostname = parsed.hostname.toLowerCase();
  const isAllowed = ALLOWED_DOMAINS.some((domain) => {
    return hostname === domain || hostname.endsWith(`.${domain}`);
  });

  if (!isAllowed) {
    return null;
  }

  return parsed.toString();
}
