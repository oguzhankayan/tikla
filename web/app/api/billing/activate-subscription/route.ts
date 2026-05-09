import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { subscriptions, users, referralCodes } from "@/lib/db/schema";
import { eq, sql } from "drizzle-orm";
import { retrieveSubscriptionCheckoutResult } from "@/lib/payments/iyzico";
import {
  sendEmail,
  trialStartedEmail,
  paymentSuccessEmail,
  planUpgradedEmail,
} from "@/lib/emails";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://tikla.to";

function jsonResponse(url: string, error?: string): NextResponse {
  return NextResponse.json({ redirect: url, ...(error ? { error } : {}) });
}

/**
 * Activates subscription after iyzico checkout form callback.
 * Receives token from iyzico callback redirect, retrieves subscription details,
 * and activates the subscription for the authenticated user.
 */
/**
 * Activates subscription after iyzico checkout.
 * Called client-side from /checkout/callback page with token in query.
 */
export async function GET(request: NextRequest) {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) {
      return jsonResponse(`${APP_URL}/sign-in`);
    }

    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.clerkId, clerkId));

    if (!user) {
      return jsonResponse(`${APP_URL}/dashboard/billing?error=user_not_found`);
    }

    const url = new URL(request.url);
    const token = url.searchParams.get("token");

    // If we have a token, retrieve subscription data from iyzico
    if (token) {
      const result = await retrieveSubscriptionCheckoutResult(token);

      if (!result?.success || !result.data) {
        console.error("[activate-subscription] Failed to retrieve checkout result for token");
        return jsonResponse(`${APP_URL}/dashboard/billing?error=checkout_failed`);
      }

      const sub = result.data;
      return activateForUser(user, {
        subscriptionRef: sub.referenceCode,
        customerRef: sub.customerReferenceCode,
        planRef: sub.pricingPlanReferenceCode,
        trialDays: sub.trialDays || 0,
      });
    }

    // Fallback: check query params (backward compat)
    const subscriptionRef = url.searchParams.get("subscription_ref");
    const customerRef = url.searchParams.get("customer_ref");
    const planRef = url.searchParams.get("plan_ref");
    const trialDays = parseInt(url.searchParams.get("trial_days") || "0", 10);

    if (!subscriptionRef || !customerRef || !planRef) {
      return jsonResponse(`${APP_URL}/dashboard/billing?error=missing_params`);
    }

    return activateForUser(user, { subscriptionRef, customerRef, planRef, trialDays });
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error("[activate-subscription] Error:", msg);
    return jsonResponse(`${APP_URL}/dashboard/billing?error=internal&detail=${encodeURIComponent(msg)}`);
  }
}

async function activateForUser(
  user: { id: string; email: string; displayName: string | null; username: string; plan: string; activatedAt: Date | null; referredByCode: string | null; trialEndsAt: Date | null },
  params: { subscriptionRef: string; customerRef: string; planRef: string; trialDays: number }
) {
  const { subscriptionRef, customerRef, planRef, trialDays } = params;
  const { planId, cycle } = resolvePlanFromRef(planRef);
  const hasTrial = trialDays > 0;
  const now = new Date();

  // Calculate period dates
  const periodEnd = new Date(now);
  if (hasTrial) {
    periodEnd.setDate(periodEnd.getDate() + trialDays);
  } else if (cycle === "yearly") {
    periodEnd.setFullYear(periodEnd.getFullYear() + 1);
  } else {
    periodEnd.setMonth(periodEnd.getMonth() + 1);
  }

  // Create or update subscription record
  await db
    .insert(subscriptions)
    .values({
      userId: user.id,
      planId,
      provider: "iyzico",
      externalId: subscriptionRef,
      status: "active",
      currentPeriodStart: now,
      currentPeriodEnd: periodEnd,
      cancelAtPeriodEnd: false,
      iyzicoSubscriptionRef: subscriptionRef,
      iyzicoCustomerRef: customerRef,
      iyzicoPlanRef: planRef,
      cycle,
    })
    .onConflictDoUpdate({
      target: subscriptions.userId,
      set: {
        planId,
        externalId: subscriptionRef,
        status: "active",
        currentPeriodStart: now,
        currentPeriodEnd: periodEnd,
        cancelAtPeriodEnd: false,
        iyzicoSubscriptionRef: subscriptionRef,
        iyzicoCustomerRef: customerRef,
        iyzicoPlanRef: planRef,
        cycle,
        updatedAt: now,
      },
    });

  if (hasTrial) {
    // Trial subscription: set plan to pro, mark trial period
    await db
      .update(users)
      .set({
        plan: planId,
        trialEndsAt: periodEnd,
        trialConverted: true,
        activatedAt: user.activatedAt ?? now,
        paymentFailedAt: null,
        paymentFailedEmailSent: false,
        paymentFailedFinalEmailSent: false,
        trialExpiredEmailSent: false,
        trialExpiredReminderSent: false,
        updatedAt: now,
      })
      .where(eq(users.id, user.id));

    const trialEndDate = periodEnd.toLocaleDateString("tr-TR", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });

    sendEmail({
      to: user.email,
      subject: "Pro aboneliğin başladı! İlk 14 gün ücretsiz 🚀",
      html: trialStartedEmail({
        firstName: user.displayName || user.username,
        trialEndDate,
        planName: "Pro",
      }),
      userId: user.id,
    }).catch(console.error);

    // Reward referrer
    if (user.referredByCode) {
      rewardReferrer(user.referredByCode).catch(console.error);
    }
  } else {
    // Direct subscription (no trial) — could be new sub or upgrade
    const oldPlan = user.plan;
    const isUpgrade = oldPlan !== "free" && oldPlan !== planId;

    await db
      .update(users)
      .set({
        plan: planId,
        trialEndsAt: null,
        activatedAt: user.activatedAt ?? now,
        paymentFailedAt: null,
        paymentFailedEmailSent: false,
        paymentFailedFinalEmailSent: false,
        updatedAt: now,
      })
      .where(eq(users.id, user.id));

    const priceMap: Record<string, Record<string, string>> = {
      pro: { monthly: "79", yearly: "756" },
      business: { monthly: "199", yearly: "1908" },
    };
    const amount = priceMap[planId]?.[cycle] || "79";
    const planDisplayName = planId === "business" ? "İşletme" : "Pro";

    if (isUpgrade) {
      // Plan upgrade (e.g. Pro → Business)
      const oldPlanName = oldPlan === "pro" ? "Pro" : oldPlan === "business" ? "İşletme" : "Ücretsiz";
      const newFeatures = planId === "business"
        ? ["Sınırsız sayfa", "Ajans paneli", "Öncelikli destek", "API erişimi", "Özel CSS"]
        : ["Deep link desteği", "90 günlük analitik", "QR özelleştirme", "3 sayfa"];

      sendEmail({
        to: user.email,
        subject: `Artık ${planDisplayName} kullanıyorsun 🚀`,
        html: planUpgradedEmail({
          firstName: user.displayName || user.username,
          oldPlan: oldPlanName,
          newPlan: planDisplayName,
          newFeatures,
          dashboardUrl: `${APP_URL}/dashboard`,
        }),
        userId: user.id,
      }).catch(console.error);
    } else {
      // New subscription
      sendEmail({
        to: user.email,
        subject: `Ödeme alındı, ${planDisplayName} aktif ✅`,
        html: paymentSuccessEmail({
          firstName: user.displayName || user.username,
          planName: planDisplayName,
          amount,
          nextBillingDate: periodEnd.toLocaleDateString("tr-TR", {
            day: "numeric",
            month: "long",
            year: "numeric",
          }),
          dashboardUrl: `${APP_URL}/dashboard`,
        }),
        userId: user.id,
      }).catch(console.error);
    }
  }

  return jsonResponse(`${APP_URL}/dashboard/billing/success`);
}

function resolvePlanFromRef(planRef: string): { planId: "pro" | "business"; cycle: "monthly" | "yearly" } {
  const proMonthly = process.env.IYZICO_PRO_MONTHLY_PLAN_REF;
  const proYearly = process.env.IYZICO_PRO_YEARLY_PLAN_REF;
  const bizMonthly = process.env.IYZICO_BUSINESS_MONTHLY_PLAN_REF;
  const bizYearly = process.env.IYZICO_BUSINESS_YEARLY_PLAN_REF;

  if (planRef === proYearly) return { planId: "pro", cycle: "yearly" };
  if (planRef === bizMonthly) return { planId: "business", cycle: "monthly" };
  if (planRef === bizYearly) return { planId: "business", cycle: "yearly" };
  return { planId: "pro", cycle: "monthly" };
}

async function rewardReferrer(referredByCode: string) {
  const [refCode] = await db
    .select()
    .from(referralCodes)
    .where(eq(referralCodes.code, referredByCode));

  if (!refCode) return;

  await db
    .update(referralCodes)
    .set({
      successfulRefs: sql`${referralCodes.successfulRefs} + 1`,
    })
    .where(eq(referralCodes.id, refCode.id));

  const newSuccessfulRefs = (refCode.successfulRefs || 0) + 1;

  if (newSuccessfulRefs % 3 === 0 && refCode.userId) {
    const [referrer] = await db
      .select()
      .from(users)
      .where(eq(users.id, refCode.userId));

    if (referrer) {
      const rewardEnd = new Date();
      if (referrer.trialEndsAt && new Date(referrer.trialEndsAt) > rewardEnd) {
        rewardEnd.setTime(new Date(referrer.trialEndsAt).getTime());
      }
      rewardEnd.setDate(rewardEnd.getDate() + 30);

      await db
        .update(users)
        .set({ trialEndsAt: rewardEnd, updatedAt: new Date() })
        .where(eq(users.id, referrer.id));

      await db
        .update(referralCodes)
        .set({ proMonthsEarned: sql`${referralCodes.proMonthsEarned} + 1` })
        .where(eq(referralCodes.id, refCode.id));
    }
  }
}
