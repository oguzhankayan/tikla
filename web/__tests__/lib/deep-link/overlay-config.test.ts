import { describe, it, expect } from "vitest";
import { getPlatformInstructions } from "@/lib/deep-link/overlay-config";

describe("getPlatformInstructions", () => {
  // ─── Instagram ───
  it("returns Instagram iOS instructions", () => {
    const result = getPlatformInstructions("instagram", true);
    expect(result.step1).toContain("•••");
    expect(result.step2).toContain("Safari");
    expect(result.menuPosition).toBe("top-right");
  });

  it("returns Instagram Android instructions", () => {
    const result = getPlatformInstructions("instagram", false);
    expect(result.step1).toContain("⋮");
    expect(result.step2).toContain("Tarayıcıda Aç");
    expect(result.menuPosition).toBe("top-right");
  });

  // ─── TikTok ───
  it("returns TikTok iOS instructions", () => {
    const result = getPlatformInstructions("tiktok", true);
    expect(result.step1).toContain("⋯");
    expect(result.step2).toContain("Tarayıcıda Aç");
    expect(result.menuPosition).toBe("top-right");
  });

  it("returns TikTok Android instructions", () => {
    const result = getPlatformInstructions("tiktok", false);
    expect(result.step1).toContain("⋯");
    expect(result.step2).toContain("Varsayılan tarayıcıda aç");
    expect(result.menuPosition).toBe("top-right");
  });

  // ─── Twitter/X ───
  it("returns Twitter iOS instructions (Safari bottom bar)", () => {
    const result = getPlatformInstructions("twitter", true);
    expect(result.step1).toContain("Safari");
    expect(result.step2).toBeNull();
    expect(result.menuPosition).toBe("bottom-right");
  });

  it("returns Twitter Android instructions", () => {
    const result = getPlatformInstructions("twitter", false);
    expect(result.step1).toContain("⋮");
    expect(result.menuPosition).toBe("top-right");
  });

  // ─── Facebook ───
  it("returns Facebook iOS instructions", () => {
    const result = getPlatformInstructions("facebook", true);
    expect(result.step1).toContain("•••");
    expect(result.menuPosition).toBe("top-right");
  });

  it("returns Facebook Android instructions", () => {
    const result = getPlatformInstructions("facebook", false);
    expect(result.step1).toContain("⋮");
  });

  // ─── Messenger ───
  it("returns Messenger iOS instructions", () => {
    const result = getPlatformInstructions("messenger", true);
    expect(result.step1).toContain("•••");
  });

  it("returns Messenger Android instructions", () => {
    const result = getPlatformInstructions("messenger", false);
    expect(result.step1).toContain("⋮");
  });

  // ─── Snapchat ───
  it("returns Snapchat iOS instructions (share button bottom-right)", () => {
    const result = getPlatformInstructions("snapchat", true);
    expect(result.step1).toContain("paylaş");
    expect(result.step2).toContain("Safari");
    expect(result.menuPosition).toBe("bottom-right");
  });

  it("returns Snapchat Android instructions", () => {
    const result = getPlatformInstructions("snapchat", false);
    expect(result.step1).toContain("⋮");
    expect(result.step2).toContain("Tarayıcıda Aç");
    expect(result.menuPosition).toBe("top-right");
  });

  // ─── LinkedIn ───
  it("returns LinkedIn iOS instructions", () => {
    const result = getPlatformInstructions("linkedin", true);
    expect(result.step1).toContain("•••");
    expect(result.step2).toContain("Safari");
    expect(result.menuPosition).toBe("top-right");
  });

  it("returns LinkedIn Android instructions", () => {
    const result = getPlatformInstructions("linkedin", false);
    expect(result.step1).toContain("⋮");
    expect(result.step2).toContain("Tarayıcıda Aç");
    expect(result.menuPosition).toBe("top-right");
  });

  // ─── LINE ───
  it("returns LINE iOS instructions (share button bottom-right)", () => {
    const result = getPlatformInstructions("line", true);
    expect(result.step1).toContain("paylaş");
    expect(result.step2).toContain("Safari");
    expect(result.menuPosition).toBe("bottom-right");
  });

  it("returns LINE Android instructions", () => {
    const result = getPlatformInstructions("line", false);
    expect(result.step1).toContain("⋮");
    expect(result.step2).toContain("tarayıcıda aç");
    expect(result.menuPosition).toBe("top-right");
  });

  // ─── Unknown / fallback ───
  it("returns generic iOS instructions for unknown app", () => {
    const result = getPlatformInstructions("some_unknown_app", true);
    expect(result.step1).toContain("menü");
    expect(result.step2).toContain("Tarayıcıda Aç");
    expect(result.menuPosition).toBe("top-right");
  });

  it("returns generic Android instructions for unknown app", () => {
    const result = getPlatformInstructions("some_unknown_app", false);
    expect(result.step1).toContain("⋮");
    expect(result.step2).toContain("Tarayıcıda Aç");
  });

  it("returns generic instructions for null app", () => {
    const result = getPlatformInstructions(null, true);
    expect(result).toBeDefined();
    expect(result.step1).toBeTruthy();
    expect(result.menuPosition).toBeTruthy();
  });

  // ─── Structure validation ───
  it("all instructions have required fields", () => {
    const apps = ["instagram", "tiktok", "twitter", "facebook", "messenger", "snapchat", "linkedin", "line", null];
    for (const app of apps) {
      for (const isIOS of [true, false]) {
        const result = getPlatformInstructions(app, isIOS);
        expect(result.icon, `${app}/${isIOS ? "ios" : "android"} missing icon`).toBeTruthy();
        expect(result.step1, `${app}/${isIOS ? "ios" : "android"} missing step1`).toBeTruthy();
        expect(result.menuPosition, `${app}/${isIOS ? "ios" : "android"} missing menuPosition`).toBeTruthy();
      }
    }
  });
});
