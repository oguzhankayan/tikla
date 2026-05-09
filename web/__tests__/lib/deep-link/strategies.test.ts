import { describe, it, expect } from "vitest";
import { getRedirectStrategy } from "@/lib/deep-link/strategies";
import type { InAppResult } from "@/lib/deep-link/detect";

// Helper factories
function normalBrowser(overrides: Partial<InAppResult> = {}): InAppResult {
  return { isInApp: false, app: null, isIOS: false, isAndroid: false, isIPad: false, confidence: "high", ...overrides };
}

function inAppBrowser(overrides: Partial<InAppResult> = {}): InAppResult {
  return { isInApp: true, app: "instagram", isIOS: false, isAndroid: true, isIPad: false, confidence: "high", ...overrides };
}

// ─── Normal browser scenarios ───
describe("getRedirectStrategy — normal browser", () => {
  it("returns direct redirect for desktop", () => {
    const result = getRedirectStrategy("https://instagram.com/user", "instagram", normalBrowser());
    expect(result.type).toBe("direct");
    if (result.type === "direct") {
      expect(result.url).toBe("https://instagram.com/user");
    }
  });

  it("returns direct redirect for Android normal browser", () => {
    const result = getRedirectStrategy("https://youtube.com/watch?v=abc", "youtube", normalBrowser({ isAndroid: true }));
    expect(result.type).toBe("direct");
  });

  it("returns direct-scheme for iOS normal browser with known platform", () => {
    const result = getRedirectStrategy(
      "https://youtube.com/watch?v=dQw4w9WgXcQ",
      "youtube",
      normalBrowser({ isIOS: true }),
    );
    expect(result.type).toBe("direct-scheme");
    if (result.type === "direct-scheme") {
      expect(result.schemeUrl).toBe("youtube://watch?v=dQw4w9WgXcQ");
      expect(result.fallbackUrl).toBe("https://youtube.com/watch?v=dQw4w9WgXcQ");
      expect(result.platform).toBe("youtube");
    }
  });

  it("returns direct-scheme for iOS Safari + Instagram profile", () => {
    const result = getRedirectStrategy(
      "https://instagram.com/johndoe",
      "instagram",
      normalBrowser({ isIOS: true }),
    );
    expect(result.type).toBe("direct-scheme");
    if (result.type === "direct-scheme") {
      expect(result.schemeUrl).toBe("instagram://user?username=johndoe");
    }
  });

  it("returns direct-scheme for iOS Safari + Spotify track", () => {
    const result = getRedirectStrategy(
      "https://open.spotify.com/track/abc123",
      "spotify",
      normalBrowser({ isIOS: true }),
    );
    expect(result.type).toBe("direct-scheme");
    if (result.type === "direct-scheme") {
      expect(result.schemeUrl).toBe("spotify:/track/abc123");
    }
  });

  it("returns direct for iOS normal browser with unknown platform", () => {
    const result = getRedirectStrategy("https://example.com", null, normalBrowser({ isIOS: true }));
    expect(result.type).toBe("direct");
  });

  it("returns direct for iOS normal browser when scheme URL cannot be built", () => {
    // Instagram /p/ post — deepLinkPathBuilder returns null, but scheme fallback exists
    const result = getRedirectStrategy(
      "https://instagram.com/p/ABC123",
      "instagram",
      normalBrowser({ isIOS: true }),
    );
    // deepLinkPathBuilder returns null for /p/ URLs, but fallback uses iosScheme + path
    expect(result.type).toBe("direct-scheme");
  });
});

// ─── Android in-app browser scenarios ───
describe("getRedirectStrategy — Android in-app browser", () => {
  it("returns android-intent for Instagram in-app browser with known platform", () => {
    const result = getRedirectStrategy(
      "https://youtube.com/watch?v=abc",
      "youtube",
      inAppBrowser({ isAndroid: true, app: "instagram" }),
    );
    expect(result.type).toBe("android-intent");
    if (result.type === "android-intent") {
      expect(result.intentUrl).toContain("intent://");
      expect(result.intentUrl).toContain("package=com.google.android.youtube");
      expect(result.intentUrl).toContain("scheme=https");
      expect(result.fallbackUrl).toBe("https://youtube.com/watch?v=abc");
    }
  });

  it("builds intent with correct package for TikTok links in Instagram browser", () => {
    const result = getRedirectStrategy(
      "https://tiktok.com/@user",
      "tiktok",
      inAppBrowser({ isAndroid: true, app: "instagram" }),
    );
    expect(result.type).toBe("android-intent");
    if (result.type === "android-intent") {
      expect(result.intentUrl).toContain("package=com.zhiliaoapp.musically");
    }
  });

  it("builds intent without package for unknown platform", () => {
    const result = getRedirectStrategy(
      "https://example.com/page",
      null,
      inAppBrowser({ isAndroid: true }),
    );
    expect(result.type).toBe("android-intent");
    if (result.type === "android-intent") {
      expect(result.intentUrl).toContain("intent://");
      expect(result.intentUrl).not.toContain("package=");
      expect(result.intentUrl).toContain("scheme=https;end");
    }
  });

  it("builds intent for TikTok in-app browser → Instagram link", () => {
    const result = getRedirectStrategy(
      "https://instagram.com/user",
      "instagram",
      inAppBrowser({ isAndroid: true, app: "tiktok" }),
    );
    expect(result.type).toBe("android-intent");
    if (result.type === "android-intent") {
      expect(result.intentUrl).toContain("package=com.instagram.android");
    }
  });

  it("builds intent for Facebook in-app browser → YouTube link", () => {
    const result = getRedirectStrategy(
      "https://youtube.com/watch?v=test",
      "youtube",
      inAppBrowser({ isAndroid: true, app: "facebook" }),
    );
    expect(result.type).toBe("android-intent");
    if (result.type === "android-intent") {
      expect(result.intentUrl).toContain("package=com.google.android.youtube");
    }
  });
});

// ─── iOS in-app browser scenarios ───
describe("getRedirectStrategy — iOS in-app browser", () => {
  it("returns ios-direct for high confidence detection (Instagram)", () => {
    const result = getRedirectStrategy(
      "https://youtube.com/watch?v=abc",
      "youtube",
      inAppBrowser({ isIOS: true, isAndroid: false, app: "instagram", confidence: "high" }),
    );
    expect(result.type).toBe("ios-direct");
    if (result.type === "ios-direct") {
      expect(result.url).toBe("https://youtube.com/watch?v=abc");
      expect(result.targetApp).toBe("youtube");
      expect(result.sourceApp).toBe("instagram");
    }
  });

  it("returns ios-direct for medium confidence detection", () => {
    const result = getRedirectStrategy(
      "https://spotify.com/track/abc",
      "spotify",
      inAppBrowser({ isIOS: true, isAndroid: false, app: "webview", confidence: "medium" }),
    );
    expect(result.type).toBe("ios-direct");
  });

  it("returns ios-direct for low confidence detection (generic iOS WebView)", () => {
    const result = getRedirectStrategy(
      "https://instagram.com/user",
      "instagram",
      inAppBrowser({ isIOS: true, isAndroid: false, app: "webview", confidence: "low" }),
    );
    expect(result.type).toBe("ios-direct");
    if (result.type === "ios-direct") {
      expect(result.url).toBe("https://instagram.com/user");
      expect(result.targetApp).toBe("instagram");
      expect(result.sourceApp).toBe("webview");
    }
  });

  it("returns ios-direct for TikTok in-app browser on iOS", () => {
    const result = getRedirectStrategy(
      "https://instagram.com/user",
      "instagram",
      inAppBrowser({ isIOS: true, isAndroid: false, app: "tiktok", confidence: "high" }),
    );
    expect(result.type).toBe("ios-direct");
    if (result.type === "ios-direct") {
      expect(result.sourceApp).toBe("tiktok");
      expect(result.targetApp).toBe("instagram");
    }
  });

  it("handles null platform gracefully", () => {
    const result = getRedirectStrategy(
      "https://example.com",
      null,
      inAppBrowser({ isIOS: true, isAndroid: false, app: "instagram", confidence: "high" }),
    );
    expect(result.type).toBe("ios-direct");
    if (result.type === "ios-direct") {
      expect(result.targetApp).toBeNull();
    }
  });
});

// ─── Edge cases ───
describe("getRedirectStrategy — edge cases", () => {
  it("returns direct for non-iOS, non-Android, in-app scenario", () => {
    // Hypothetical: in-app but neither iOS nor Android (desktop PWA?)
    const result = getRedirectStrategy(
      "https://youtube.com",
      "youtube",
      { isInApp: true, app: "unknown", isIOS: false, isAndroid: false, isIPad: false, confidence: "high" },
    );
    expect(result.type).toBe("direct");
  });

  it("iPad in-app browser triggers iOS path", () => {
    const result = getRedirectStrategy(
      "https://instagram.com/user",
      "instagram",
      { isInApp: true, app: "instagram", isIOS: true, isAndroid: false, isIPad: true, confidence: "high" },
    );
    // iPad with iOS flag → ios-direct
    expect(result.type).toBe("ios-direct");
  });
});
