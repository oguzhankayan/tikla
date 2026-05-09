import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, unauthorizedResponse } from "@/lib/admin";
import { db } from "@/lib/db";
import { users, links } from "@/lib/db/schema";
import { eq, ilike, or, sql, count, desc, asc } from "drizzle-orm";

export async function GET(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return unauthorizedResponse();

  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q") || "";
  const page = Math.max(1, parseInt(searchParams.get("page") || "1"));
  const limit = Math.min(100, Math.max(1, parseInt(searchParams.get("limit") || "50")));
  const sortBy = searchParams.get("sort") || "createdAt";
  const planFilter = searchParams.get("plan") || "";
  const offset = (page - 1) * limit;

  let where;
  if (q) {
    const pattern = `%${q}%`;
    where = or(
      ilike(users.username, pattern),
      ilike(users.displayName, pattern),
      ilike(users.email, pattern)
    );
  }

  if (planFilter) {
    const planWhere = eq(users.plan, planFilter as "free" | "starter" | "pro" | "business");
    where = where ? sql`${where} AND ${planWhere}` : planWhere;
  }

  const clickCountSub = db
    .select({
      userId: links.userId,
      totalClicks: sql<number>`coalesce(sum(${links.clickCount}), 0)`.as("total_clicks"),
    })
    .from(links)
    .groupBy(links.userId)
    .as("click_counts");

  const orderClause =
    sortBy === "username"
      ? asc(users.username)
      : sortBy === "clicks"
        ? desc(clickCountSub.totalClicks)
        : desc(users.createdAt);

  const [results, [total]] = await Promise.all([
    db
      .select({
        id: users.id,
        clerkId: users.clerkId,
        username: users.username,
        displayName: users.displayName,
        email: users.email,
        avatarUrl: users.avatarUrl,
        plan: users.plan,
        createdAt: users.createdAt,
        totalClicks: sql<number>`coalesce(${clickCountSub.totalClicks}, 0)`,
      })
      .from(users)
      .leftJoin(clickCountSub, eq(users.id, clickCountSub.userId))
      .where(where)
      .orderBy(orderClause)
      .limit(limit)
      .offset(offset),
    db
      .select({ value: count() })
      .from(users)
      .where(where),
  ]);

  return NextResponse.json({
    users: results,
    total: total?.value ?? 0,
    page,
    limit,
    totalPages: Math.ceil((total?.value ?? 0) / limit),
  });
}
