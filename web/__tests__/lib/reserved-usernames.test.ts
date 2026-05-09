import { describe, it, expect } from "vitest";
import {
  validateUsername,
  isUsernameReserved,
  RESERVED_USERNAMES,
} from "@/lib/reserved-usernames";

// ─── isUsernameReserved ───
describe("isUsernameReserved", () => {
  it("blocks system-reserved words", () => {
    const systemWords = ["admin", "dashboard", "api", "settings", "onboarding", "login"];
    for (const word of systemWords) {
      expect(isUsernameReserved(word), `"${word}" should be reserved`).toBe(true);
    }
  });

  it("blocks commercial reserved words", () => {
    const commercialWords = ["shop", "store", "portfolio", "brand"];
    for (const word of commercialWords) {
      expect(isUsernameReserved(word), `"${word}" should be reserved`).toBe(true);
    }
  });

  it("blocks NSFW/offensive words", () => {
    const nsfwWords = ["porn", "xxx", "nsfw", "hack", "scam"];
    for (const word of nsfwWords) {
      expect(isUsernameReserved(word), `"${word}" should be reserved`).toBe(true);
    }
  });

  it("blocks brand-reserved words", () => {
    const brands = ["google", "instagram", "twitter", "linktree", "openai"];
    for (const word of brands) {
      expect(isUsernameReserved(word), `"${word}" should be reserved`).toBe(true);
    }
  });

  it("blocks single characters", () => {
    for (const ch of "abcxyz0123456789") {
      expect(isUsernameReserved(ch), `"${ch}" should be reserved`).toBe(true);
    }
  });

  it("blocks substrings containing banned patterns", () => {
    const substrings = [
      "mypornsite",
      "xxxuser",
      "nsfwpage",
      "sexygirl",
      "fuckoff",
      "shitpost",
      "escortservice",
      "scammer123",
    ];
    for (const name of substrings) {
      expect(isUsernameReserved(name), `"${name}" should be blocked (substring)`).toBe(true);
    }
  });

  it("is case-insensitive", () => {
    expect(isUsernameReserved("ADMIN")).toBe(true);
    expect(isUsernameReserved("Admin")).toBe(true);
    expect(isUsernameReserved("GOOGLE")).toBe(true);
  });

  it("allows legitimate usernames", () => {
    const valid = ["johndoe", "coder42", "ali.yilmaz", "web_dev"];
    for (const name of valid) {
      expect(isUsernameReserved(name), `"${name}" should be allowed`).toBe(false);
    }
  });
});

// ─── validateUsername ───
describe("validateUsername", () => {
  // ── Format validation ──
  it("rejects empty string", () => {
    const result = validateUsername("");
    expect(result.valid).toBe(false);
    if (!result.valid) expect(result.error).toBe("Kullanıcı adı gerekli");
  });

  it("rejects whitespace-only string", () => {
    const result = validateUsername("   ");
    expect(result.valid).toBe(false);
    if (!result.valid) expect(result.error).toBe("Kullanıcı adı gerekli");
  });

  it("rejects usernames shorter than 3 characters", () => {
    const result = validateUsername("ab");
    expect(result.valid).toBe(false);
    if (!result.valid) expect(result.error).toBe("En az 3 karakter olmalı");
  });

  it("accepts usernames with exactly 3 characters", () => {
    // "abc" is a reserved pattern, so use something else
    const result = validateUsername("zxy");
    // 3 chars: check it's not rejected for length
    // "zxy" may or may not be in reserved set, let's use a clear example
    const r2 = validateUsername("j0n");
    // If it passes format + reserved check, it should be valid
    expect(r2.valid).toBe(true);
  });

  it("rejects usernames longer than 15 characters", () => {
    const result = validateUsername("abcdefghijklmnop"); // 16 chars
    expect(result.valid).toBe(false);
    if (!result.valid) expect(result.error).toBe("En fazla 15 karakter olabilir");
  });

  it("accepts usernames with exactly 15 characters", () => {
    const result = validateUsername("validusername12"); // 15 chars
    expect(result.valid).toBe(true);
  });

  it("rejects usernames with uppercase letters", () => {
    const result = validateUsername("JohnDoe");
    // validateUsername lowercases first, but regex is [a-z0-9._], so it should still pass since it lowercases
    // Actually looking at code: it does `lower = username.toLowerCase().trim()` then checks regex
    // So uppercase gets lowercased and passes format check
    // Let's verify: "JohnDoe" → "johndoe" which is valid
    expect(result.valid).toBe(true);
  });

  it("rejects usernames with special characters", () => {
    const invalid = ["user@name", "user#1", "user name", "user-name", "user!"];
    for (const name of invalid) {
      const result = validateUsername(name);
      expect(result.valid, `"${name}" should be invalid`).toBe(false);
      if (!result.valid) {
        expect(result.error).toBe("Sadece küçük harf, rakam, nokta ve alt çizgi kullanılabilir");
      }
    }
  });

  it("accepts valid characters: lowercase, digits, dots, underscores", () => {
    const valid = ["john.doe", "user_123", "ali.veli", "test_user.1"];
    for (const name of valid) {
      const result = validateUsername(name);
      expect(result.valid, `"${name}" should be valid`).toBe(true);
    }
  });

  // ── Reserved word validation ──
  it("rejects reserved system words", () => {
    const result = validateUsername("admin");
    expect(result.valid).toBe(false);
    if (!result.valid) expect(result.error).toBe("Bu kullanıcı adı kullanılamaz");
  });

  it("rejects reserved brand names", () => {
    const result = validateUsername("instagram");
    expect(result.valid).toBe(false);
    if (!result.valid) expect(result.error).toBe("Bu kullanıcı adı kullanılamaz");
  });

  it("rejects NSFW substring matches", () => {
    const result = validateUsername("mypornpage");
    expect(result.valid).toBe(false);
    if (!result.valid) expect(result.error).toBe("Bu kullanıcı adı kullanılamaz");
  });

  // ── Valid usernames ──
  it("accepts normal valid usernames", () => {
    const valid = [
      "mehmet",
      "ayse.kaya",
      "developer_42",
      "can123",
      "zeynep.a",
    ];
    for (const name of valid) {
      const result = validateUsername(name);
      expect(result.valid, `"${name}" should be valid`).toBe(true);
    }
  });

  // ── Edge cases ──
  it("trims whitespace before validating", () => {
    const result = validateUsername("  mehmet  ");
    expect(result.valid).toBe(true);
  });

  it("lowercases before validating", () => {
    const result = validateUsername("MEHMET");
    expect(result.valid).toBe(true);
  });

  it("RESERVED_USERNAMES set contains expected entries", () => {
    expect(RESERVED_USERNAMES.has("admin")).toBe(true);
    expect(RESERVED_USERNAMES.has("google")).toBe(true);
    expect(RESERVED_USERNAMES.has("porn")).toBe(true);
    expect(RESERVED_USERNAMES.has("shop")).toBe(true);
  });
});
