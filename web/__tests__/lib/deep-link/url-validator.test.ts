import { describe, it, expect } from "vitest";
import { validateRedirectUrl } from "@/lib/deep-link/url-validator";

// ─── Allowed URLs ───
describe("validateRedirectUrl — allowed domains", () => {
  const allowedUrls = [
    // Social media
    "https://instagram.com/username",
    "https://www.instagram.com/p/ABC123/",
    "https://youtube.com/watch?v=dQw4w9WgXcQ",
    "https://www.youtube.com/channel/UC123",
    "https://youtu.be/dQw4w9WgXcQ",
    "https://tiktok.com/@username",
    "https://twitter.com/elonmusk",
    "https://x.com/elonmusk",
    "https://t.me/channelname",
    "https://wa.me/905551234567",
    "https://open.spotify.com/track/abc123",
    "https://spotify.com/artist/xyz",
    "https://twitch.tv/streamer",
    "https://linkedin.com/in/profile",
    "https://discord.com/invite/abc",
    "https://discord.gg/abc",
    "https://whatsapp.com/channel/123",
    // Turkish e-commerce
    "https://trendyol.com/product/123",
    "https://www.trendyol.com/category",
    "https://hepsiburada.com/item",
    "https://n11.com/product",
    "https://gittigidiyor.com/item",
    "https://ciceksepeti.com/product",
    // Other
    "https://linktr.ee/username",
    "https://beacons.ai/username",
    "https://tikla.to/username",
  ];

  for (const url of allowedUrls) {
    it(`allows ${url}`, () => {
      expect(validateRedirectUrl(url)).not.toBeNull();
    });
  }

  it("allows subdomains of whitelisted domains", () => {
    expect(validateRedirectUrl("https://m.youtube.com/watch?v=abc")).not.toBeNull();
    expect(validateRedirectUrl("https://mobile.twitter.com/user")).not.toBeNull();
  });
});

// ─── Blocked domains ───
describe("validateRedirectUrl — blocked domains", () => {
  const blockedUrls = [
    "https://evil.com/phishing",
    "https://attacker.net/redirect",
    "https://malware-site.org",
    "https://google.com",
    "https://facebook.com",
    "https://apple.com",
  ];

  for (const url of blockedUrls) {
    it(`blocks ${url}`, () => {
      expect(validateRedirectUrl(url)).toBeNull();
    });
  }
});

// ─── Dangerous schemes ───
describe("validateRedirectUrl — dangerous schemes", () => {
  it("blocks javascript: scheme", () => {
    expect(validateRedirectUrl("javascript:alert(1)")).toBeNull();
  });

  it("blocks data: scheme", () => {
    expect(validateRedirectUrl("data:text/html,<h1>XSS</h1>")).toBeNull();
  });

  it("blocks file: scheme", () => {
    expect(validateRedirectUrl("file:///etc/passwd")).toBeNull();
  });

  it("blocks vbscript: scheme", () => {
    expect(validateRedirectUrl("vbscript:msgbox")).toBeNull();
  });

  it("blocks ftp: scheme", () => {
    expect(validateRedirectUrl("ftp://ftp.example.com")).toBeNull();
  });

  it("handles case-insensitive dangerous schemes", () => {
    expect(validateRedirectUrl("JAVASCRIPT:alert(1)")).toBeNull();
    expect(validateRedirectUrl("JavaScript:void(0)")).toBeNull();
  });
});

// ─── Localhost / internal IPs ───
describe("validateRedirectUrl — localhost & internal IPs", () => {
  it("blocks localhost", () => {
    expect(validateRedirectUrl("http://localhost/admin")).toBeNull();
  });

  it("blocks 127.0.0.1", () => {
    expect(validateRedirectUrl("http://127.0.0.1/admin")).toBeNull();
  });

  it("blocks ::1", () => {
    expect(validateRedirectUrl("http://[::1]/admin")).toBeNull();
  });

  it("blocks 10.x.x.x private range", () => {
    expect(validateRedirectUrl("http://10.0.0.1/internal")).toBeNull();
  });

  it("blocks 172.16-31.x.x private range", () => {
    expect(validateRedirectUrl("http://172.16.0.1/internal")).toBeNull();
    expect(validateRedirectUrl("http://172.31.255.255/internal")).toBeNull();
  });

  it("blocks 192.168.x.x private range", () => {
    expect(validateRedirectUrl("http://192.168.1.1/admin")).toBeNull();
  });

  it("blocks 0.x.x.x range", () => {
    expect(validateRedirectUrl("http://0.0.0.0/admin")).toBeNull();
  });
});

// ─── Invalid URLs ───
describe("validateRedirectUrl — invalid input", () => {
  it("returns null for empty string", () => {
    expect(validateRedirectUrl("")).toBeNull();
  });

  it("returns null for invalid URL format", () => {
    expect(validateRedirectUrl("not-a-url")).toBeNull();
  });

  it("returns null for URL without protocol", () => {
    expect(validateRedirectUrl("instagram.com/user")).toBeNull();
  });
});

// ─── URL normalization ───
describe("validateRedirectUrl — normalization", () => {
  it("trims whitespace", () => {
    expect(validateRedirectUrl("  https://instagram.com/user  ")).not.toBeNull();
  });

  it("returns normalized URL string", () => {
    const result = validateRedirectUrl("https://youtube.com/watch?v=abc");
    expect(result).toBe("https://youtube.com/watch?v=abc");
  });
});
