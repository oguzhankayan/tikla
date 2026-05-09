import { db } from "@/lib/db";
import { clickAggregates, links } from "@/lib/db/schema";
import { eq, and, sql } from "drizzle-orm";
import { queryAnalytics } from "@/lib/analytics/tinybird";

export async function runAggregateClicks(days = 1) {
  // Check if Tinybird is configured
  if (!process.env.TINYBIRD_API_URL || !process.env.TINYBIRD_ADMIN_TOKEN) {
    return await aggregateFromDb(days);
  }

  try {
    const result = await queryAnalytics("click_aggregates_daily", {
      days: String(days),
    });

    if (!result) {
      return await aggregateFromDb(days);
    }

    const data = result as {
      data?: Array<{
        link_id: string;
        user_id: string;
        date: string;
        clicks: number;
        unique_clicks: number;
        top_countries: Record<string, number>;
        top_referrers: Record<string, number>;
        device_breakdown: { mobile: number; desktop: number; tablet: number };
      }>;
    };

    if (!data.data || data.data.length === 0) {
      return await aggregateFromDb(days);
    }

    let upserted = 0;
    for (const row of data.data) {
      const dateVal = new Date(row.date);

      const existing = await db
        .select({ id: clickAggregates.id })
        .from(clickAggregates)
        .where(
          and(
            eq(clickAggregates.linkId, row.link_id),
            eq(clickAggregates.date, dateVal)
          )
        )
        .limit(1);

      if (existing.length > 0) {
        await db
          .update(clickAggregates)
          .set({
            clicks: row.clicks,
            uniqueClicks: row.unique_clicks,
            topCountries: row.top_countries,
            topReferrers: row.top_referrers,
            deviceBreakdown: row.device_breakdown,
          })
          .where(eq(clickAggregates.id, existing[0].id));
      } else {
        await db.insert(clickAggregates).values({
          linkId: row.link_id,
          userId: row.user_id,
          date: dateVal,
          clicks: row.clicks,
          uniqueClicks: row.unique_clicks,
          topCountries: row.top_countries,
          topReferrers: row.top_referrers,
          deviceBreakdown: row.device_breakdown,
        });
      }
      upserted++;
    }

    return { source: "tinybird", days, upserted };
  } catch (error) {
    console.error("Error in click aggregation:", error);
    return await aggregateFromDb(days);
  }
}

async function aggregateFromDb(days: number) {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  const activeLinks = await db
    .select({
      id: links.id,
      userId: links.userId,
      clickCount: links.clickCount,
    })
    .from(links)
    .where(sql`${links.clickCount} > 0`);

  let upserted = 0;
  for (const link of activeLinks) {
    const existing = await db
      .select({ id: clickAggregates.id })
      .from(clickAggregates)
      .where(
        and(
          eq(clickAggregates.linkId, link.id),
          eq(clickAggregates.date, today)
        )
      )
      .limit(1);

    if (existing.length === 0) {
      await db.insert(clickAggregates).values({
        linkId: link.id,
        userId: link.userId,
        date: today,
        clicks: link.clickCount ?? 0,
        uniqueClicks: 0,
        topCountries: {},
        topReferrers: {},
        deviceBreakdown: { mobile: 0, desktop: 0, tablet: 0 },
      });
      upserted++;
    }
  }

  return { source: "db_fallback", days, upserted };
}
