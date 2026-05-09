import { NextRequest, NextResponse } from "next/server";
import { verifyCronAuth } from "@/lib/cron-auth";
import { db } from "@/lib/db";
import { users, subscriptions } from "@/lib/db/schema";
import { eq, and, sql, isNotNull } from "drizzle-orm";
import { sendEmail, trialEndedSubscriptionContinuesEmail, trialExpiredEmail } from "@/lib/emails";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://tikla.to";

/**
 * Trial expiry handler.
 *
 * New subscription model:
 * - Users with iyzico subscription: trial expires, iyzico auto-charges.
 *   We just clear trialEndsAt and send an info email that billing has started.
 * - Legacy users without iyzico subscription: downgrade to free (backward compat).
 */
export async function GET(request: NextRequest) {
  if (!verifyCronAuth(request)) {
    return NextResponse.json({ error: "Yetkisiz erişim." }, { status: 401 });
  }

  try {
    const now = new Date();
    const results = { trialEnded: 0, legacyDowngraded: 0, errors: 0 };

    // Find users whose trial has ended
    const expiredTrialUsers = await db
      .select()
      .from(users)
      .where(
        and(
          isNotNull(users.trialEndsAt),
          sql`${users.trialEndsAt} < ${now}`,
          eq(users.trialExpiredEmailSent, false),
        ),
      );

    for (const user of expiredTrialUsers) {
      try {
        // Check if user has an iyzico subscription (new model)
        const [sub] = await db
          .select()
          .from(subscriptions)
          .where(eq(subscriptions.userId, user.id));

        const hasIyzicoSub = !!sub?.iyzicoSubscriptionRef;

        if (hasIyzicoSub && sub.status !== "cancelled") {
          // New model: subscription is active, iyzico will auto-charge
          // Clear trialEndsAt and send billing-started email
          await db
            .update(users)
            .set({
              trialEndsAt: null,
              trialExpiredEmailSent: true,
              updatedAt: new Date(),
            })
            .where(eq(users.id, user.id));

          // Send "billing started" email
          const planDisplayName = sub.planId === "business" ? "İşletme" : "Pro";
          const priceMap: Record<string, Record<string, string>> = {
            pro: { monthly: "79", yearly: "756" },
            business: { monthly: "199", yearly: "1908" },
          };
          const amount = priceMap[sub.planId]?.[sub.cycle || "monthly"] || "79";

          await sendEmail({
            to: user.email,
            subject: `Deneme süresi bitti — ${planDisplayName} aboneliğin başladı ✅`,
            html: trialEndedSubscriptionContinuesEmail({
              firstName: user.displayName || user.username,
              planName: planDisplayName,
              amount,
              cycle: sub.cycle || "monthly",
              billingUrl: `${APP_URL}/dashboard/billing`,
            }),
            userId: user.id,
          });

          results.trialEnded++;
          // Subscription continues after trial
        } else {
          // Legacy model or cancelled subscription: downgrade to free
          await db
            .update(users)
            .set({
              plan: "free",
              trialEndsAt: null,
              trialExpiredEmailSent: true,
              updatedAt: new Date(),
            })
            .where(eq(users.id, user.id));

          await sendEmail({
            to: user.email,
            subject: "Denemen sona erdi — ücretsiz plana döndün",
            html: trialExpiredEmail({
              firstName: user.displayName || user.username,
              upgradeUrl: `${APP_URL}/dashboard/billing`,
            }),
            userId: user.id,
          });

          results.legacyDowngraded++;
          // Legacy user downgraded to free
        }
      } catch (err) {
        results.errors++;
        console.error(`[trial-expired] Failed for user ${user.id}:`, err);
      }
    }

    // ── Part 2: 3-day reminder for legacy downgraded users ──
    const threeDaysAgo = new Date(now);
    threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);

    const reminderUsers = await db
      .select()
      .from(users)
      .where(
        and(
          eq(users.plan, "free"),
          eq(users.trialExpiredEmailSent, true),
          eq(users.trialExpiredReminderSent, false),
          sql`${users.updatedAt} < ${threeDaysAgo}`,
        ),
      );

    let reminders = 0;
    for (const user of reminderUsers) {
      try {
        // Only send reminder if user doesn't have an active subscription
        const [sub] = await db
          .select()
          .from(subscriptions)
          .where(eq(subscriptions.userId, user.id));

        if (sub?.iyzicoSubscriptionRef) continue; // Skip — they have a subscription

        const { trialExpiredReminderEmail } = await import("@/lib/emails");
        await sendEmail({
          to: user.email,
          subject: "Hâlâ düşünüyor musun? 🔗",
          html: trialExpiredReminderEmail({
            firstName: user.displayName || user.username,
            upgradeUrl: `${APP_URL}/dashboard/billing`,
          }),
          userId: user.id,
        });
        await db
          .update(users)
          .set({ trialExpiredReminderSent: true, updatedAt: new Date() })
          .where(eq(users.id, user.id));
        reminders++;
      } catch (err) {
        results.errors++;
        console.error(`[trial-expired-reminder] Failed for user ${user.id}:`, err);
      }
    }

    return NextResponse.json({ success: true, ...results, reminders });
  } catch (error) {
    console.error("[cron/trial-expired] Error:", error);
    return NextResponse.json({ error: "İşlem sırasında bir sorun oluştu." }, { status: 500 });
  }
}
