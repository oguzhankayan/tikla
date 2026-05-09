import { db } from "@/lib/db";
import { users, subscriptions } from "@/lib/db/schema";
import { eq, and, lte, isNotNull } from "drizzle-orm";

export async function runCheckSubscriptions() {
  const now = new Date();
  const results = { downgraded: 0, cancelled: 0, trialsCleared: 0, errors: 0 };

  // 1. Find subscriptions marked for cancellation that have passed period end
  const expiredCancelled = await db
    .select()
    .from(subscriptions)
    .where(
      and(
        eq(subscriptions.cancelAtPeriodEnd, true),
        eq(subscriptions.status, "cancelled"),
        lte(subscriptions.currentPeriodEnd, now)
      )
    );

  for (const sub of expiredCancelled) {
    try {
      // Downgrade user to free plan
      await db
        .update(users)
        .set({ plan: "free", trialEndsAt: null, updatedAt: now })
        .where(eq(users.id, sub.userId));

      // Keep subscription record as cancelled for history
      await db
        .update(subscriptions)
        .set({ status: "cancelled", updatedAt: now })
        .where(eq(subscriptions.id, sub.id));

      results.cancelled++;
      // Cancelled subscription downgraded
    } catch (err) {
      results.errors++;
      console.error(
        "[cron/check-subscriptions] Error cancelling:",
        sub.userId,
        err
      );
    }
  }

  // 2. Find unpaid subscriptions past grace period (7 days)
  // With iyzico subscription API, failed payments set status to "unpaid"
  const graceCutoff = new Date(now);
  graceCutoff.setDate(graceCutoff.getDate() - 7);

  const unpaidSubs = await db
    .select()
    .from(subscriptions)
    .where(
      and(
        eq(subscriptions.status, "unpaid"),
        lte(subscriptions.updatedAt, graceCutoff)
      )
    );

  for (const sub of unpaidSubs) {
    try {
      await db
        .update(users)
        .set({ plan: "free", updatedAt: now })
        .where(eq(users.id, sub.userId));

      await db
        .update(subscriptions)
        .set({ status: "expired", updatedAt: now })
        .where(eq(subscriptions.id, sub.id));

      results.downgraded++;
      // Downgraded unpaid subscription
    } catch (err) {
      results.errors++;
      console.error(
        "[cron/check-subscriptions] Error downgrading:",
        sub.userId,
        err
      );
    }
  }

  // 3. Clean up expired trials for legacy users (no iyzico subscription)
  // Don't clear trialEndsAt for users with active iyzico subscriptions
  // as the trial-expired cron handles those
  const expiredTrialUsers = await db
    .select({ id: users.id })
    .from(users)
    .where(
      and(
        eq(users.plan, "free"),
        isNotNull(users.trialEndsAt),
        lte(users.trialEndsAt, now)
      )
    );

  for (const u of expiredTrialUsers) {
    // Check if this user has an iyzico subscription
    const [sub] = await db
      .select()
      .from(subscriptions)
      .where(eq(subscriptions.userId, u.id));

    if (!sub?.iyzicoSubscriptionRef) {
      // Legacy user — clean up trial
      await db
        .update(users)
        .set({ trialEndsAt: null, updatedAt: now })
        .where(eq(users.id, u.id));
      results.trialsCleared++;
    }
  }

  return { ...results, checkedAt: now.toISOString() };
}
