import { describe, it, expect } from "vitest";
import {
  APP_REGISTRY,
  detectPlatform,
  buildAndroidIntent,
  buildAndroidIntentWithFallback,
  buildNativeSchemeUrl,
} from "@/lib/deep-link/app-registry";
import {
  hasAffiliateParams,
  verifyAffiliateParamsPreserved,
} from "@/lib/deep-link/affiliate-guard";

// ─── detectPlatform ───
describe("detectPlatform", () => {
  const cases: [string, string | null][] = [
    // Instagram
    ["https://instagram.com/username", "instagram"],
    ["https://www.instagram.com/p/ABC123/", "instagram"],
    ["https://instagr.am/username", "instagram"],
    // YouTube
    ["https://youtube.com/watch?v=dQw4w9WgXcQ", "youtube"],
    ["https://www.youtube.com/channel/UC123", "youtube"],
    ["https://youtu.be/dQw4w9WgXcQ", "youtube"],
    // TikTok
    ["https://tiktok.com/@username", "tiktok"],
    ["https://www.tiktok.com/@user/video/123", "tiktok"],
    // Twitter/X
    ["https://twitter.com/username", "twitter"],
    ["https://x.com/username", "twitter"],
    // Telegram
    ["https://t.me/channelname", "telegram"],
    // WhatsApp
    ["https://wa.me/905551234567", "whatsapp"],
    ["https://whatsapp.com/channel/123", "whatsapp"],
    // Spotify
    ["https://open.spotify.com/track/abc123", "spotify"],
    ["https://spotify.com/artist/xyz", "spotify"],
    // Twitch
    ["https://twitch.tv/streamer", "twitch"],
    // LinkedIn
    ["https://linkedin.com/in/profile", "linkedin"],
    // Discord
    ["https://discord.gg/invite123", "discord"],
    ["https://discord.com/invite/abc", "discord"],
    // Turkish e-commerce
    ["https://ty.gl/abc123", "trendyol"],
    ["https://www.trendyol.com/marka/urun-p-12345", "trendyol"],
    ["https://m.trendyol.com/marka/urun-p-12345", "trendyol"],
    ["https://www.hepsiburada.com/urun-hbv-123", "hepsiburada"],
    ["https://www.amazon.com.tr/dp/B01ABCDEF", "amazon_tr"],
    ["https://amzn.to/xxxxx", "amazon_tr"],
    ["https://amzn.eu/d/abcdef", "amazon_tr"],
    ["https://www.n11.com/urun/test-123", "n11"],
    ["https://www.ciceksepeti.com/urun-123", "ciceksepeti"],
    ["https://www.boyner.com.tr/urun-123", "boyner"],
    ["https://www.lcw.com/urun-123", "lcwaikiki"],
    ["https://www.lcwaikiki.com/urun-123", "lcwaikiki"],
    ["https://www.sahibinden.com/ilan/123", "sahibinden"],
    // Unknown
    ["https://example.com", null],
    ["https://randomsite.org/page", null],
  ];

  for (const [url, expected] of cases) {
    it(`detects "${expected}" from ${url}`, () => {
      expect(detectPlatform(url)).toBe(expected);
    });
  }
});

// ─── Deep link path builders ───
describe("deepLinkPathBuilder", () => {
  describe("Instagram", () => {
    const builder = APP_REGISTRY.instagram.deepLinkPathBuilder!;

    it("builds profile deep link", () => {
      expect(builder("https://instagram.com/johndoe")).toBe("instagram://user?username=johndoe");
    });

    it("returns null for /p/ (post) URLs", () => {
      expect(builder("https://instagram.com/p/ABC123")).toBeNull();
    });

    it("returns null for /reel/ URLs", () => {
      expect(builder("https://instagram.com/reel/XYZ789")).toBeNull();
    });

    it("returns null for /stories/ URLs", () => {
      expect(builder("https://instagram.com/stories/user/123")).toBeNull();
    });

    it("returns null for /explore/ URLs", () => {
      expect(builder("https://instagram.com/explore")).toBeNull();
    });
  });

  describe("YouTube", () => {
    const builder = APP_REGISTRY.youtube.deepLinkPathBuilder!;

    it("builds deep link from long URL", () => {
      expect(builder("https://youtube.com/watch?v=dQw4w9WgXcQ")).toBe("youtube://watch?v=dQw4w9WgXcQ");
    });

    it("builds deep link from short URL", () => {
      expect(builder("https://youtu.be/dQw4w9WgXcQ")).toBe("youtube://watch?v=dQw4w9WgXcQ");
    });

    it("extracts video ID with extra params", () => {
      expect(builder("https://youtube.com/watch?v=abc123&t=30s")).toBe("youtube://watch?v=abc123");
    });

    it("returns null for non-video URLs", () => {
      expect(builder("https://youtube.com/channel/UC123")).toBeNull();
    });
  });

  describe("TikTok", () => {
    const builder = APP_REGISTRY.tiktok.deepLinkPathBuilder!;

    it("builds profile deep link", () => {
      expect(builder("https://tiktok.com/@username")).toBe("snssdk1233://user/profile/username");
    });

    it("returns null for non-profile URLs", () => {
      expect(builder("https://tiktok.com/foryou")).toBeNull();
    });
  });

  describe("Twitter/X", () => {
    const builder = APP_REGISTRY.twitter.deepLinkPathBuilder!;

    it("builds profile deep link from twitter.com", () => {
      expect(builder("https://twitter.com/elonmusk")).toBe("twitter://user?screen_name=elonmusk");
    });

    it("builds profile deep link from x.com", () => {
      expect(builder("https://x.com/elonmusk")).toBe("twitter://user?screen_name=elonmusk");
    });

    it("returns null for /i/ (internal) URLs", () => {
      expect(builder("https://twitter.com/i/notifications")).toBeNull();
    });

    it("returns null for /search/ URLs", () => {
      expect(builder("https://twitter.com/search?q=test")).toBeNull();
    });

    it("returns null for /explore/ URLs", () => {
      expect(builder("https://twitter.com/explore")).toBeNull();
    });

    it("returns null for /home/ URLs", () => {
      expect(builder("https://twitter.com/home")).toBeNull();
    });

    it("returns null for /settings/ URLs", () => {
      expect(builder("https://x.com/settings")).toBeNull();
    });
  });

  describe("Telegram", () => {
    const builder = APP_REGISTRY.telegram.deepLinkPathBuilder!;

    it("builds resolve deep link", () => {
      expect(builder("https://t.me/channelname")).toBe("tg://resolve?domain=channelname");
    });
  });

  describe("WhatsApp", () => {
    const builder = APP_REGISTRY.whatsapp.deepLinkPathBuilder!;

    it("builds send deep link", () => {
      expect(builder("https://wa.me/905551234567")).toBe("whatsapp://send?phone=905551234567");
    });

    it("handles + prefix in phone number", () => {
      expect(builder("https://wa.me/+905551234567")).toBe("whatsapp://send?phone=+905551234567");
    });

    it("returns null for non-phone URLs", () => {
      expect(builder("https://wa.me/")).toBeNull();
    });
  });

  describe("Spotify", () => {
    const builder = APP_REGISTRY.spotify.deepLinkPathBuilder!;

    it("builds track deep link", () => {
      expect(builder("https://open.spotify.com/track/abc123")).toBe("spotify:/track/abc123");
    });

    it("builds playlist deep link", () => {
      expect(builder("https://open.spotify.com/playlist/xyz789")).toBe("spotify:/playlist/xyz789");
    });
  });

  describe("Discord", () => {
    const builder = APP_REGISTRY.discord.deepLinkPathBuilder!;

    it("builds invite deep link from discord.gg", () => {
      expect(builder("https://discord.gg/abc123")).toBe("discord://invite/abc123");
    });

    it("builds invite deep link from discord.com/invite", () => {
      expect(builder("https://discord.com/invite/xyz789")).toBe("discord://invite/xyz789");
    });
  });

  describe("Twitch", () => {
    const builder = APP_REGISTRY.twitch.deepLinkPathBuilder!;

    it("builds stream deep link", () => {
      expect(builder("https://twitch.tv/streamername")).toBe("twitch://stream/streamername");
    });

    it("returns null for /directory/ URLs", () => {
      expect(builder("https://twitch.tv/directory")).toBeNull();
    });

    it("returns null for /settings/ URLs", () => {
      expect(builder("https://twitch.tv/settings")).toBeNull();
    });
  });
});

// ─── Amazon TR deepLinkPathBuilder ───
describe("Amazon TR deepLinkPathBuilder", () => {
  const builder = APP_REGISTRY.amazon_tr.deepLinkPathBuilder!;

  it("builds scheme URL preserving affiliate tag", () => {
    expect(builder("https://www.amazon.com.tr/dp/B01?tag=affiliate-20&linkCode=ogi")).toBe(
      "com.amazon.mobile.shopping.web://amazon.com.tr/dp/B01?tag=affiliate-20&linkCode=ogi",
    );
  });

  it("handles URL without www", () => {
    expect(builder("https://amazon.com.tr/dp/B01")).toBe(
      "com.amazon.mobile.shopping.web://amazon.com.tr/dp/B01",
    );
  });
});

// ─── buildAndroidIntent ───
describe("buildAndroidIntent", () => {
  it("builds correct intent URL for Instagram", () => {
    const result = buildAndroidIntent("https://instagram.com/user", "com.instagram.android");
    expect(result).toBe("intent://instagram.com/user#Intent;scheme=https;package=com.instagram.android;end");
  });

  it("strips http:// protocol", () => {
    const result = buildAndroidIntent("http://youtube.com/watch?v=abc", "com.google.android.youtube");
    expect(result).toBe("intent://youtube.com/watch?v=abc#Intent;scheme=https;package=com.google.android.youtube;end");
  });

  it("strips https:// protocol", () => {
    const result = buildAndroidIntent("https://tiktok.com/@user", "com.zhiliaoapp.musically");
    expect(result).toBe("intent://tiktok.com/@user#Intent;scheme=https;package=com.zhiliaoapp.musically;end");
  });
});

// ─── buildAndroidIntentWithFallback ───
describe("buildAndroidIntentWithFallback", () => {
  it("builds intent URL with fallback for Trendyol", () => {
    const result = buildAndroidIntentWithFallback(
      "https://www.trendyol.com/marka/urun-p-12345?boutiqueId=99&merchantId=88",
      "trendyol.com",
      "https://www.trendyol.com",
    );
    expect(result).toContain("intent://www.trendyol.com/marka/urun-p-12345?boutiqueId=99&merchantId=88");
    expect(result).toContain("scheme=https");
    expect(result).toContain("package=trendyol.com");
    expect(result).toContain("S.browser_fallback_url=");
    expect(result).toContain("end");
  });

  it("preserves ty.gl short links as-is", () => {
    const result = buildAndroidIntentWithFallback(
      "https://ty.gl/abc123",
      "trendyol.com",
      "https://www.trendyol.com",
    );
    expect(result).toContain("intent://ty.gl/abc123");
    expect(result).toContain("package=trendyol.com");
  });

  it("preserves affiliate params in Trendyol intent URL", () => {
    const url = "https://www.trendyol.com/marka/urun-p-12345?boutiqueId=99&merchantId=88";
    const result = buildAndroidIntentWithFallback(url, "trendyol.com", "https://www.trendyol.com");
    // boutiqueId and merchantId should be in the intent URL
    expect(result).toContain("boutiqueId=99");
    expect(result).toContain("merchantId=88");
  });
});

// ─── buildNativeSchemeUrl ───
describe("buildNativeSchemeUrl", () => {
  it("uses deepLinkPathBuilder when available", () => {
    const result = buildNativeSchemeUrl("https://youtube.com/watch?v=dQw4w9WgXcQ", "youtube");
    expect(result).toBe("youtube://watch?v=dQw4w9WgXcQ");
  });

  it("falls back to scheme + stripped URL when builder returns null", () => {
    const result = buildNativeSchemeUrl("https://youtube.com/channel/UC123", "youtube");
    // deepLinkPathBuilder returns null for channel URLs, so fallback:
    expect(result).toBe("youtube://youtube.com/channel/UC123");
  });

  it("returns null for unknown platform", () => {
    const result = buildNativeSchemeUrl("https://example.com", "unknown");
    expect(result).toBeNull();
  });

  it("builds Instagram scheme URL", () => {
    const result = buildNativeSchemeUrl("https://instagram.com/johndoe", "instagram");
    expect(result).toBe("instagram://user?username=johndoe");
  });

  it("builds TikTok scheme URL", () => {
    const result = buildNativeSchemeUrl("https://tiktok.com/@user", "tiktok");
    expect(result).toBe("snssdk1233://user/profile/user");
  });
});

// ─── APP_REGISTRY completeness ───
describe("APP_REGISTRY structure", () => {
  const requiredPlatforms = [
    "telegram", "whatsapp", "youtube", "spotify", "instagram",
    "tiktok", "twitter", "twitch", "linkedin", "discord",
  ];

  const ecommercePlatforms = [
    "trendyol", "hepsiburada", "amazon_tr", "n11",
    "ciceksepeti", "boyner", "lcwaikiki", "sahibinden",
  ];

  for (const platform of requiredPlatforms) {
    it(`has ${platform} configuration`, () => {
      const config = APP_REGISTRY[platform];
      expect(config).toBeDefined();
      expect(config.name).toBeTruthy();
      expect(config.androidPackage).toBeTruthy();
      expect(config.iosAppStoreUrl).toMatch(/^https:\/\/apps\.apple\.com/);
      expect(config.universalLinkPrefix).toMatch(/^https:\/\//);
      expect(config.icon).toBeTruthy();
    });
  }

  for (const platform of ecommercePlatforms) {
    it(`has ${platform} e-commerce configuration`, () => {
      const config = APP_REGISTRY[platform];
      expect(config).toBeDefined();
      expect(config.name).toBeTruthy();
      expect(config.androidPackage).toBeTruthy();
      expect(config.iosAppStoreUrl).toMatch(/^https:\/\/apps\.apple\.com/);
      expect(config.universalLinkPrefix).toMatch(/^https:\/\//);
      expect(config.icon).toBeTruthy();
    });
  }

  it("all platforms with deepLinkPathBuilder (non-null) also have iosScheme", () => {
    for (const [, config] of Object.entries(APP_REGISTRY)) {
      if (config.deepLinkPathBuilder) {
        expect(config.iosScheme, `${config.name} has builder but no iosScheme`).toBeTruthy();
      }
    }
  });
});

// ─── Affiliate guard ───
describe("hasAffiliateParams", () => {
  it("returns false for ty.gl short links (no visible params)", () => {
    expect(hasAffiliateParams("https://ty.gl/abc123")).toBe(false);
  });

  it("returns true for Trendyol link with boutiqueId", () => {
    expect(hasAffiliateParams("https://trendyol.com/marka/urun?boutiqueId=99")).toBe(true);
  });

  it("returns true for Amazon link with tag", () => {
    expect(hasAffiliateParams("https://amazon.com.tr/dp/B01?tag=affiliate-20")).toBe(true);
  });

  it("returns true for Hepsiburada link with pid", () => {
    expect(hasAffiliateParams("https://hepsiburada.com/urun?pid=abc")).toBe(true);
  });

  it("returns false for URL without affiliate params", () => {
    expect(hasAffiliateParams("https://trendyol.com/marka/urun")).toBe(false);
  });

  it("scopes check to specific platform", () => {
    // tag is Amazon param, not Trendyol
    expect(hasAffiliateParams("https://trendyol.com/urun?tag=abc", "trendyol")).toBe(false);
    expect(hasAffiliateParams("https://amazon.com.tr/dp/B01?tag=abc", "amazon_tr")).toBe(true);
  });
});

describe("verifyAffiliateParamsPreserved", () => {
  it("returns true when params are preserved in intent URL", () => {
    const original = "https://www.trendyol.com/marka/urun-p-12345?boutiqueId=99&merchantId=88";
    const intent = buildAndroidIntentWithFallback(original, "trendyol.com", "https://www.trendyol.com");
    expect(verifyAffiliateParamsPreserved(original, intent)).toBe(true);
  });

  it("returns true when original has no params", () => {
    expect(verifyAffiliateParamsPreserved("https://trendyol.com/urun", "intent://trendyol.com/urun")).toBe(true);
  });
});
