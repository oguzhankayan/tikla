import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { subscriptions } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { BillingClient } from "./billing-client";
import { getEffectivePlan, isTrialActive, getTrialDaysRemaining } from "@/lib/plan-limits";

export default async function BillingPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in");

  let subscription: {
    provider: string;
    status: string;
    currentPeriodEnd: string | null;
    cancelAtPeriodEnd: boolean;
    iyzicoSubscriptionRef: string | null;
    iyzicoCustomerRef: string | null;
    cycle: string | null;
  } | null = null;

  const [sub] = await db
    .select()
    .from(subscriptions)
    .where(eq(subscriptions.userId, user.id));

  if (sub) {
    subscription = {
      provider: sub.provider,
      status: sub.status,
      currentPeriodEnd: sub.currentPeriodEnd?.toISOString() ?? null,
      cancelAtPeriodEnd: sub.cancelAtPeriodEnd ?? false,
      iyzicoSubscriptionRef: sub.iyzicoSubscriptionRef ?? null,
      iyzicoCustomerRef: sub.iyzicoCustomerRef ?? null,
      cycle: sub.cycle ?? null,
    };
  }

  return (
    <BillingClient
      currentPlan={getEffectivePlan(user.plan, user.trialEndsAt)}
      subscription={subscription}
      trial={isTrialActive(user.plan, user.trialEndsAt) ? {
        active: true,
        daysRemaining: getTrialDaysRemaining(user.trialEndsAt),
      } : null}
    />
  );
}
