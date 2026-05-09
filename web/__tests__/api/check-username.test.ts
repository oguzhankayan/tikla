import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";

// ─── Mocks ───

const mockAuth = vi.fn();
vi.mock("@clerk/nextjs/server", () => ({
  auth: () => mockAuth(),
}));

vi.mock("@/lib/rate-limit", () => ({
  checkRateLimit: vi.fn().mockResolvedValue(null),
  strictRatelimit: null,
}));

const mockDbSelect = vi.fn();
vi.mock("@/lib/db", () => ({
  db: {
    select: () => mockDbSelect(),
  },
}));

vi.mock("@/lib/db/schema", () => ({
  users: { id: "id", clerkId: "clerkId", username: "username" },
  pages: { id: "id", slug: "slug" },
}));

vi.mock("drizzle-orm", () => ({
  eq: vi.fn((...args: unknown[]) => args),
}));

function createRequest(username?: string) {
  const url = username
    ? `http://localhost:3000/api/onboarding/check-username?username=${encodeURIComponent(username)}`
    : "http://localhost:3000/api/onboarding/check-username";
  return new NextRequest(url, { method: "GET" });
}

function mockSelectChain(result: unknown[]) {
  const chain: Record<string, unknown> = {};
  chain.from = vi.fn().mockReturnValue(chain);
  chain.where = vi.fn().mockReturnValue(chain);
  chain.then = (resolve: (v: unknown) => void) => resolve(result);
  return chain;
}

describe("GET /api/onboarding/check-username", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.clearAllMocks();
  });

  it("returns 401 when not authenticated", async () => {
    mockAuth.mockResolvedValue({ userId: null });
    const { GET } = await import("@/app/api/onboarding/check-username/route");
    const res = await GET(createRequest("testuser"));
    expect(res.status).toBe(401);
  });

  it("returns unavailable when username is missing", async () => {
    mockAuth.mockResolvedValue({ userId: "clerk-1" });
    const { GET } = await import("@/app/api/onboarding/check-username/route");
    const res = await GET(createRequest());
    const data = await res.json();
    expect(data.available).toBe(false);
    expect(data.error).toBe("Kullanıcı adı gerekli");
  });

  it("returns unavailable for reserved username", async () => {
    mockAuth.mockResolvedValue({ userId: "clerk-1" });
    const { GET } = await import("@/app/api/onboarding/check-username/route");
    const res = await GET(createRequest("admin"));
    const data = await res.json();
    expect(data.available).toBe(false);
    expect(data.error).toBe("Bu kullanıcı adı kullanılamaz");
  });

  it("returns unavailable for too-short username", async () => {
    mockAuth.mockResolvedValue({ userId: "clerk-1" });
    const { GET } = await import("@/app/api/onboarding/check-username/route");
    const res = await GET(createRequest("ab"));
    const data = await res.json();
    expect(data.available).toBe(false);
    expect(data.error).toBe("En az 3 karakter olmalı");
  });

  it("returns unavailable for NSFW username", async () => {
    mockAuth.mockResolvedValue({ userId: "clerk-1" });
    const { GET } = await import("@/app/api/onboarding/check-username/route");
    const res = await GET(createRequest("pornsite"));
    const data = await res.json();
    expect(data.available).toBe(false);
    expect(data.error).toBe("Bu kullanıcı adı kullanılamaz");
  });

  it("returns available for user's own username", async () => {
    mockAuth.mockResolvedValue({ userId: "clerk-1" });

    let selectCount = 0;
    mockDbSelect.mockImplementation(() => {
      selectCount++;
      if (selectCount === 1) return mockSelectChain([{ username: "myname", clerkId: "clerk-1" }]);
      return mockSelectChain([]);
    });

    const { GET } = await import("@/app/api/onboarding/check-username/route");
    const res = await GET(createRequest("myname"));
    const data = await res.json();
    expect(data.available).toBe(true);
  });

  it("returns unavailable when username is taken by another user", async () => {
    mockAuth.mockResolvedValue({ userId: "clerk-1" });

    let selectCount = 0;
    mockDbSelect.mockImplementation(() => {
      selectCount++;
      if (selectCount === 1) return mockSelectChain([{ username: "currentuser", clerkId: "clerk-1" }]);
      if (selectCount === 2) return mockSelectChain([{ id: "other-user" }]); // username taken
      if (selectCount === 3) return mockSelectChain([]); // page slug check
      return mockSelectChain([]);
    });

    const { GET } = await import("@/app/api/onboarding/check-username/route");
    const res = await GET(createRequest("takenuser"));
    const data = await res.json();
    expect(data.available).toBe(false);
  });

  it("returns unavailable when username conflicts with existing page slug", async () => {
    mockAuth.mockResolvedValue({ userId: "clerk-1" });

    let selectCount = 0;
    mockDbSelect.mockImplementation(() => {
      selectCount++;
      if (selectCount === 1) return mockSelectChain([{ username: "currentuser", clerkId: "clerk-1" }]);
      if (selectCount === 2) return mockSelectChain([]); // no username conflict
      if (selectCount === 3) return mockSelectChain([{ id: "page-1" }]); // page slug conflict!
      return mockSelectChain([]);
    });

    const { GET } = await import("@/app/api/onboarding/check-username/route");
    const res = await GET(createRequest("mypage"));
    const data = await res.json();
    expect(data.available).toBe(false);
  });

  it("returns available when username is free", async () => {
    mockAuth.mockResolvedValue({ userId: "clerk-1" });

    let selectCount = 0;
    mockDbSelect.mockImplementation(() => {
      selectCount++;
      if (selectCount === 1) return mockSelectChain([{ username: "currentuser", clerkId: "clerk-1" }]);
      if (selectCount === 2) return mockSelectChain([]); // no username conflict
      if (selectCount === 3) return mockSelectChain([]); // no page slug conflict
      return mockSelectChain([]);
    });

    const { GET } = await import("@/app/api/onboarding/check-username/route");
    const res = await GET(createRequest("freeuser"));
    const data = await res.json();
    expect(data.available).toBe(true);
  });

  it("lowercases and trims the username input", async () => {
    mockAuth.mockResolvedValue({ userId: "clerk-1" });

    let selectCount = 0;
    mockDbSelect.mockImplementation(() => {
      selectCount++;
      if (selectCount === 1) return mockSelectChain([{ username: "other", clerkId: "clerk-1" }]);
      if (selectCount === 2) return mockSelectChain([]); // no username conflict
      if (selectCount === 3) return mockSelectChain([]); // no page slug conflict
      return mockSelectChain([]);
    });

    const { GET } = await import("@/app/api/onboarding/check-username/route");
    const res = await GET(createRequest("  FreeUser  "));
    const data = await res.json();
    expect(data.available).toBe(true);
  });

  it("returns 429 when rate limited", async () => {
    mockAuth.mockResolvedValue({ userId: "clerk-1" });

    // Override rate limit mock to return 429
    const { checkRateLimit } = await import("@/lib/rate-limit");
    const { NextResponse } = await import("next/server");
    vi.mocked(checkRateLimit).mockResolvedValueOnce(
      NextResponse.json({ error: "Too many requests" }, { status: 429 })
    );

    const { GET } = await import("@/app/api/onboarding/check-username/route");
    const res = await GET(createRequest("testuser"));
    expect(res.status).toBe(429);
  });
});
