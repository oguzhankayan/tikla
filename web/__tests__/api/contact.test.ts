import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";

// Mock database
const mockFromWhere = vi.fn();
const mockValuesReturning = vi.fn();

vi.mock("@/lib/db", () => ({
  db: {
    select: () => ({ from: () => ({ where: mockFromWhere }) }),
    insert: () => ({ values: () => ({ returning: mockValuesReturning }) }),
  },
}));

vi.mock("@/lib/db/schema", () => ({
  links: { id: "id", type: "type", isActive: "is_active", userId: "user_id" },
  contactMessages: {},
}));

// Mock rate limit - always allow
vi.mock("@/lib/rate-limit", () => ({
  checkRateLimit: vi.fn().mockResolvedValue(null),
  strictRatelimit: {},
}));

// Mock email validation
vi.mock("@/lib/email-validation", () => ({
  validateEmail: vi.fn().mockImplementation(async (email: string) => {
    if (email.includes("mailinator") || email.includes("yopmail")) {
      return { valid: false, email, error: "Geçici e-posta adresleri kabul edilmiyor." };
    }
    return { valid: true, email: email.trim().toLowerCase() };
  }),
}));

describe("POST /api/contact", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Default: link found
    mockFromWhere.mockResolvedValue([
      { id: "link-1", userId: "user-1", type: "contact-form", isActive: true },
    ]);
    // Default: insert returns a message
    mockValuesReturning.mockResolvedValue([{ id: "msg-1" }]);
  });

  function createRequest(body: Record<string, unknown>) {
    return new NextRequest("http://localhost:3000/api/contact", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-forwarded-for": "127.0.0.1",
      },
      body: JSON.stringify(body),
    });
  }

  it("returns 400 for invalid request body", async () => {
    const { POST } = await import("@/app/api/contact/route");
    const req = createRequest({
      linkId: "not-a-uuid",
      name: "",
      email: "invalid",
      message: "",
    });
    const res = await POST(req);
    expect(res.status).toBe(400);
  });

  it("returns 400 for missing required fields", async () => {
    const { POST } = await import("@/app/api/contact/route");
    const req = createRequest({});
    const res = await POST(req);
    expect(res.status).toBe(400);
  });

  it("rejects disposable email addresses", async () => {
    const { POST } = await import("@/app/api/contact/route");
    const req = createRequest({
      linkId: "550e8400-e29b-41d4-a716-446655440000",
      name: "Test User",
      email: "test@mailinator.com",
      message: "Hello there",
    });
    const res = await POST(req);
    expect(res.status).toBe(400);
    const body = await res.json();
    expect(body.error).toContain("Geçici");
  });

  it("returns 201 for valid submission", async () => {
    const { POST } = await import("@/app/api/contact/route");
    const req = createRequest({
      linkId: "550e8400-e29b-41d4-a716-446655440000",
      name: "Test User",
      email: "test@example.com",
      message: "Hello, I have a question.",
    });
    const res = await POST(req);
    expect(res.status).toBe(201);
    const body = await res.json();
    expect(body.success).toBe(true);
    expect(body.id).toBe("msg-1");
  });

  it("returns 404 when link not found", async () => {
    mockFromWhere.mockResolvedValue([]);

    const { POST } = await import("@/app/api/contact/route");
    const req = createRequest({
      linkId: "550e8400-e29b-41d4-a716-446655440000",
      name: "Test User",
      email: "test@example.com",
      message: "Hello",
    });
    const res = await POST(req);
    expect(res.status).toBe(404);
  });

  it("returns 404 when link is not a contact form", async () => {
    mockFromWhere.mockResolvedValue([
      { id: "link-1", userId: "user-1", type: "link", isActive: true },
    ]);

    const { POST } = await import("@/app/api/contact/route");
    const req = createRequest({
      linkId: "550e8400-e29b-41d4-a716-446655440000",
      name: "Test User",
      email: "test@example.com",
      message: "Hello",
    });
    const res = await POST(req);
    expect(res.status).toBe(404);
  });
});
