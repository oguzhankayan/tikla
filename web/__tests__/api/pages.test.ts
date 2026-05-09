import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";

// ─── Mocks ───

const mockGetCurrentUser = vi.fn();
vi.mock("@/lib/auth", () => ({
  getCurrentUser: () => mockGetCurrentUser(),
}));

const mockDbSelect = vi.fn();
const mockDbInsert = vi.fn();
vi.mock("@/lib/db", () => ({
  db: {
    select: () => mockDbSelect(),
    insert: () => mockDbInsert(),
  },
}));

vi.mock("@/lib/db/schema", () => ({
  pages: { id: "id", userId: "userId", slug: "slug" },
  users: { id: "id", username: "username" },
}));

vi.mock("drizzle-orm", () => ({
  eq: vi.fn((...args: unknown[]) => args),
}));

vi.mock("@/lib/plan-limits", () => ({
  getEffectivePlan: vi.fn().mockReturnValue("pro"),
  PLAN_LIMITS: {
    free: { maxPages: 1 },
    starter: { maxPages: 3 },
    pro: { maxPages: 10 },
    business: { maxPages: 50 },
  },
}));

function createRequest(body: Record<string, unknown>) {
  return new NextRequest("http://localhost:3000/api/pages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

function mockSelectChain(result: unknown[]) {
  const chain: Record<string, unknown> = {};
  chain.from = vi.fn().mockReturnValue(chain);
  chain.where = vi.fn().mockReturnValue(chain);
  chain.then = (resolve: (v: unknown) => void) => resolve(result);
  return chain;
}

function mockInsertChain(result: unknown[]) {
  const chain: Record<string, unknown> = {};
  chain.values = vi.fn().mockReturnValue(chain);
  chain.returning = vi.fn().mockResolvedValue(result);
  return chain;
}

const mockUser = {
  id: "user-1",
  plan: "pro",
  trialEndsAt: null,
};

describe("POST /api/pages", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.clearAllMocks();
  });

  it("returns 401 when not authenticated", async () => {
    mockGetCurrentUser.mockResolvedValue(null);
    const { POST } = await import("@/app/api/pages/route");
    const res = await POST(createRequest({ title: "Test", slug: "test" }));
    expect(res.status).toBe(401);
  });

  it("returns 400 for missing title", async () => {
    mockGetCurrentUser.mockResolvedValue(mockUser);
    let selectCount = 0;
    mockDbSelect.mockImplementation(() => {
      selectCount++;
      return mockSelectChain([]);
    });

    const { POST } = await import("@/app/api/pages/route");
    const res = await POST(createRequest({ title: "", slug: "mypage" }));
    expect(res.status).toBe(400);
  });

  it("returns 400 for missing slug", async () => {
    mockGetCurrentUser.mockResolvedValue(mockUser);
    let selectCount = 0;
    mockDbSelect.mockImplementation(() => {
      selectCount++;
      return mockSelectChain([]);
    });

    const { POST } = await import("@/app/api/pages/route");
    const res = await POST(createRequest({ title: "My Page", slug: "" }));
    expect(res.status).toBe(400);
  });

  it("returns 400 for invalid slug format (uppercase)", async () => {
    mockGetCurrentUser.mockResolvedValue(mockUser);
    let selectCount = 0;
    mockDbSelect.mockImplementation(() => {
      selectCount++;
      return mockSelectChain([]);
    });

    const { POST } = await import("@/app/api/pages/route");
    const res = await POST(createRequest({ title: "My Page", slug: "MyPage" }));
    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.error).toContain("küçük harf");
  });

  it("returns 400 for reserved slug (system route)", async () => {
    mockGetCurrentUser.mockResolvedValue(mockUser);
    let selectCount = 0;
    mockDbSelect.mockImplementation(() => {
      selectCount++;
      return mockSelectChain([]);
    });

    const { POST } = await import("@/app/api/pages/route");
    const res = await POST(createRequest({ title: "Admin", slug: "admin" }));
    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.error).toContain("kullanılamaz");
  });

  it("returns 400 for reserved slug (davet - actual route)", async () => {
    mockGetCurrentUser.mockResolvedValue(mockUser);
    let selectCount = 0;
    mockDbSelect.mockImplementation(() => {
      selectCount++;
      return mockSelectChain([]);
    });

    const { POST } = await import("@/app/api/pages/route");
    const res = await POST(createRequest({ title: "Davet", slug: "davet" }));
    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.error).toContain("kullanılamaz");
  });

  it("returns 409 when slug conflicts with an existing username", async () => {
    mockGetCurrentUser.mockResolvedValue(mockUser);

    let selectCount = 0;
    mockDbSelect.mockImplementation(() => {
      selectCount++;
      if (selectCount === 1) return mockSelectChain([]); // existing pages (plan limit check)
      if (selectCount === 2) return mockSelectChain([{ id: "other-user" }]); // username conflict
      return mockSelectChain([]);
    });

    const { POST } = await import("@/app/api/pages/route");
    const res = await POST(createRequest({ title: "Portfolio", slug: "mehmet" }));
    expect(res.status).toBe(409);
    const data = await res.json();
    expect(data.error).toContain("kullanımda");
  });

  it("returns 409 when slug conflicts with an existing page slug", async () => {
    mockGetCurrentUser.mockResolvedValue(mockUser);

    let selectCount = 0;
    mockDbSelect.mockImplementation(() => {
      selectCount++;
      if (selectCount === 1) return mockSelectChain([]); // plan limit
      if (selectCount === 2) return mockSelectChain([]); // no username conflict
      if (selectCount === 3) return mockSelectChain([{ id: "existing-page" }]); // page slug taken
      return mockSelectChain([]);
    });

    const { POST } = await import("@/app/api/pages/route");
    const res = await POST(createRequest({ title: "My Page", slug: "taken-slug" }));
    expect(res.status).toBe(409);
  });

  it("creates page successfully with valid slug", async () => {
    mockGetCurrentUser.mockResolvedValue(mockUser);

    let selectCount = 0;
    mockDbSelect.mockImplementation(() => {
      selectCount++;
      if (selectCount === 1) return mockSelectChain([]); // plan limit (no existing pages)
      if (selectCount === 2) return mockSelectChain([]); // no username conflict
      if (selectCount === 3) return mockSelectChain([]); // no page slug conflict
      return mockSelectChain([]);
    });

    const newPage = { id: "page-1", title: "My Portfolio", slug: "my-portfolio" };
    mockDbInsert.mockReturnValue(mockInsertChain([newPage]));

    const { POST } = await import("@/app/api/pages/route");
    const res = await POST(createRequest({ title: "My Portfolio", slug: "my-portfolio" }));
    expect(res.status).toBe(201);
    const data = await res.json();
    expect(data.slug).toBe("my-portfolio");
  });

  it("returns 403 when page limit reached", async () => {
    mockGetCurrentUser.mockResolvedValue({ ...mockUser, plan: "free" });

    const { getEffectivePlan } = await import("@/lib/plan-limits");
    vi.mocked(getEffectivePlan).mockReturnValue("free" as never);

    // Free plan allows 1 page, user already has 1
    mockDbSelect.mockImplementation(() => {
      return mockSelectChain([{ id: "existing-page" }]); // 1 existing page
    });

    const { POST } = await import("@/app/api/pages/route");
    const res = await POST(createRequest({ title: "New Page", slug: "newpage" }));
    expect(res.status).toBe(403);
  });

  it("allows hyphens in page slugs (unlike usernames)", async () => {
    mockGetCurrentUser.mockResolvedValue(mockUser);

    let selectCount = 0;
    mockDbSelect.mockImplementation(() => {
      selectCount++;
      if (selectCount === 1) return mockSelectChain([]);
      if (selectCount === 2) return mockSelectChain([]);
      if (selectCount === 3) return mockSelectChain([]);
      return mockSelectChain([]);
    });

    const newPage = { id: "page-2", title: "My Links", slug: "my-links" };
    mockDbInsert.mockReturnValue(mockInsertChain([newPage]));

    const { POST } = await import("@/app/api/pages/route");
    const res = await POST(createRequest({ title: "My Links", slug: "my-links" }));
    expect(res.status).toBe(201);
  });
});
