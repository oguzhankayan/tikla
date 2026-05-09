import { db } from "@/lib/db";
import { users, subscriptions } from "@/lib/db/schema";
import { eq, and, isNotNull } from "drizzle-orm";
import { retrySubscriptionPayment } from "@/lib/payments/iyzico";

/**
 * Automatic payment retry.
 * Retries failed payments on Day 1, 3, 5 after failure.
 * After Day 7, check-subscriptions downgrades to free.
 */
export async function runPaymentRetry() {
  const now = new Date();

  const unpaidSubs = await db
    .select({
      sub: subscriptions,
      user: users,
    })
    .from(subscriptions)
    .innerJoin(users, eq(users.id, subscriptions.userId))
    .where(
      and(
        eq(subscriptions.status, "unpaid"),
        isNotNull(users.paymentFailedAt),
      ),
    );

  const results = { retried: 0, skipped: 0, succeeded: 0, failed: 0, errors: 0 };

  for (const { sub, user } of unpaidSubs) {
    try {
      if (!user.paymentFailedAt) {
        results.skipped++;
        continue;
      }

      const daysSinceFailure = Math.floor(
        (now.getTime() - new Date(user.paymentFailedAt).getTime()) / (1000 * 60 * 60 * 24)
      );

      // Retry on Day 1, 3, 5
      const retryDays = [1, 3, 5];
      const shouldRetry = retryDays.some((day) => daysSinceFailure >= day && daysSinceFailure < day + 1);

      if (!shouldRetry) {
        results.skipped++;
        continue;
      }

      const orderRef = sub.externalId;
      if (!orderRef) {
        results.errors++;
        continue;
      }

      const retryResult = await retrySubscriptionPayment(orderRef);

      if (retryResult.success) {
        results.succeeded++;
      } else {
        results.failed++;
      }

      results.retried++;
    } catch (err) {
      results.errors++;
      console.error(`[payment-retry] Error for user ${user.id}:`, err);
    }
  }

  return { ...results, totalUnpaid: unpaidSubs.length };
}
