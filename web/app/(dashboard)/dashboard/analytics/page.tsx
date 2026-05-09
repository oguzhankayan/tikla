import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { links, clickAggregates, pages, pageLinks } from "@/lib/db/schema";
import { eq, desc, inArray, and } from "drizzle-orm";
import { querySQL } from "@/lib/analytics/tinybird";
import { AnalyticsClient } from "./analytics-client";

interface Props {
  searchParams: Promise<{ page?: string; days?: string }>;
}

// Plan-based date range limits (in days)
const PLAN_DAY_LIMITS: Record<string, number> = {
  free: 7,
  pro: 90,
  business: 365,
};

export default async function AnalyticsPage({ searchParams }: Props) {
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in");

  const { page: selectedPageId, days: daysParam } = await searchParams;

  // Enforce plan-based date range
  const maxDays = PLAN_DAY_LIMITS[user.plan] ?? 7;
  const requestedDays = Math.max(1, parseInt(daysParam || "7", 10) || 7);
  const days = Math.min(requestedDays, maxDays);

  // Fetch user's pages for the selector
  const userPages = await db
    .select({ id: pages.id, title: pages.title, slug: pages.slug, isMain: pages.isMain })
    .from(pages)
    .where(eq(pages.userId, user.id))
    .orderBy(desc(pages.isMain));

  // Determine which links to include
  let filteredLinkIds: string[] | null = null;

  if (selectedPageId && selectedPageId !== "all") {
    const pageLinkRows = await db
      .select({ linkId: pageLinks.linkId })
      .from(pageLinks)
      .where(eq(pageLinks.pageId, selectedPageId));

    filteredLinkIds = pageLinkRows.map((r) => r.linkId);
  }

  // Fetch links (all or filtered by page)
  let userLinks;
  if (filteredLinkIds !== null) {
    userLinks = filteredLinkIds.length > 0
      ? await db
          .select()
          .from(links)
          .where(and(eq(links.userId, user.id), inArray(links.id, filteredLinkIds)))
          .orderBy(desc(links.clickCount))
      : [];
  } else {
    userLinks = await db
      .select()
      .from(links)
      .where(eq(links.userId, user.id))
      .orderBy(desc(links.clickCount));
  }

  const totalClicks = userLinks.reduce((sum, l) => sum + (l.clickCount ?? 0), 0);

  const topLinksData = userLinks.slice(0, 5).map((l) => ({
    name: l.title,
    clicks: l.clickCount ?? 0,
    percentage: totalClicks > 0 ? Math.round(((l.clickCount ?? 0) / totalClicks) * 100) : 0,
  }));

  let countryBreakdown: Record<string, number> = {};
  let referrerBreakdown: Record<string, number> = {};
  let deviceBreakdown = { mobile: 0, desktop: 0, tablet: 0 };
  let totalUnique = 0;

  // Build aggregate query condition
  const linkIdsForAggregates = filteredLinkIds !== null ? filteredLinkIds : userLinks.map((l) => l.id);

  if (linkIdsForAggregates.length > 0) {
    try {
      const rows = await db
        .select({
          clicks: clickAggregates.clicks,
          uniqueClicks: clickAggregates.uniqueClicks,
          topCountries: clickAggregates.topCountries,
          topReferrers: clickAggregates.topReferrers,
          deviceBreakdown: clickAggregates.deviceBreakdown,
        })
        .from(clickAggregates)
        .where(
          and(
            eq(clickAggregates.userId, user.id),
            inArray(clickAggregates.linkId, linkIdsForAggregates)
          )
        );

      for (const row of rows) {
        totalUnique += row.uniqueClicks ?? 0;

        const countries = (row.topCountries ?? {}) as Record<string, number>;
        for (const [code, count] of Object.entries(countries)) {
          countryBreakdown[code] = (countryBreakdown[code] ?? 0) + count;
        }

        const referrers = (row.topReferrers ?? {}) as Record<string, number>;
        for (const [url, count] of Object.entries(referrers)) {
          referrerBreakdown[url] = (referrerBreakdown[url] ?? 0) + count;
        }

        const devices = (row.deviceBreakdown ?? {}) as { mobile?: number; desktop?: number; tablet?: number };
        deviceBreakdown.mobile += devices.mobile ?? 0;
        deviceBreakdown.desktop += devices.desktop ?? 0;
        deviceBreakdown.tablet += devices.tablet ?? 0;
      }
    } catch {
      // Breakdown data unavailable — page still renders with basic stats
    }
  }

  // ─── Query Tinybird for profile views, unique visitors & breakdowns ───
  let pageViews = 0;
  let uniqueVisitors = 0;

  const dailyData: { date: string; views: number; visitors: number }[] = [];

  const escapedUserId = user.id.replace(/'/g, "\\'");
  const dateFilter = `user_id = '${escapedUserId}' AND timestamp >= now() - interval ${days} day`;

  try {
    const [viewsResult, countryResult, deviceResult, referrerResult, dailyResult] = await Promise.all([
      querySQL(
        `SELECT count() AS views, uniq(ip) AS unique_visitors FROM page_view_events WHERE ${dateFilter}`
      ),
      querySQL(
        `SELECT country, count() AS cnt FROM page_view_events WHERE ${dateFilter} AND country != 'unknown' GROUP BY country ORDER BY cnt DESC LIMIT 20`
      ),
      querySQL(
        `SELECT device_type, count() AS cnt FROM page_view_events WHERE ${dateFilter} GROUP BY device_type ORDER BY cnt DESC`
      ),
      querySQL(
        `SELECT referrer, count() AS cnt FROM page_view_events WHERE ${dateFilter} AND referrer != 'direct' GROUP BY referrer ORDER BY cnt DESC LIMIT 20`
      ),
      querySQL(
        `SELECT toDate(timestamp) AS day, count() AS views, uniq(ip) AS visitors FROM page_view_events WHERE ${dateFilter} GROUP BY day ORDER BY day ASC`
      ),
    ]);

    if (viewsResult?.data?.[0]) {
      pageViews = Number(viewsResult.data[0].views ?? 0);
      uniqueVisitors = Number(viewsResult.data[0].unique_visitors ?? 0);
    }

    if (countryResult?.data) {
      for (const row of countryResult.data) {
        const code = String(row.country ?? "");
        const cnt = Number(row.cnt ?? 0);
        if (code) countryBreakdown[code] = (countryBreakdown[code] ?? 0) + cnt;
      }
    }

    if (deviceResult?.data) {
      for (const row of deviceResult.data) {
        const type = String(row.device_type ?? "").toLowerCase();
        const cnt = Number(row.cnt ?? 0);
        if (type === "mobile") deviceBreakdown.mobile += cnt;
        else if (type === "desktop") deviceBreakdown.desktop += cnt;
        else if (type === "tablet") deviceBreakdown.tablet += cnt;
      }
    }

    if (referrerResult?.data) {
      for (const row of referrerResult.data) {
        const ref = String(row.referrer ?? "");
        const cnt = Number(row.cnt ?? 0);
        if (ref) referrerBreakdown[ref] = (referrerBreakdown[ref] ?? 0) + cnt;
      }
    }
    // Build daily chart data
    if (dailyResult?.data) {
      for (const row of dailyResult.data) {
        dailyData.push({
          date: String(row.day ?? ""),
          views: Number(row.views ?? 0),
          visitors: Number(row.visitors ?? 0),
        });
      }
    }
  } catch {
    uniqueVisitors = totalUnique;
  }

  if (uniqueVisitors === 0 && totalUnique > 0) {
    uniqueVisitors = totalUnique;
  }

  // Fill missing days with zeros
  const filledDaily: { date: string; views: number; visitors: number }[] = [];
  const dailyMap = new Map(dailyData.map((d) => [d.date, d]));
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    filledDaily.push(dailyMap.get(key) ?? { date: key, views: 0, visitors: 0 });
  }

  return (
    <AnalyticsClient
      stats={{
        pageViews,
        linkClicks: totalClicks,
        clickRate: uniqueVisitors > 0 ? Math.round((totalClicks / uniqueVisitors) * 100) : 0,
        uniqueVisitors,
      }}
      topLinks={topLinksData}
      countryBreakdown={countryBreakdown}
      referrerBreakdown={referrerBreakdown}
      deviceBreakdown={deviceBreakdown}
      pages={userPages.map((p) => ({
        id: p.id,
        title: p.title,
        slug: p.slug,
        isMain: p.isMain,
      }))}
      selectedPageId={selectedPageId || "all"}
      dailyData={filledDaily}
      days={days}
      maxDays={maxDays}
      userPlan={user.plan}
    />
  );
}
