export interface Platform {
  id: string;
  name: string;
  category: PlatformCategory;
  color: string;
  iconUrl: string;
  baseUrl?: string; // e.g. "https://instagram.com/" so we can append the handle
  placeholder?: string; // e.g. "kullaniciadi"
  rasterIcon?: boolean; // true for PNG/JPEG logos that should not have CSS filters applied
}

export type PlatformCategory =
  | "social"
  | "business"
  | "music"
  | "entertainment"
  | "lifestyle"
  | "ecommerce"
  | "others";

export const CATEGORY_LABELS: Record<PlatformCategory, string> = {
  social: "SOCIAL",
  business: "BUSINESS",
  music: "MUSIC",
  entertainment: "ENTERTAINMENT",
  lifestyle: "LIFESTYLE",
  ecommerce: "E-TİCARET",
  others: "OTHERS",
};

function si(slug: string, color: string) {
  return `https://cdn.simpleicons.org/${slug}/${color.replace("#", "")}`;
}

/** SVG data URL helper for icons removed from the Simple Icons CDN */
function svg(path: string, color: string) {
  return `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="${color}"><path d="${path}"/></svg>`)}`;
}

// SVG paths for platforms missing from cdn.simpleicons.org
const _linkedin = "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z";
const _skype = "M12.069 18.874c-4.023 0-5.82-1.979-5.82-3.464 0-.765.561-1.296 1.333-1.296 1.723 0 1.273 2.477 4.487 2.477 1.641 0 2.55-.895 2.55-1.811 0-.551-.269-1.16-1.354-1.429l-3.576-.895c-2.88-.724-3.403-2.286-3.403-3.751 0-3.047 2.861-4.191 5.549-4.191 2.471 0 5.393 1.373 5.393 3.199 0 .784-.688 1.24-1.453 1.24-1.469 0-1.198-2.037-4.164-2.037-1.469 0-2.292.664-2.292 1.617s1.153 1.258 2.157 1.487l2.637.587c2.891.649 3.624 2.346 3.624 3.944 0 2.476-1.902 4.324-5.722 4.324m11.084-4.882l-.029.135-.044-.24c.015.045.044.074.059.12.12-.675.181-1.363.181-2.052 0-1.529-.301-3.012-.898-4.42-.569-1.348-1.395-2.562-2.427-3.596-1.049-1.033-2.247-1.856-3.595-2.426-1.318-.631-2.801-.93-4.328-.93-.72 0-1.444.07-2.143.204l.119.06-.239-.033.119-.025C8.91.274 7.829 0 6.731 0c-1.789 0-3.47.698-4.736 1.967C.729 3.235.032 4.923.032 6.716c0 1.143.292 2.265.844 3.258l.02-.124.041.239-.06-.115c-.114.645-.172 1.299-.172 1.955 0 1.53.3 3.017.884 4.416.568 1.362 1.378 2.576 2.427 3.609 1.034 1.05 2.247 1.857 3.595 2.442 1.394.6 2.877.898 4.404.898.659 0 1.334-.06 1.977-.179l-.119-.062.24.046-.135.03c1.002.569 2.126.871 3.294.871 1.783 0 3.459-.69 4.733-1.963 1.259-1.259 1.962-2.951 1.962-4.749 0-1.138-.299-2.262-.853-3.266";
const _slack = "M5.042 15.165a2.528 2.528 0 0 1-2.52 2.523A2.528 2.528 0 0 1 0 15.165a2.527 2.527 0 0 1 2.522-2.52h2.52v2.52zM6.313 15.165a2.527 2.527 0 0 1 2.521-2.52 2.527 2.527 0 0 1 2.521 2.52v6.313A2.528 2.528 0 0 1 8.834 24a2.528 2.528 0 0 1-2.521-2.522v-6.313zM8.834 5.042a2.528 2.528 0 0 1-2.521-2.52A2.528 2.528 0 0 1 8.834 0a2.528 2.528 0 0 1 2.521 2.522v2.52H8.834zM8.834 6.313a2.528 2.528 0 0 1 2.521 2.521 2.528 2.528 0 0 1-2.521 2.521H2.522A2.528 2.528 0 0 1 0 8.834a2.528 2.528 0 0 1 2.522-2.521h6.312zM18.956 8.834a2.528 2.528 0 0 1 2.522-2.521A2.528 2.528 0 0 1 24 8.834a2.528 2.528 0 0 1-2.522 2.521h-2.522V8.834zM17.688 8.834a2.528 2.528 0 0 1-2.523 2.521 2.527 2.527 0 0 1-2.52-2.521V2.522A2.527 2.527 0 0 1 15.165 0a2.528 2.528 0 0 1 2.523 2.522v6.312zM15.165 18.956a2.528 2.528 0 0 1 2.523 2.522A2.528 2.528 0 0 1 15.165 24a2.527 2.527 0 0 1-2.52-2.522v-2.522h2.52zM15.165 17.688a2.527 2.527 0 0 1-2.52-2.523 2.526 2.526 0 0 1 2.52-2.52h6.313A2.527 2.527 0 0 1 24 15.165a2.528 2.528 0 0 1-2.522 2.523h-6.313z";
const _xbox = "M4.102 21.033C6.211 22.881 8.977 24 12 24c3.026 0 5.789-1.119 7.902-2.967 1.877-1.912-4.316-8.709-7.902-11.417-3.582 2.708-9.779 9.505-7.898 11.417zm11.16-14.406c2.5 2.961 7.484 10.313 6.076 12.912C23.002 17.48 24 14.861 24 12.004c0-3.34-1.365-6.362-3.57-8.536 0 0-.027-.022-.082-.042-.063-.022-.152-.045-.281-.045-.592 0-1.985.434-4.805 3.246zM3.654 3.426c-.057.02-.082.041-.086.042C1.365 5.642 0 8.664 0 12.004c0 2.854.998 5.473 2.661 7.533-1.401-2.605 3.579-9.951 6.08-12.91-2.82-2.813-4.216-3.245-4.806-3.245-.131 0-.223.021-.281.046v-.002zM12 3.551S9.055 1.828 6.755 1.746c-.903-.033-1.454.295-1.521.339C7.379.646 9.659 0 11.984 0H12c2.334 0 4.605.646 6.766 2.085-.068-.046-.615-.372-1.52-.339C14.946 1.828 12 3.545 12 3.545v.006z";
const _amazonmusic = "M14.8454 9.4083c-1.3907 1.0194-3.405 1.563-5.1424 1.563a9.333 9.333 0 0 1-6.2768-2.3835c-.1313-.117-.0143-.277.1415-.1846a12.693 12.693 0 0 0 6.285 1.6574c1.5384 0 3.2348-.318 4.7917-.9764.2359-.0985.4328.1538.203.324h-.002zm.5784-.6564c-.1784-.2257-1.1753-.1087-1.6225-.0554-.1374.0164-.158-.1026-.0349-.1867.796-.5558 2.0984-.3958 2.2502-.2092.1539.1867-.041 1.4872-.7856 2.1087-.1149.0964-.2236.0451-.1723-.082.1682-.4165.5436-1.3498.3651-1.5754z";
// Turkish platform SVG paths

export const PLATFORMS: Platform[] = [
  // ─── SOCIAL (17) ───
  { id: "instagram", name: "Instagram", category: "social", color: "#E4405F", iconUrl: si("instagram", "#E4405F"), baseUrl: "https://instagram.com/", placeholder: "kullaniciadi" },
  { id: "snapchat", name: "Snapchat", category: "social", color: "#FFFC00", iconUrl: si("snapchat", "#FFFC00"), baseUrl: "https://snapchat.com/add/", placeholder: "kullaniciadi" },
  { id: "facebook", name: "Facebook", category: "social", color: "#0866FF", iconUrl: si("facebook", "#0866FF"), baseUrl: "https://facebook.com/", placeholder: "kullaniciadi" },
  { id: "x", name: "X (Twitter)", category: "social", color: "#ffffff", iconUrl: si("x", "#ffffff"), baseUrl: "https://x.com/", placeholder: "kullaniciadi" },
  { id: "tiktok", name: "TikTok", category: "social", color: "#000000", iconUrl: si("tiktok", "#ff0050"), baseUrl: "https://tiktok.com/@", placeholder: "kullaniciadi" },
  { id: "youtube", name: "YouTube", category: "social", color: "#FF0000", iconUrl: si("youtube", "#FF0000"), baseUrl: "https://youtube.com/@", placeholder: "kanal" },
  { id: "pinterest", name: "Pinterest", category: "social", color: "#BD081C", iconUrl: si("pinterest", "#BD081C"), baseUrl: "https://pinterest.com/", placeholder: "kullaniciadi" },
  { id: "reddit", name: "Reddit", category: "social", color: "#FF4500", iconUrl: si("reddit", "#FF4500"), baseUrl: "https://reddit.com/user/", placeholder: "kullaniciadi" },
  { id: "tumblr", name: "Tumblr", category: "social", color: "#36465D", iconUrl: si("tumblr", "#36465D"), baseUrl: "https://tumblr.com/", placeholder: "blog-adi" },
  { id: "discord", name: "Discord", category: "social", color: "#5865F2", iconUrl: si("discord", "#5865F2"), placeholder: "davet linki veya kullanıcı adı" },
  { id: "threads", name: "Threads", category: "social", color: "#ffffff", iconUrl: si("threads", "#ffffff"), baseUrl: "https://threads.net/@", placeholder: "kullaniciadi" },
  { id: "bluesky", name: "Bluesky", category: "social", color: "#0085FF", iconUrl: si("bluesky", "#0085FF"), baseUrl: "https://bsky.app/profile/", placeholder: "kullaniciadi.bsky.social" },
  { id: "mastodon", name: "Mastodon", category: "social", color: "#6364FF", iconUrl: si("mastodon", "#6364FF"), placeholder: "kullaniciadi@sunucu" },
  { id: "vk", name: "VK", category: "social", color: "#0077FF", iconUrl: si("vk", "#0077FF"), baseUrl: "https://vk.com/", placeholder: "kullaniciadi" },

  // ─── BUSINESS (9) ───
  { id: "linkedin", name: "LinkedIn", category: "business", color: "#0A66C2", iconUrl: svg(_linkedin, "#0A66C2"), baseUrl: "https://linkedin.com/in/", placeholder: "kullaniciadi" },
  { id: "skype", name: "Skype", category: "business", color: "#00AFF0", iconUrl: svg(_skype, "#00AFF0"), placeholder: "Skype kullanıcı adı" },
  { id: "telegram", name: "Telegram", category: "business", color: "#26A5E4", iconUrl: si("telegram", "#26A5E4"), baseUrl: "https://t.me/", placeholder: "kullaniciadi" },
  { id: "whatsapp", name: "WhatsApp", category: "business", color: "#25D366", iconUrl: si("whatsapp", "#25D366"), baseUrl: "https://wa.me/", placeholder: "905xxxxxxxxx" },
  { id: "slack", name: "Slack", category: "business", color: "#4A154B", iconUrl: svg(_slack, "#4A154B"), placeholder: "Çalışma alanı davet linki" },
  { id: "zoom", name: "Zoom", category: "business", color: "#0B5CFF", iconUrl: si("zoom", "#0B5CFF"), placeholder: "Toplantı linki" },
  { id: "notion", name: "Notion", category: "business", color: "#ffffff", iconUrl: si("notion", "#ffffff"), placeholder: "Sayfa linki" },
  { id: "github", name: "GitHub", category: "business", color: "#ffffff", iconUrl: si("github", "#ffffff"), baseUrl: "https://github.com/", placeholder: "kullaniciadi" },
  { id: "behance", name: "Behance", category: "business", color: "#1769FF", iconUrl: si("behance", "#1769FF"), baseUrl: "https://behance.net/", placeholder: "kullaniciadi" },

  // ─── MUSIC (9) ───
  { id: "applemusic", name: "Apple Music", category: "music", color: "#FA243C", iconUrl: si("applemusic", "#FA243C"), placeholder: "Sanatçı veya çalma listesi linki" },
  { id: "spotify", name: "Spotify", category: "music", color: "#1DB954", iconUrl: si("spotify", "#1DB954"), placeholder: "Sanatçı veya çalma listesi linki" },
  { id: "soundcloud", name: "SoundCloud", category: "music", color: "#FF3300", iconUrl: si("soundcloud", "#FF3300"), baseUrl: "https://soundcloud.com/", placeholder: "kullaniciadi" },
  { id: "youtubemusic", name: "YouTube Music", category: "music", color: "#FF0000", iconUrl: si("youtubemusic", "#FF0000"), placeholder: "Kanal veya çalma listesi linki" },
  { id: "deezer", name: "Deezer", category: "music", color: "#A238FF", iconUrl: si("deezer", "#A238FF"), placeholder: "Sanatçı linki" },
  { id: "tidal", name: "Tidal", category: "music", color: "#ffffff", iconUrl: si("tidal", "#ffffff"), placeholder: "Sanatçı linki" },
  { id: "bandcamp", name: "Bandcamp", category: "music", color: "#1DA0C3", iconUrl: si("bandcamp", "#1DA0C3"), placeholder: "bandadi.bandcamp.com" },
  { id: "audiomack", name: "Audiomack", category: "music", color: "#FFA200", iconUrl: si("audiomack", "#FFA200"), placeholder: "Sanatçı linki" },
  { id: "amazonmusic", name: "Amazon Music", category: "music", color: "#FF9900", iconUrl: svg(_amazonmusic, "#FF9900"), placeholder: "Sanatçı linki" },

  // ─── ENTERTAINMENT (7) ───
  { id: "playstation", name: "PlayStation", category: "entertainment", color: "#003791", iconUrl: si("playstation", "#003791"), placeholder: "PSN ID" },
  { id: "xbox", name: "Xbox", category: "entertainment", color: "#107C10", iconUrl: svg(_xbox, "#107C10"), placeholder: "Gamertag" },
  { id: "steam", name: "Steam", category: "entertainment", color: "#ffffff", iconUrl: si("steam", "#ffffff"), baseUrl: "https://steamcommunity.com/id/", placeholder: "kullaniciadi" },
  { id: "twitch", name: "Twitch", category: "entertainment", color: "#9146FF", iconUrl: si("twitch", "#9146FF"), baseUrl: "https://twitch.tv/", placeholder: "kullaniciadi" },
  { id: "kick", name: "Kick", category: "entertainment", color: "#53FC18", iconUrl: si("kick", "#53FC18"), baseUrl: "https://kick.com/", placeholder: "kullaniciadi" },
  { id: "crunchyroll", name: "Crunchyroll", category: "entertainment", color: "#F47521", iconUrl: si("crunchyroll", "#F47521"), placeholder: "Profil linki" },
  { id: "myanimelist", name: "MyAnimeList", category: "entertainment", color: "#2E51A2", iconUrl: si("myanimelist", "#2E51A2"), baseUrl: "https://myanimelist.net/profile/", placeholder: "kullaniciadi" },

  // ─── LIFESTYLE (7) ───
  { id: "tripadvisor", name: "Tripadvisor", category: "lifestyle", color: "#34E0A1", iconUrl: si("tripadvisor", "#34E0A1"), placeholder: "Profil linki" },
  { id: "yelp", name: "Yelp", category: "lifestyle", color: "#D32323", iconUrl: si("yelp", "#D32323"), placeholder: "İşletme linki" },
  { id: "goodreads", name: "Goodreads", category: "lifestyle", color: "#F4F1EA", iconUrl: si("goodreads", "#d4a259"), baseUrl: "https://goodreads.com/user/show/", placeholder: "kullaniciadi" },
  { id: "strava", name: "Strava", category: "lifestyle", color: "#FC4C02", iconUrl: si("strava", "#FC4C02"), placeholder: "Profil linki" },
  { id: "nike", name: "Nike Run Club", category: "lifestyle", color: "#ffffff", iconUrl: si("nike", "#ffffff"), placeholder: "Profil linki" },
  { id: "peloton", name: "Peloton", category: "lifestyle", color: "#ffffff", iconUrl: si("peloton", "#ffffff"), placeholder: "Kullanıcı adı" },
  { id: "alltrails", name: "AllTrails", category: "lifestyle", color: "#428813", iconUrl: si("alltrails", "#428813"), placeholder: "Profil linki" },

  // ─── E-TİCARET (9) ───
  { id: "etsy", name: "Etsy", category: "ecommerce", color: "#F16521", iconUrl: si("etsy", "#F16521"), baseUrl: "https://etsy.com/shop/", placeholder: "magaza-adi" },
  { id: "depop", name: "Depop", category: "ecommerce", color: "#FF2300", iconUrl: svg("M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 15h-2v-2h2v2zm0-4h-2V7h2v6z", "#FF2300"), placeholder: "kullaniciadi" },
  { id: "trendyol", name: "Trendyol", category: "ecommerce", color: "#F27A1A", iconUrl: "/icons/platforms/trendyol.png", baseUrl: "https://trendyol.com/", placeholder: "magaza-linki", rasterIcon: true },
  { id: "hepsiburada", name: "Hepsiburada", category: "ecommerce", color: "#FF6000", iconUrl: "/icons/platforms/hepsiburada.jpg", baseUrl: "https://hepsiburada.com/", placeholder: "magaza-linki", rasterIcon: true },
  { id: "n11", name: "n11", category: "ecommerce", color: "#7B2BFC", iconUrl: "/icons/platforms/n11.png", baseUrl: "https://n11.com/", placeholder: "magaza-linki", rasterIcon: true },
  { id: "sahibinden", name: "Sahibinden", category: "ecommerce", color: "#FFE800", iconUrl: si("sahibinden", "#FFE800"), baseUrl: "https://sahibinden.com/", placeholder: "ilan veya magaza linki" },
  { id: "getir", name: "Getir", category: "ecommerce", color: "#5D3EBC", iconUrl: "/icons/platforms/getir.png", baseUrl: "https://getir.com/", placeholder: "restoran veya market linki", rasterIcon: true },
  { id: "yemeksepeti", name: "Yemeksepeti", category: "ecommerce", color: "#FA0050", iconUrl: "/icons/platforms/yemeksepeti.png", baseUrl: "https://yemeksepeti.com/", placeholder: "restoran linki", rasterIcon: true },

  // ─── OTHERS (1) ───
  { id: "website", name: "Website", category: "others", color: "#ffffff", iconUrl: si("googlechrome", "#ffffff"), placeholder: "https://siteadresi.com" },
];

export function getPlatformById(id: string): Platform | undefined {
  return PLATFORMS.find((p) => p.id === id);
}

export function getPlatformsByCategory(category: PlatformCategory): Platform[] {
  return PLATFORMS.filter((p) => p.category === category);
}

export function getAllCategories(): PlatformCategory[] {
  return Object.keys(CATEGORY_LABELS) as PlatformCategory[];
}

export function buildPlatformUrl(platform: Platform, handle: string): string {
  if (handle.startsWith("http://") || handle.startsWith("https://")) {
    return handle;
  }
  if (platform.baseUrl) {
    return `${platform.baseUrl}${handle}`;
  }
  return handle;
}
