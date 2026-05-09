/**
 * Reserved & banned usernames for tikla.to
 *
 * Users cannot claim any of these as their profile URL.
 * All checks should be case-insensitive (lowercase before matching).
 */

// ─── System / Route reserved words ───
const SYSTEM_RESERVED = [
  "admin", "dashboard", "api", "sign-in", "sign-up", "settings",
  "help", "about", "contact", "support", "blog", "pricing",
  "terms", "privacy", "tikla", "tiklato", "onboarding",
  "login", "logout", "register", "signup", "signin",
  "auth", "oauth", "callback", "verify", "reset",
  "password", "account", "profile", "profiles", "user", "users",
  "app", "apps", "home", "index", "root", "www", "web",
  "go", "dl", "download", "downloads", "upload", "uploads",
  "static", "assets", "public", "private", "internal",
  "robots", "sitemap", "favicon", "manifest",
  "404", "500", "error", "not-found", "notfound",
  "feed", "rss", "atom", "webhook", "webhooks",
  "search", "explore", "discover", "browse", "trending",
  "analytics", "stats", "statistics", "insights",
  "notifications", "messages", "inbox", "chat",
  "billing", "subscription", "subscriptions", "checkout", "payment", "payments",
  "plan", "plans", "upgrade", "pro", "premium", "enterprise", "business",
  "docs", "documentation", "wiki", "faq", "guide", "guides",
  "status", "health", "healthcheck", "ping",
  "legal", "tos", "gdpr", "cookie", "cookies", "imprint",
  "news", "updates", "changelog", "releases", "roadmap",
  "careers", "jobs", "team", "teams", "partners", "affiliate", "affiliates",
  "invite", "invites", "referral", "referrals",
  "report", "abuse", "spam", "flag", "block",
  "null", "undefined", "nil", "void", "true", "false",
  "test", "testing", "demo", "staging", "dev", "development",
  "tpanel", "panel", "console", "cpanel",
  "deeplink", "deeplinks", "link", "links", "page", "pages",
  "agency", "agencies", "oembed", "embed",
  "cdn", "media", "img", "image", "images", "video", "videos",
  "mail", "email", "newsletter", "unsubscribe",
  "marketplace", "store", "market",
  "davet", "features", "ref",
];

// ─── Business / Commercial reserved words ───
const COMMERCIAL_RESERVED = [
  "shop", "shopping", "magaza", "magazam", "dukkan", "dukkanim",
  "store", "stores", "mystore", "myshop",
  "portfolio", "portfolyo", "portfolyom",
  "satis", "satisyap", "siparis",
  "brand", "brands", "marka", "markam",
  "official", "resmi",
  "buy", "sell", "satin", "satinal", "satinol",
  "product", "products", "urun", "urunler",
  "order", "orders",
  "cart", "basket", "sepet",
  "catalog", "catalogue", "katalog",
  "merchant", "vendor", "seller",
  "deal", "deals", "offer", "offers", "promo", "promos",
  "coupon", "coupons", "discount", "indirim",
  "wholesale", "toptan", "perakende",
  "boutique", "butik",
  "ticaret", "eticaret",
];

// ─── NSFW / Offensive / Inappropriate words ───
const NSFW_BANNED = [
  // English NSFW
  "sex", "sexy", "sexo", "seks", "seksi",
  "porn", "porno", "pornography", "pornocu",
  "xxx", "xxxx", "xxxxx",
  "adult", "adults", "adultcontent",
  "nude", "nudes", "naked",
  "nsfw",
  "fuck", "fucker", "fucking", "fck", "fuk",
  "shit", "shitty", "bullshit",
  "ass", "asses", "asshole",
  "bitch", "bitches",
  "dick", "dicks",
  "cock", "cocks",
  "pussy", "pussies",
  "boobs", "boob", "tits", "tit",
  "whore", "slut", "sluts", "hooker",
  "hentai", "milf",
  "dildo", "vibrator",
  "orgasm", "orgasms",
  "fetish", "fetishes", "bdsm", "bondage",
  "escort", "escorts", "eskort", "eskortlar",
  "stripper", "striptease", "striptiz",
  "masturbation", "masturbate",
  "erotic", "erotik", "erotica",
  "cum", "cumshot",
  "anal", "blowjob", "handjob",
  "onlyfans", "onlyfan", "fansly",
  "camgirl", "camboy", "webcam",
  "brothel", "genelev",
  "pimp",
  "rape", "rapist",
  "pedophile", "pedo", "pedofili",
  "incest",
  "bestiality",
  "necrophilia",
  "childporn", "cp",

  // Turkish NSFW
  "sik", "sikis", "sikismek", "sikmek",
  "amcik", "amcık",
  "yarrak", "yarak",
  "got", "gotten",
  "orospu", "orospucocugu",
  "kahpe", "kevaşe", "kevase",
  "piç", "pic", "piclik",
  "pezevenk",
  "gavat",
  "ibne", "ibnelik",
  "tasak", "tassak",
  "meme", "memeler",
  "kaltak",
  "fahise", "fahişe",

  // Hate speech / Slurs
  "nigger", "nigga", "negro",
  "faggot", "fag",
  "retard", "retarded",
  "nazi", "hitler", "fascist", "fasist",
  "kkk", "klan",
  "terrorist", "terorist", "isis", "alqaeda",
  "genocide", "soykirim",

  // Drugs
  "cocaine", "kokain",
  "heroin", "heroine",
  "meth", "methamphetamine",
  "weed", "marijuana", "esrar",
  "drug", "drugs", "uyusturucu",
  "dealer", "drugdealer",

  // Violence / Harmful
  "kill", "killer", "murder", "murderer",
  "suicide", "intihar",
  "bomb", "bomba", "bombing",
  "gun", "guns", "silah",
  "weapon", "weapons",
  "gore", "blood", "bloody",
  "death", "dead", "olum", "ölüm",
  "torture", "iskence",

  // Scam / Fraud
  "scam", "scammer", "fraud", "dolandirici",
  "phishing", "hack", "hacker", "hacking",
  "malware", "virus", "trojan", "keylogger",
  "carding", "carder",
  "counterfeit", "sahte", "sahtecilik",
  "ponzi", "pyramid", "piramit",
];

// ─── Brand / Trademark protection ───
const BRAND_RESERVED = [
  "google", "facebook", "instagram", "twitter", "tiktok",
  "youtube", "whatsapp", "telegram", "snapchat", "linkedin",
  "apple", "microsoft", "amazon", "netflix", "spotify",
  "discord", "twitch", "reddit", "pinterest", "tumblr",
  "github", "gitlab", "bitbucket",
  "stripe", "paypal", "visa", "mastercard",
  "linktree", "linktr", "beacons", "lnk", "bio",
  "tesla", "openai", "chatgpt", "anthropic", "claude",
];

// ─── Single character & numeric ───
const PATTERN_RESERVED = [
  // Single and double characters
  ...Array.from("abcdefghijklmnopqrstuvwxyz0123456789"),
  // Common two-letter combos
  "go", "dl", "me", "my", "us", "no", "ok", "hi", "do", "it", "to",
];

// Build the final Set for O(1) lookup
export const RESERVED_USERNAMES = new Set<string>([
  ...SYSTEM_RESERVED,
  ...COMMERCIAL_RESERVED,
  ...NSFW_BANNED,
  ...BRAND_RESERVED,
  ...PATTERN_RESERVED,
]);

/**
 * Check if a username is reserved or banned.
 * Also checks for substring patterns that should be blocked.
 */
export function isUsernameReserved(username: string): boolean {
  const lower = username.toLowerCase().trim();

  // Direct match
  if (RESERVED_USERNAMES.has(lower)) return true;

  // Substring patterns — block usernames containing these anywhere
  const blockedSubstrings = [
    "porn", "xxx", "nsfw", "sex", "fuck", "shit",
    "dick", "cock", "pussy", "whore", "slut",
    "escort", "eskort", "orospu", "sikis", "amcik",
    "yarrak", "pedo", "rape", "incest", "nazi",
    "nigger", "nigga", "faggot", "terrorist",
    "scam", "phishing", "malware",
  ];

  for (const pattern of blockedSubstrings) {
    if (lower.includes(pattern)) return true;
  }

  return false;
}

/**
 * Validate a username: format + reserved check.
 * Returns { valid: true } or { valid: false, error: string }.
 */
export function validateUsername(
  username: string
): { valid: true } | { valid: false; error: string } {
  const lower = username.toLowerCase().trim();

  if (!lower) {
    return { valid: false, error: "Kullanıcı adı gerekli" };
  }
  if (lower.length < 3) {
    return { valid: false, error: "En az 3 karakter olmalı" };
  }
  if (lower.length > 15) {
    return { valid: false, error: "En fazla 15 karakter olabilir" };
  }
  if (!/^[a-z0-9._]+$/.test(lower)) {
    return { valid: false, error: "Sadece küçük harf, rakam, nokta ve alt çizgi kullanılabilir" };
  }
  if (isUsernameReserved(lower)) {
    return { valid: false, error: "Bu kullanıcı adı kullanılamaz" };
  }

  return { valid: true };
}
