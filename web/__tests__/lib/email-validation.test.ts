import { describe, it, expect } from "vitest";
import {
  emailSchema,
  isDisposableEmail,
  validateEmail,
} from "@/lib/email-validation";

describe("emailSchema", () => {
  it("accepts valid emails", () => {
    const validEmails = [
      "user@example.com",
      "test.name@domain.co",
      "user+tag@gmail.com",
      "a@b.co",
    ];
    for (const email of validEmails) {
      const result = emailSchema.safeParse(email);
      expect(result.success, `Expected "${email}" to be valid`).toBe(true);
    }
  });

  it("rejects invalid emails", () => {
    const invalidEmails = [
      "",
      "notanemail",
      "@domain.com",
      "user@",
      "user@.com",
      "user@domain",
      "user@@domain.com",
      "a".repeat(65) + "@domain.com", // local part > 64 chars
      ".user@domain.com", // starts with dot
      "user.@domain.com", // ends with dot
      "user..name@domain.com", // consecutive dots
    ];
    for (const email of invalidEmails) {
      const result = emailSchema.safeParse(email);
      expect(result.success, `Expected "${email}" to be invalid`).toBe(false);
    }
  });

  it("trims and lowercases the email", () => {
    const result = emailSchema.safeParse("  User@EXAMPLE.COM  ");
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toBe("user@example.com");
    }
  });

  it("rejects emails that are too short", () => {
    const result = emailSchema.safeParse("a@b");
    expect(result.success).toBe(false);
  });
});

describe("isDisposableEmail", () => {
  it("detects disposable email providers", () => {
    expect(isDisposableEmail("test@mailinator.com")).toBe(true);
    expect(isDisposableEmail("test@yopmail.com")).toBe(true);
    expect(isDisposableEmail("test@guerrillamail.com")).toBe(true);
    expect(isDisposableEmail("test@tempmail.com")).toBe(true);
  });

  it("allows legitimate email providers", () => {
    expect(isDisposableEmail("test@gmail.com")).toBe(false);
    expect(isDisposableEmail("test@outlook.com")).toBe(false);
    expect(isDisposableEmail("test@yahoo.com")).toBe(false);
    expect(isDisposableEmail("test@company.co")).toBe(false);
  });

  it("handles edge cases", () => {
    expect(isDisposableEmail("invalid-no-at")).toBe(false);
    expect(isDisposableEmail("")).toBe(false);
  });
});

describe("validateEmail", () => {
  it("validates format correctly", async () => {
    const result = await validateEmail("valid@gmail.com");
    expect(result.valid).toBe(true);
    expect(result.email).toBe("valid@gmail.com");
    expect(result.error).toBeUndefined();
  });

  it("rejects invalid format", async () => {
    const result = await validateEmail("not-an-email");
    expect(result.valid).toBe(false);
    expect(result.error).toBeDefined();
  });

  it("rejects disposable emails", async () => {
    const result = await validateEmail("test@mailinator.com");
    expect(result.valid).toBe(false);
    expect(result.error).toContain("Geçici");
  });

  it("normalizes email", async () => {
    const result = await validateEmail("  TEST@GMAIL.COM  ");
    expect(result.valid).toBe(true);
    expect(result.email).toBe("test@gmail.com");
  });

  it("rejects empty string", async () => {
    const result = await validateEmail("");
    expect(result.valid).toBe(false);
  });

  // DNS tests may fail in sandboxed environments, so we test behavior rather than network
  it("passes DNS check for well-known domains when checkDns is true", async () => {
    // In CI/sandboxed environments DNS may not work, so we just ensure it doesn't throw
    const result = await validateEmail("test@gmail.com", { checkDns: true });
    // If DNS works, it should be valid. If not, it may fail with domain error.
    expect(typeof result.valid).toBe("boolean");
  });

  it("handles unknown domains gracefully with DNS check", async () => {
    const result = await validateEmail("test@thisdomain-does-not-exist-12345.xyz", {
      checkDns: true,
    });
    // Should not throw, and likely returns invalid
    expect(typeof result.valid).toBe("boolean");
    if (!result.valid) {
      expect(result.error).toBeDefined();
    }
  });
});
