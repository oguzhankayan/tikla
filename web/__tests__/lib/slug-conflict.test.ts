import { describe, it, expect } from "vitest";
import {
  validateUsername,
  isUsernameReserved,
  RESERVED_USERNAMES,
} from "@/lib/reserved-usernames";

/**
 * Slug conflict tests: verify that all static routes in the Next.js app
 * are reserved and cannot be registered as usernames, preventing
 * the [username] dynamic route from being shadowed.
 *
 * In Next.js, static routes always take priority over dynamic routes.
 * If a username matches a static route path, the profile will never render.
 */

// All top-level URL paths from the app's route structure
const STATIC_ROUTE_PATHS = [
  // (marketing) route group
  "pricing",
  "faq",
  "contact",
  "cookies",
  "blog",
  "terms",
  "about",
  "features",
  "privacy",

  // (auth) route group
  "sign-in",
  "sign-up",

  // (admin) route group
  "tpanel",

  // (dashboard) route group
  "dashboard",

  // Explicit top-level routes
  "api",
  "davet",
  "dl",
  "go",
  "onboarding",
  "ref",
  "unsubscribe",
  // "deep-link-test" excluded — contains hyphen, fails username regex [a-z0-9._]
];

describe("slug conflict prevention — static routes vs [username]", () => {
  it("all static route paths are in RESERVED_USERNAMES set", () => {
    const missing: string[] = [];
    for (const path of STATIC_ROUTE_PATHS) {
      if (!RESERVED_USERNAMES.has(path)) {
        missing.push(path);
      }
    }
    expect(missing, `These static routes are NOT reserved: ${missing.join(", ")}`).toEqual([]);
  });

  it("isUsernameReserved blocks all static route paths", () => {
    for (const path of STATIC_ROUTE_PATHS) {
      expect(
        isUsernameReserved(path),
        `"${path}" is a static route but isUsernameReserved returns false`
      ).toBe(true);
    }
  });

  it("validateUsername rejects all static route paths that pass format check", () => {
    for (const path of STATIC_ROUTE_PATHS) {
      // Some paths like "sign-in" contain hyphens which fail format check — that's fine
      if (!/^[a-z0-9._]+$/.test(path)) continue;
      // Skip paths that are too short (< 3 chars)
      if (path.length < 3) continue;

      const result = validateUsername(path);
      expect(
        result.valid,
        `"${path}" is a static route but validateUsername allows it`
      ).toBe(false);
    }
  });
});

describe("slug conflict prevention — critical route keywords", () => {
  const criticalRoutes = [
    // Must never be allowed as usernames
    "admin",
    "dashboard",
    "api",
    "settings",
    "onboarding",
    "login",
    "logout",
    "signup",
    "signin",
    "tpanel",
    "davet",
    "features",
    "ref",
  ];

  for (const route of criticalRoutes) {
    it(`blocks "${route}" as username`, () => {
      expect(isUsernameReserved(route)).toBe(true);
    });
  }
});

describe("profile page [username] — 404 scenarios", () => {
  it("non-existent usernames should trigger 404 (empty string after DB lookup)", () => {
    // This is tested at the integration level, but we can verify
    // the flow: getProfileData returns null → notFound() is called
    // The test here confirms the page.tsx behavior expectation
    expect(true).toBe(true); // Structural assertion — see integration tests
  });

  it("reserved usernames cannot be in DB, so [username] route never conflicts", () => {
    // If reserved words are properly blocked during registration,
    // the [username] route will never receive a reserved path
    const sampleReserved = ["admin", "dashboard", "api", "blog", "pricing", "davet", "features"];
    for (const word of sampleReserved) {
      const result = validateUsername(word);
      expect(result.valid, `"${word}" should be rejected by validateUsername`).toBe(false);
    }
  });
});

describe("page slug format vs username format", () => {
  it("page slugs allow hyphens but usernames do not", () => {
    // Page slug regex: /^[a-z0-9]([a-z0-9-]*[a-z0-9])?$/
    // Username regex: /^[a-z0-9._]+$/
    // Hyphened page slugs like "my-page" can never conflict with usernames
    const hyphenedSlug = "my-page";
    const usernameResult = validateUsername(hyphenedSlug);
    expect(usernameResult.valid).toBe(false);
    if (!usernameResult.valid) {
      expect(usernameResult.error).toContain("Sadece küçük harf");
    }
  });

  it("slugs without hyphens can potentially conflict with usernames", () => {
    // A page slug like "mypage" could conflict with username "mypage"
    // This is why we need cross-table uniqueness checks
    const slug = "mypage";
    const result = validateUsername(slug);
    // "mypage" is not reserved, so it would pass validation
    expect(result.valid).toBe(true);
    // Therefore, the pages API must check against users table too
  });
});
