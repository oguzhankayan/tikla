import { NextResponse } from "next/server";
import { requireAdmin, unauthorizedResponse } from "@/lib/admin";
import { db } from "@/lib/db";
import { users, links, subscriptions } from "@/lib/db/schema";
import { count, sql, eq } from "drizzle-orm";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return unauthorizedResponse();

  const [[userCount], [linkCount], planDist, recentUsers] = await Promise.all([
    db.select({ value: count() }).from(users),
    db.select({ value: count() }).from(links),
    db
      .select({
        plan: users.plan,
        count: count(),
      })
      .from(users)
      .groupBy(users.plan),
    db
      .select({
        id: users.id,
        username: users.username,
        displayName: users.displayName,
        email: users.email,
        plan: users.plan,
        createdAt: users.createdAt,
      })
      .from(users)
      .orderBy(sql`${users.createdAt} desc`)
      .limit(10),
  ]);

  const totalClicks = await db
    .select({ value: sql<number>`coalesce(sum(${links.clickCount}), 0)` })
    .from(links);

  return NextResponse.json({
    totalUsers: userCount?.value ?? 0,
    totalLinks: linkCount?.value ?? 0,
    totalClicks: Number(totalClicks[0]?.value ?? 0),
    planDistribution: planDist,
    recentUsers,
  });
}
