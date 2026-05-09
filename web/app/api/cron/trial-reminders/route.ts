import { NextRequest, NextResponse } from "next/server";
import { verifyCronAuth } from "@/lib/cron-auth";
import { db } from "@/lib/db";
import { users, links, deeplinkClicks, subscriptions } from "@/lib/db/schema";
import { eq, and, sql, count } from "drizzle-orm";
import { sendEmail, trialEndingSoonEmail } from "@/lib/emails";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://tikla.to";

/**
 * Trial reminder cron — sends emails at 3, 2, and 1 days before trial ends.
 * Run daily. Checks which users' trial ends in exactly 1, 2, or 3 days.
 */
export async function GET(request: NextRequest) {
  if (!verifyCronAuth(request)) {
    return NextResponse.json({ error: "Yetkisiz erişim." }, { status: 401 });
  }

  try {
    const now = new Date();
    const results = { sent: 0, errors: 0 };

    // Check for 3, 2, and 1 day reminders
    for (const daysAhead of [3, 2, 1]) {
      const targetDate = new Date(now);
      targetDate.setDate(targetDate.getDate() + daysAhead);

      const dayStart = new Date(targetDate);
      dayStart.setUTCHours(0, 0, 0, 0);
      const dayEnd = new Date(targetDate);
      dayEnd.setUTCHours(23, 59, 59, 999);

      // Find users whose trial ends on this target day
      const eligibleUsers = await db
        .select()
        .from(users)
        .where(
          and(
            sql`${users.trialEndsAt} >= ${dayStart}`,
            sql`${users.trialEndsAt} <= ${dayEnd}`,
          ),
        );

      for (const user of eligibleUsers) {
        try {
          // Get usage stats
          const [clickResult] = await db
            .select({ total: sql<number>`COALESCE(SUM(${links.clickCount}), 0)` })
            .from(links)
            .where(eq(links.userId, user.id));

          const [deepLinkResult] = await db
            .select({ total: count() })
            .from(deeplinkClicks)
            .where(eq(deeplinkClicks.userId, user.id));

          const [linksResult] = await db
            .select({ total: count() })
            .from(links)
            .where(and(eq(links.userId, user.id), eq(links.isActive, true)));

          const trialEndDate = user.trialEndsAt
            ? new Date(user.trialEndsAt).toLocaleDateString("tr-TR", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })
            : "";

          // Check if user has an active iyzico subscription
          const [sub] = await db
            .select()
            .from(subscriptions)
            .where(eq(subscriptions.userId, user.id));

          const hasIyzicoSub = !!sub?.iyzicoSubscriptionRef;

          const subjectMap: Record<number, string> = {
            3: "Pro denemen bitmesine 3 gün kaldı ⏰",
            2: "Pro denemen bitmesine 2 gün kaldı ⏰",
            1: "Pro denemen yarın sona eriyor ⚠️",
          };

          await sendEmail({
            to: user.email,
            subject: subjectMap[daysAhead] || `Pro denemen bitmesine ${daysAhead} gün kaldı`,
            html: trialEndingSoonEmail({
              firstName: user.displayName || user.username,
              trialEndDate,
              daysRemaining: daysAhead,
              totalClicks: Number(clickResult?.total) || 0,
              deepLinkClicks: Number(deepLinkResult?.total) || 0,
              totalLinks: Number(linksResult?.total) || 0,
              upgradeUrl: hasIyzicoSub
                ? `${APP_URL}/dashboard/billing`
                : `${APP_URL}/pricing`,
            }),
            userId: user.id,
          });
          results.sent++;
        } catch (err) {
          results.errors++;
          console.error(`[trial-reminders] Failed for user ${user.id} (${daysAhead}d):`, err);
        }
      }
    }

    return NextResponse.json({ success: true, ...results });
  } catch (error) {
    console.error("[cron/trial-reminders] Error:", error);
    return NextResponse.json({ error: "İşlem sırasında bir sorun oluştu." }, { status: 500 });
  }
}
