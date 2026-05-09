import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { users, links, clickAggregates, pages, pageLinks } from "@/lib/db/schema";
import { eq, and, desc, sql, inArray } from "drizzle-orm";
import { PLAN_LIMITS, getEffectivePlan, type PlanType } from "@/lib/plan-limits";

const TINYBIRD_API_URL = process.env.TINYBIRD_API_URL || "https://api.europe-west2.gcp.tinybird.co";
const TINYBIRD_ADMIN_TOKEN = process.env.TINYBIRD_ADMIN_TOKEN;

async function queryTinybird(sqlQuery: string) {
  if (!TINYBIRD_ADMIN_TOKEN) return null;
  try {
    const res = await fetch(
      `${TINYBIRD_API_URL}/v0/sql?q=${encodeURIComponent(sqlQuery + " FORMAT JSON")}`,
      {
        headers: { Authorization: `Bearer ${TINYBIRD_ADMIN_TOKEN}` },
        next: { revalidate: 60 },
      }
    );
    if (!res.ok) return null;
    const json = await res.json();
    return json.data ?? [];
  } catch {
    return null;
  }
}

export async function GET(request: NextRequest) {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const [user] = await db.select().from(users).where(eq(users.clerkId, clerkId));
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Parse query params
    const { searchParams } = new URL(request.url);
    const effectivePlan = getEffectivePlan((user.plan as PlanType) ?? "free", user.trialEndsAt);
    const maxDays = PLAN_LIMITS[effectivePlan].analyticsRetentionDays;
    const requestedDays = Math.min(
      Math.max(parseInt(searchParams.get("days") || "7", 10) || 7, 1),
      maxDays
    );
    const pageId = searchParams.get("pageId") || null;

    // Build Tinybird date filter
    const dateFilter = `timestamp >= now() - INTERVAL ${requestedDays} DAY`;

    // Build user filter — if pageId specified, find the page's username/slug
    let tinybirdUserFilter = `user_id = '${user.id}'`;
    let dbLinkFilter = eq(links.userId, user.id);

    if (pageId) {
      // Get page slug for Tinybird filtering (page_view_events track by username)
      const [page] = await db.select().from(pages).where(eq(pages.id, pageId));
      if (page) {
        tinybirdUserFilter = `username = '${page.slug}'`;
      }

      // Get link IDs for this page
      const pageLinkRows = await db
        .select({ linkId: pageLinks.linkId })
        .from(pageLinks)
        .where(eq(pageLinks.pageId, pageId));
      const pageLinkIds = pageLinkRows.map((r) => r.linkId);
      if (pageLinkIds.length > 0) {
        // We'll filter links by these IDs below
      }
    }

    // Run all queries in parallel
    const [
      // Tinybird: page view stats
      viewsResult,
      dailyViewsResult,
      countryResult,
      deviceResult,
      referrerResult,
      // DB: link data
      userLinks,
      aggregates,
    ] = await Promise.all([
      // 1. Total views + unique visitors
      queryTinybird(
        `SELECT count() AS views, uniq(ip) AS unique_visitors FROM page_view_events WHERE ${tinybirdUserFilter} AND ${dateFilter}`
      ),
      // 2. Daily views
      queryTinybird(
        `SELECT toDate(timestamp) AS date, count() AS views, uniq(ip) AS unique_visitors FROM page_view_events WHERE ${tinybirdUserFilter} AND ${dateFilter} GROUP BY date ORDER BY date`
      ),
      // 3. Countries
      queryTinybird(
        `SELECT country, count() AS views FROM page_view_events WHERE ${tinybirdUserFilter} AND ${dateFilter} GROUP BY country ORDER BY views DESC LIMIT 10`
      ),
      // 4. Devices
      queryTinybird(
        `SELECT device_type, count() AS views FROM page_view_events WHERE ${tinybirdUserFilter} AND ${dateFilter} GROUP BY device_type ORDER BY views DESC`
      ),
      // 5. Referrers
      queryTinybird(
        `SELECT referrer, count() AS views FROM page_view_events WHERE ${tinybirdUserFilter} AND ${dateFilter} AND referrer != '' AND referrer != 'direct' GROUP BY referrer ORDER BY views DESC LIMIT 10`
      ),
      // 6. User's links with click counts
      db
        .select({
          id: links.id,
          title: links.title,
          url: links.url,
          clickCount: links.clickCount,
        })
        .from(links)
        .where(eq(links.userId, user.id)),
      // 7. Click aggregates from DB
      db
        .select()
        .from(clickAggregates)
        .where(
          and(
            eq(clickAggregates.userId, user.id),
            sql`${clickAggregates.date} >= NOW() - INTERVAL '${sql.raw(String(requestedDays))} days'`
          )
        )
        .orderBy(desc(clickAggregates.date)),
    ]);

    // Process Tinybird results
    const pageViews = Number(viewsResult?.[0]?.views ?? 0);
    const uniqueVisitors = Number(viewsResult?.[0]?.unique_visitors ?? 0);

    // Link clicks total
    const linkClicks = userLinks.reduce((sum, l) => sum + (l.clickCount ?? 0), 0);

    // Click rate
    const clickRate = uniqueVisitors > 0
      ? Math.round((linkClicks / uniqueVisitors) * 100 * 10) / 10
      : 0;

    // Daily data (from Tinybird page views)
    const daily = (dailyViewsResult ?? []).map((d: Record<string, unknown>) => ({
      date: String(d.date),
      views: Number(d.views ?? 0),
      uniqueVisitors: Number(d.unique_visitors ?? 0),
    }));

    // Countries
    const countries = (countryResult ?? []).map((c: Record<string, unknown>) => ({
      country: String(c.country ?? ""),
      count: Number(c.views ?? 0),
    }));

    // Devices
    const deviceMap: Record<string, number> = {};
    for (const d of (deviceResult ?? []) as Array<Record<string, unknown>>) {
      deviceMap[String(d.device_type ?? "unknown")] = Number(d.views ?? 0);
    }
    const devices = {
      mobile: deviceMap["mobile"] ?? 0,
      desktop: deviceMap["desktop"] ?? 0,
      tablet: deviceMap["tablet"] ?? 0,
    };

    // Referrers — clean up URLs to domain names
    const referrerMap = new Map<string, number>();
    for (const r of (referrerResult ?? []) as Array<Record<string, unknown>>) {
      const raw = String(r.referrer ?? "");
      const views = Number(r.views ?? 0);
      // Extract domain from URL
      let domain = raw;
      try {
        const url = new URL(raw);
        domain = url.hostname.replace("www.", "");
      } catch {
        // keep raw
      }
      referrerMap.set(domain, (referrerMap.get(domain) ?? 0) + views);
    }
    const referrers = Array.from(referrerMap.entries())
      .map(([referrer, count]) => ({ referrer, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    // Top links
    const topLinks = userLinks
      .filter((l) => (l.clickCount ?? 0) > 0)
      .sort((a, b) => (b.clickCount ?? 0) - (a.clickCount ?? 0))
      .slice(0, 10)
      .map((l) => ({
        id: l.id,
        title: l.title,
        url: l.url,
        clickCount: l.clickCount ?? 0,
      }));

    return NextResponse.json({
      days: requestedDays,
      pageViews,
      uniqueVisitors,
      linkClicks,
      clickRate,
      daily,
      countries,
      devices,
      referrers,
      topLinks,
    });
  } catch (error) {
    console.error("[iOS Analytics] Error:", error);
    return NextResponse.json(
      { error: "Analitik verileri alınırken bir sorun oluştu." },
      { status: 500 }
    );
  }
}
