import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { users, clickAggregates, links } from "@/lib/db/schema";
import { eq, and, desc, sql } from "drizzle-orm";

// Simple in-memory rate limiter: 30 requests per minute per user
const RATE_LIMIT_WINDOW_MS = 60 * 1000;
const RATE_LIMIT_MAX = 30;
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

function isRateLimited(userId: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(userId);

  if (!entry || now >= entry.resetAt) {
    rateLimitMap.set(userId, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return false;
  }

  entry.count++;
  return entry.count > RATE_LIMIT_MAX;
}

// Clean up expired entries every 5 minutes
const CLEANUP_INTERVAL = 5 * 60 * 1000;
let lastCleanup = Date.now();

function cleanupRateLimits() {
  const now = Date.now();
  if (now - lastCleanup < CLEANUP_INTERVAL) return;
  lastCleanup = now;
  for (const [key, entry] of rateLimitMap) {
    if (now >= entry.resetAt) rateLimitMap.delete(key);
  }
}

export async function GET(request: NextRequest) {
  try {
    const { userId: clerkId } = await auth();

    if (!clerkId) {
      return NextResponse.json({ error: "Oturum bulunamadı. Sayfayı yenileyip tekrar dene." }, { status: 401 });
    }

    // Clean up expired rate limit entries
    cleanupRateLimits();

    // Rate limit check
    if (isRateLimited(clerkId)) {
      return NextResponse.json(
        { error: "Too many requests. Please try again later." },
        { status: 429 }
      );
    }

    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.clerkId, clerkId));

    if (!user) {
      return NextResponse.json({ error: "Hesap bulunamadı." }, { status: 404 });
    }

    // Parse days query param (default 7)
    const { searchParams } = new URL(request.url);
    const days = Math.min(
      Math.max(parseInt(searchParams.get("days") || "7", 10) || 7, 1),
      365
    );

    const sinceDate = new Date();
    sinceDate.setDate(sinceDate.getDate() - days);

    // Fetch click aggregates for this user's links
    const aggregates = await db
      .select({
        linkId: clickAggregates.linkId,
        date: clickAggregates.date,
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
          sql`${clickAggregates.date} >= ${sinceDate}`
        )
      )
      .orderBy(desc(clickAggregates.date));

    // Also fetch total click counts per link
    const userLinks = await db
      .select({
        id: links.id,
        title: links.title,
        url: links.url,
        clickCount: links.clickCount,
      })
      .from(links)
      .where(eq(links.userId, user.id));

    // Calculate totals
    const totalClicks = aggregates.reduce(
      (sum, a) => sum + (a.clicks || 0),
      0
    );
    const totalUniqueClicks = aggregates.reduce(
      (sum, a) => sum + (a.uniqueClicks || 0),
      0
    );

    return NextResponse.json({
      days,
      totalClicks,
      totalUniqueClicks,
      links: userLinks,
      daily: aggregates,
    });
  } catch (error) {
    console.error("Error fetching click analytics:", error);
    return NextResponse.json(
      { error: "Analitik verileri alınırken bir sorun oluştu." },
      { status: 500 }
    );
  }
}
