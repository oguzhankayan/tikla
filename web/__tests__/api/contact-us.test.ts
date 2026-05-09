import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";

// Mock resend
vi.mock("resend", () => ({
  Resend: vi.fn().mockImplementation(() => ({
    emails: {
      send: vi.fn().mockResolvedValue({ data: { id: "test-id" } }),
    },
  })),
}));

// Mock email validation
vi.mock("@/lib/email-validation", () => ({
  validateEmail: vi.fn().mockImplementation(async (email: string) => {
    if (!email || !email.includes("@")) {
      return { valid: false, email, error: "Geçersiz e-posta adresi." };
    }
    if (email.includes("mailinator")) {
      return { valid: false, email, error: "Geçici e-posta adresleri kabul edilmiyor." };
    }
    return { valid: true, email: email.trim().toLowerCase() };
  }),
}));

describe("POST /api/contact-us", () => {
  beforeEach(() => {
    vi.resetModules();
  });

  function createRequest(body: Record<string, unknown>, ip = "127.0.0.1") {
    return new NextRequest("http://localhost:3000/api/contact-us", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-forwarded-for": ip,
      },
      body: JSON.stringify(body),
    });
  }

  it("returns 400 for missing fields", async () => {
    const { POST } = await import("@/app/api/contact-us/route");
    const req = createRequest({ name: "", email: "", subject: "", message: "" });
    const res = await POST(req);
    expect(res.status).toBe(400);
  });

  it("returns 400 for invalid email", async () => {
    const { POST } = await import("@/app/api/contact-us/route");
    const req = createRequest({
      name: "Test User",
      email: "invalid-email",
      subject: "Test",
      message: "Hello",
    });
    const res = await POST(req);
    expect(res.status).toBe(400);
  });

  it("returns 400 for disposable email", async () => {
    const { POST } = await import("@/app/api/contact-us/route");
    const req = createRequest({
      name: "Test User",
      email: "test@mailinator.com",
      subject: "Test",
      message: "Hello",
    });
    const res = await POST(req);
    expect(res.status).toBe(400);
    const body = await res.json();
    expect(body.error).toContain("Geçici");
  });

  it("returns 400 for non-string fields", async () => {
    const { POST } = await import("@/app/api/contact-us/route");
    const req = createRequest({
      name: 123,
      email: "test@example.com",
      subject: "Test",
      message: "Hello",
    });
    const res = await POST(req);
    expect(res.status).toBe(400);
  });

  it("returns 400 for oversized fields", async () => {
    const { POST } = await import("@/app/api/contact-us/route");
    const req = createRequest({
      name: "a".repeat(201),
      email: "test@example.com",
      subject: "Test",
      message: "Hello",
    });
    const res = await POST(req);
    expect(res.status).toBe(400);
  });

  it("accepts valid submission", async () => {
    const { POST } = await import("@/app/api/contact-us/route");
    const req = createRequest({
      name: "Test User",
      email: "test@example.com",
      subject: "Question",
      message: "I have a question about the product.",
    });
    const res = await POST(req);
    // Without Resend configured in test env, this should still succeed
    expect([200, 429]).toContain(res.status);
  });

  it("rate limits after too many requests from same IP", async () => {
    const { POST } = await import("@/app/api/contact-us/route");
    const validBody = {
      name: "Test",
      email: "test@example.com",
      subject: "Test",
      message: "Hello",
    };

    // Send 4 requests from same IP (limit is 3 per hour)
    const results: number[] = [];
    for (let i = 0; i < 4; i++) {
      const req = createRequest(validBody, "192.168.1.100");
      const res = await POST(req);
      results.push(res.status);
    }

    // The 4th request should be rate limited
    expect(results[3]).toBe(429);
  });
});
