import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { deeplinkClicks } from "@/lib/db/schema";
import { eq, and, gte, sql } from "drizzle-orm";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Oturum bulunamadı. Sayfayı yenileyip tekrar dene." }, { status: 401 });
    }

    const now = new Date();
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    // Weekly successful app opens
    const [weeklyResult] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(deeplinkClicks)
      .where(
        and(
          eq(deeplinkClicks.userId, user.id),
          eq(deeplinkClicks.strategySuccess, true),
          gte(deeplinkClicks.createdAt, sevenDaysAgo)
        )
      );

    // Per-link success rates (last 30 days)
    const linkStats = await db
      .select({
        linkId: deeplinkClicks.linkId,
        total: sql<number>`count(*)::int`,
        successful: sql<number>`count(*) filter (where ${deeplinkClicks.strategySuccess} = true)::int`,
      })
      .from(deeplinkClicks)
      .where(
        and(
          eq(deeplinkClicks.userId, user.id),
          gte(deeplinkClicks.createdAt, thirtyDaysAgo)
        )
      )
      .groupBy(deeplinkClicks.linkId);

    const linkSuccessRates: Record<string, { total: number; successful: number; rate: number }> = {};
    for (const stat of linkStats) {
      if (stat.linkId) {
        linkSuccessRates[stat.linkId] = {
          total: stat.total,
          successful: stat.successful,
          rate: stat.total > 0 ? Math.round((stat.successful / stat.total) * 100) : 0,
        };
      }
    }

    return NextResponse.json({
      weeklyAppOpens: weeklyResult?.count ?? 0,
      linkSuccessRates,
    });
  } catch {
    return NextResponse.json({ weeklyAppOpens: 0, linkSuccessRates: {} });
  }
}
