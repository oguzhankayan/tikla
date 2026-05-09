import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";

// ─── Mocks ───

const mockAuth = vi.fn();
vi.mock("@clerk/nextjs/server", () => ({
  auth: () => mockAuth(),
}));

const mockDbSelect = vi.fn();
const mockDbUpdate = vi.fn();
const mockDbInsert = vi.fn();

vi.mock("@/lib/db", () => ({
  db: {
    select: () => mockDbSelect(),
    update: () => mockDbUpdate(),
    insert: () => mockDbInsert(),
  },
}));

vi.mock("@/lib/db/schema", () => ({
  users: { id: "id", clerkId: "clerkId", username: "username" },
  referrals: { referrerSlug: "referrerSlug", converted: "converted", createdAt: "createdAt", id: "id" },
  referralCodes: { code: "code", userId: "userId", id: "id", uses: "uses", successfulRefs: "successfulRefs", proMonthsEarned: "proMonthsEarned" },
  pages: { id: "id", slug: "slug" },
}));

vi.mock("drizzle-orm", () => ({
  eq: vi.fn((...args: unknown[]) => args),
  desc: vi.fn((col: unknown) => col),
  and: vi.fn((...args: unknown[]) => args),
  sql: vi.fn(),
}));

function createRequest(body: Record<string, unknown>) {
  return new NextRequest("http://localhost:3000/api/onboarding/complete", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

// Helper to build a chainable mock for select queries
function mockSelectChain(result: unknown[]) {
  const chain: Record<string, unknown> = {};
  chain.from = vi.fn().mockReturnValue(chain);
  chain.where = vi.fn().mockReturnValue(chain);
  chain.orderBy = vi.fn().mockReturnValue(chain);
  chain.limit = vi.fn().mockResolvedValue(result);
  // For simple .where() that resolves directly (no .orderBy/.limit)
  // We make .where() also a thenable
  const whereResult = vi.fn().mockReturnValue(chain);
  chain.where = whereResult;
  // Make the chain itself thenable for `await db.select().from().where()`
  chain.then = (resolve: (v: unknown) => void) => resolve(result);
  return chain;
}

function mockUpdateChain(result: unknown[] = []) {
  const chain: Record<string, unknown> = {};
  chain.set = vi.fn().mockReturnValue(chain);
  chain.where = vi.fn().mockReturnValue(chain);
  chain.returning = vi.fn().mockResolvedValue(result);
  chain.catch = vi.fn().mockReturnValue(chain);
  // Make thenable for catch chains
  chain.then = (resolve: (v: unknown) => void) => resolve(result);
  return chain;
}

function mockInsertChain(result: unknown[] = []) {
  const chain: Record<string, unknown> = {};
  chain.values = vi.fn().mockReturnValue(chain);
  chain.onConflictDoNothing = vi.fn().mockReturnValue(chain);
  chain.returning = vi.fn().mockResolvedValue(result);
  return chain;
}

const mockUser = {
  id: "user-1",
  clerkId: "clerk-1",
  username: "testuser",
  onboardingCompleted: false,
  plan: "free",
  trialEndsAt: null,
};

describe("POST /api/onboarding/complete", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.clearAllMocks();
  });

  it("returns 401 when not authenticated", async () => {
    mockAuth.mockResolvedValue({ userId: null });
    const { POST } = await import("@/app/api/onboarding/complete/route");
    const res = await POST(createRequest({ username: "newuser" }));
    expect(res.status).toBe(401);
    const data = await res.json();
    expect(data.error).toBe("Unauthorized");
  });

  it("returns 404 when user not found in database", async () => {
    mockAuth.mockResolvedValue({ userId: "clerk-unknown" });

    // First select: user lookup - returns empty
    const selectChain = mockSelectChain([]);
    mockDbSelect.mockReturnValue(selectChain);

    const { POST } = await import("@/app/api/onboarding/complete/route");
    const res = await POST(createRequest({ username: "newuser" }));
    expect(res.status).toBe(404);
    const data = await res.json();
    expect(data.error).toBe("User not found");
  });

  it("returns 400 for reserved username", async () => {
    mockAuth.mockResolvedValue({ userId: "clerk-1" });

    // User lookup returns existing user
    let selectCount = 0;
    mockDbSelect.mockImplementation(() => {
      selectCount++;
      if (selectCount === 1) return mockSelectChain([mockUser]);
      return mockSelectChain([]);
    });

    const { POST } = await import("@/app/api/onboarding/complete/route");
    const res = await POST(createRequest({ username: "admin" }));
    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.error).toBe("Bu kullanıcı adı kullanılamaz");
  });

  it("returns 400 for username with invalid characters", async () => {
    mockAuth.mockResolvedValue({ userId: "clerk-1" });

    let selectCount = 0;
    mockDbSelect.mockImplementation(() => {
      selectCount++;
      if (selectCount === 1) return mockSelectChain([mockUser]);
      return mockSelectChain([]);
    });

    const { POST } = await import("@/app/api/onboarding/complete/route");
    const res = await POST(createRequest({ username: "user@name!" }));
    expect(res.status).toBe(400);
  });

  it("returns 400 for username too short", async () => {
    mockAuth.mockResolvedValue({ userId: "clerk-1" });

    let selectCount = 0;
    mockDbSelect.mockImplementation(() => {
      selectCount++;
      if (selectCount === 1) return mockSelectChain([mockUser]);
      return mockSelectChain([]);
    });

    const { POST } = await import("@/app/api/onboarding/complete/route");
    const res = await POST(createRequest({ username: "ab" }));
    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.error).toBe("En az 3 karakter olmalı");
  });

  it("returns 400 for username too long", async () => {
    mockAuth.mockResolvedValue({ userId: "clerk-1" });

    let selectCount = 0;
    mockDbSelect.mockImplementation(() => {
      selectCount++;
      if (selectCount === 1) return mockSelectChain([mockUser]);
      return mockSelectChain([]);
    });

    const { POST } = await import("@/app/api/onboarding/complete/route");
    const res = await POST(createRequest({ username: "a".repeat(16) }));
    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.error).toBe("En fazla 15 karakter olabilir");
  });

  it("returns 409 when username already taken by another user", async () => {
    mockAuth.mockResolvedValue({ userId: "clerk-1" });

    let selectCount = 0;
    mockDbSelect.mockImplementation(() => {
      selectCount++;
      if (selectCount === 1) return mockSelectChain([mockUser]); // current user
      if (selectCount === 2) return mockSelectChain([{ id: "other-user" }]); // username taken
      return mockSelectChain([]);
    });

    const { POST } = await import("@/app/api/onboarding/complete/route");
    const res = await POST(createRequest({ username: "takenname" }));
    expect(res.status).toBe(409);
    const data = await res.json();
    expect(data.error).toBe("Bu kullanıcı adı zaten kullanılıyor");
  });

  it("handles unique constraint violation (race condition) with 409", async () => {
    mockAuth.mockResolvedValue({ userId: "clerk-1" });

    let selectCount = 0;
    mockDbSelect.mockImplementation(() => {
      selectCount++;
      if (selectCount === 1) return mockSelectChain([mockUser]); // user lookup
      if (selectCount === 2) return mockSelectChain([]); // username not taken
      if (selectCount === 3) return mockSelectChain([]); // page slug not taken
      return mockSelectChain([]);
    });

    // Simulate DB unique constraint error
    const updateChain: Record<string, unknown> = {};
    updateChain.set = vi.fn().mockReturnValue(updateChain);
    updateChain.where = vi.fn().mockReturnValue(updateChain);
    updateChain.returning = vi.fn().mockRejectedValue({ code: "23505" });
    mockDbUpdate.mockReturnValue(updateChain);

    const { POST } = await import("@/app/api/onboarding/complete/route");
    const res = await POST(createRequest({ username: "racecond" }));
    expect(res.status).toBe(409);
  });

  it("returns 409 when username conflicts with existing page slug", async () => {
    mockAuth.mockResolvedValue({ userId: "clerk-1" });

    let selectCount = 0;
    mockDbSelect.mockImplementation(() => {
      selectCount++;
      if (selectCount === 1) return mockSelectChain([mockUser]); // user lookup
      if (selectCount === 2) return mockSelectChain([]); // no username conflict
      if (selectCount === 3) return mockSelectChain([{ id: "page-1" }]); // page slug conflict!
      return mockSelectChain([]);
    });

    const { POST } = await import("@/app/api/onboarding/complete/route");
    const res = await POST(createRequest({ username: "mypage" }));
    expect(res.status).toBe(409);
    const data = await res.json();
    expect(data.error).toBe("Bu kullanıcı adı zaten kullanılıyor");
  });

  it("completes onboarding successfully with valid data", async () => {
    mockAuth.mockResolvedValue({ userId: "clerk-1" });

    const updatedUser = { ...mockUser, username: "newname", onboardingCompleted: true };

    let selectCount = 0;
    mockDbSelect.mockImplementation(() => {
      selectCount++;
      if (selectCount === 1) return mockSelectChain([mockUser]); // user lookup
      if (selectCount === 2) return mockSelectChain([]); // username check (not taken)
      if (selectCount === 3) return mockSelectChain([]); // page slug check (not taken)
      if (selectCount === 4) return mockSelectChain([]); // referral code check
      return mockSelectChain([]);
    });

    const updateChain = mockUpdateChain([updatedUser]);
    mockDbUpdate.mockReturnValue(updateChain);

    const insertChain = mockInsertChain([{ id: "code-1", code: "tikla-abc123" }]);
    mockDbInsert.mockReturnValue(insertChain);

    const { POST } = await import("@/app/api/onboarding/complete/route");
    const res = await POST(createRequest({
      username: "newname",
      displayName: "New Name",
      bio: "Hello world",
    }));
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.user).toBeDefined();
  });

  it("handles onboarding without username (keeps current)", async () => {
    mockAuth.mockResolvedValue({ userId: "clerk-1" });

    let selectCount = 0;
    mockDbSelect.mockImplementation(() => {
      selectCount++;
      if (selectCount === 1) return mockSelectChain([mockUser]);
      if (selectCount === 2) return mockSelectChain([]); // referral code check
      return mockSelectChain([]);
    });

    const updateChain = mockUpdateChain([{ ...mockUser, onboardingCompleted: true }]);
    mockDbUpdate.mockReturnValue(updateChain);
    const insertChain = mockInsertChain([{ id: "code-1", code: "tikla-xyz789" }]);
    mockDbInsert.mockReturnValue(insertChain);

    const { POST } = await import("@/app/api/onboarding/complete/route");
    const res = await POST(createRequest({ displayName: "My Name" }));
    expect(res.status).toBe(200);
  });
});
