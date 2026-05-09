import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { pages, links, profiles, referralCodes, deeplinkClicks, pageLinks } from "@/lib/db/schema";
import { eq, asc, and, gte, sql } from "drizzle-orm";
import { MyTiklamClient } from "./my-tiklam-client";
import { getEffectivePlan } from "@/lib/plan-limits";

export default async function MyTiklamPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in");

  // Get user's pages
  let userPages = await db
    .select()
    .from(pages)
    .where(eq(pages.userId, user.id))
    .orderBy(asc(pages.createdAt));

  // If no pages exist, auto-create the main page.
  // NOTE: This write happens during SSR render intentionally — we need the page to exist
  // before we can render the dashboard. The onConflictDoNothing() call protects against
  // race conditions when multiple concurrent requests try to auto-create the same page.
  if (userPages.length === 0) {
    const [mainPage] = await db
      .insert(pages)
      .values({
        userId: user.id,
        title: user.displayName || `@${user.username}`,
        slug: user.username,
        isMain: true,
        isActive: true,
        themeId: "bloom",
        backgroundColor: "#0c0015",
        buttonColor: "#a855f7",
        buttonTextColor: "#ffffff",
        textColor: "#c4b5fd",
        titleColor: "#f5f3ff",
        fontFamily: "Outfit",
        wallpaperStyle: "gradient",
        gradientStartColor: "#0c0015",
        gradientEndColor: "#2e1065",
        buttonStyle: "pill",
        buttonShape: "pill",
      })
      .onConflictDoNothing()
      .returning();

    if (mainPage) {
      userPages = [mainPage];
    } else {
      // Slug conflict - try with a suffix
      const [fallback] = await db
        .select()
        .from(pages)
        .where(and(eq(pages.userId, user.id), eq(pages.isMain, true)));
      userPages = fallback ? [fallback] : [];
    }
  }

  // Get per-page link counts via pageLinks junction table
  const pageLinkCounts = await db
    .select({
      pageId: pageLinks.pageId,
      total: sql<number>`count(*)::int`,
    })
    .from(pageLinks)
    .groupBy(pageLinks.pageId);

  // Also get active counts per page
  const activePageLinkCounts = await db
    .select({
      pageId: pageLinks.pageId,
      total: sql<number>`count(*)::int`,
    })
    .from(pageLinks)
    .innerJoin(links, eq(pageLinks.linkId, links.id))
    .where(eq(links.isActive, true))
    .groupBy(pageLinks.pageId);

  const linkCountMap = new Map(pageLinkCounts.map((r) => [r.pageId, r.total]));
  const activeLinkCountMap = new Map(activePageLinkCounts.map((r) => [r.pageId, r.total]));

  // Get profile for preview
  const [profile] = await db
    .select()
    .from(profiles)
    .where(eq(profiles.userId, user.id));

  // Fetch weekly deep link app opens
  let weeklyAppOpens = 0;
  try {
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const [result] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(deeplinkClicks)
      .where(
        and(
          eq(deeplinkClicks.userId, user.id),
          eq(deeplinkClicks.strategySuccess, true),
          gte(deeplinkClicks.createdAt, sevenDaysAgo)
        )
      );
    weeklyAppOpens = result?.count ?? 0;
  } catch {
    // Table may not exist yet
  }

  // Fetch referral code
  let refCode: { code: string; successfulRefs: number | null; proMonthsEarned: number | null } | null = null;
  try {
    const [rc] = await db
      .select({ code: referralCodes.code, successfulRefs: referralCodes.successfulRefs, proMonthsEarned: referralCodes.proMonthsEarned })
      .from(referralCodes)
      .where(eq(referralCodes.userId, user.id));
    refCode = rc ?? null;
  } catch {
    // table may not exist yet
  }

  return (
    <MyTiklamClient
      user={{
        id: user.id,
        username: user.username,
        displayName: user.displayName,
        bio: user.bio,
        avatarUrl: user.avatarUrl,
        plan: getEffectivePlan(user.plan, user.trialEndsAt),
      }}
      pages={userPages}
      linkCountMap={Object.fromEntries(linkCountMap)}
      activeLinkCountMap={Object.fromEntries(activeLinkCountMap)}
      profile={profile ?? null}
      referral={refCode ? { code: refCode.code, successfulRefs: refCode.successfulRefs ?? 0, proMonthsEarned: refCode.proMonthsEarned ?? 0 } : null}
      weeklyAppOpens={weeklyAppOpens}
    />
  );
}
