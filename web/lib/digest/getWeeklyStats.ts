import { db } from "@/lib/db";
import { clickAggregates, links, users } from "@/lib/db/schema";
import { eq, and, gte, lte, sql, desc } from "drizzle-orm";

export interface WeeklyStats {
  totalClicks: number;
  prevClicks: number;
  changePercent: number;
  topLink: { name: string; clicks: number } | null;
  deviceBreakdown: { ios: number; android: number; desktop: number };
  platformBreakdown: { instagram: number; tiktok: number; other: number };
  plan: string;
}

export async function getWeeklyStats(
  userId: string,
  weekStart: Date,
  weekEnd: Date,
): Promise<WeeklyStats> {
  // Get user plan
  const [user] = await db
    .select({ plan: users.plan })
    .from(users)
    .where(eq(users.id, userId));

  if (!user) throw new Error(`User not found: ${userId}`);

  // Previous week boundaries
  const prevWeekStart = new Date(weekStart);
  prevWeekStart.setDate(prevWeekStart.getDate() - 7);
  const prevWeekEnd = new Date(weekStart);
  prevWeekEnd.setMilliseconds(prevWeekEnd.getMilliseconds() - 1);

  // This week's aggregates
  const thisWeekRows = await db
    .select({
      linkId: clickAggregates.linkId,
      clicks: clickAggregates.clicks,
      deviceBreakdown: clickAggregates.deviceBreakdown,
      topReferrers: clickAggregates.topReferrers,
    })
    .from(clickAggregates)
    .where(
      and(
        eq(clickAggregates.userId, userId),
        gte(clickAggregates.date, weekStart),
        lte(clickAggregates.date, weekEnd),
      ),
    );

  // Previous week's total clicks
  const [prevResult] = await db
    .select({ total: sql<number>`coalesce(sum(${clickAggregates.clicks}), 0)` })
    .from(clickAggregates)
    .where(
      and(
        eq(clickAggregates.userId, userId),
        gte(clickAggregates.date, prevWeekStart),
        lte(clickAggregates.date, prevWeekEnd),
      ),
    );

  const prevClicks = Number(prevResult?.total ?? 0);

  // Aggregate this week
  let totalClicks = 0;
  const linkClickMap = new Map<string, number>();
  let mobileTotal = 0;
  let desktopTotal = 0;
  let tabletTotal = 0;
  const referrerCounts: Record<string, number> = {};

  for (const row of thisWeekRows) {
    const clicks = row.clicks ?? 0;
    totalClicks += clicks;

    // Per-link aggregation
    const existing = linkClickMap.get(row.linkId) ?? 0;
    linkClickMap.set(row.linkId, existing + clicks);

    // Device breakdown
    if (row.deviceBreakdown) {
      mobileTotal += row.deviceBreakdown.mobile ?? 0;
      desktopTotal += row.deviceBreakdown.desktop ?? 0;
      tabletTotal += row.deviceBreakdown.tablet ?? 0;
    }

    // Referrer aggregation
    if (row.topReferrers) {
      for (const [ref, count] of Object.entries(row.topReferrers)) {
        referrerCounts[ref] = (referrerCounts[ref] ?? 0) + count;
      }
    }
  }

  // Change percent
  const changePercent =
    prevClicks > 0
      ? Math.round(((totalClicks - prevClicks) / prevClicks) * 100)
      : totalClicks > 0
        ? 100
        : 0;

  // Top link
  let topLink: WeeklyStats["topLink"] = null;
  if (linkClickMap.size > 0) {
    const [topLinkId, topLinkClicks] = [...linkClickMap.entries()].sort(
      (a, b) => b[1] - a[1],
    )[0];

    const [linkRow] = await db
      .select({ title: links.title })
      .from(links)
      .where(eq(links.id, topLinkId));

    topLink = {
      name: linkRow?.title ?? "Silinmiş link",
      clicks: topLinkClicks,
    };
  }

  // Device breakdown as percentages (mobile = iOS + Android approximation)
  // clickAggregates stores mobile/desktop/tablet; we split mobile into iOS/Android roughly 50/50
  const deviceTotal = mobileTotal + desktopTotal + tabletTotal;
  const iosPercent =
    deviceTotal > 0 ? Math.round((mobileTotal * 50) / deviceTotal) : 0;
  const androidPercent =
    deviceTotal > 0 ? Math.round((mobileTotal * 50) / deviceTotal) : 0;
  const desktopPercent =
    deviceTotal > 0
      ? Math.round(((desktopTotal + tabletTotal) * 100) / deviceTotal)
      : 0;

  // Platform breakdown from referrers
  const totalReferrers = Object.values(referrerCounts).reduce(
    (a, b) => a + b,
    0,
  );
  let instagramCount = 0;
  let tiktokCount = 0;
  for (const [ref, count] of Object.entries(referrerCounts)) {
    const r = ref.toLowerCase();
    if (r.includes("instagram") || r.includes("ig.")) instagramCount += count;
    else if (r.includes("tiktok")) tiktokCount += count;
  }
  const otherPlatformCount = totalReferrers - instagramCount - tiktokCount;

  const instagramPercent =
    totalReferrers > 0
      ? Math.round((instagramCount / totalReferrers) * 100)
      : 0;
  const tiktokPercent =
    totalReferrers > 0
      ? Math.round((tiktokCount / totalReferrers) * 100)
      : 0;
  const otherPercent =
    totalReferrers > 0
      ? Math.round((otherPlatformCount / totalReferrers) * 100)
      : 0;

  return {
    totalClicks,
    prevClicks,
    changePercent,
    topLink,
    deviceBreakdown: {
      ios: iosPercent,
      android: androidPercent,
      desktop: desktopPercent,
    },
    platformBreakdown: {
      instagram: instagramPercent,
      tiktok: tiktokPercent,
      other: otherPercent,
    },
    plan: user.plan,
  };
}
