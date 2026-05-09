import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { subscriptions, users, referralCodes } from "@/lib/db/schema";
import { eq, sql } from "drizzle-orm";
import { retrieveSubscriptionCheckoutResult } from "@/lib/payments/iyzico";
import {
  sendEmail,
  planWelcomeEmail,
} from "@/lib/emails";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://tikla.to";

function htmlRedirect(url: string): NextResponse {
  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=${url}"><script>window.location.href="${url}";</script></head><body>Yönlendiriliyor...</body></html>`;
  return new NextResponse(html, {
    status: 200,
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}

/**
 * iyzico callback handler. After payment, iyzico redirects user here.
 * No auth required — we identify user from iyzico's conversationId.
 *
 * Flow:
 * 1. Extract token from POST body or GET query
 * 2. Call iyzico to retrieve subscription result
 * 3. Parse userId from conversationId (format: tikla_{userId}_...)
 * 4. Activate subscription in DB
 * 5. Redirect to success page
 */
async function handleCallback(request: NextRequest) {
  let token: string | null = null;

  // Extract token from POST body or GET query
  const url = new URL(request.url);
  token = url.searchParams.get("token");

  if (!token && request.method === "POST") {
    try {
      const contentType = request.headers.get("content-type") || "";
      if (contentType.includes("application/x-www-form-urlencoded")) {
        const formData = await request.formData();
        token = formData.get("token") as string | null;
      } else if (contentType.includes("application/json")) {
        const body = await request.json();
        token = body.token || null;
      } else {
        const text = await request.text();
        const params = new URLSearchParams(text);
        token = params.get("token");
      }
    } catch {
      // Ignore parse errors
    }
  }

  if (!token) {
    return htmlRedirect(`${APP_URL}/dashboard/billing?error=no_token`);
  }

  try {
    // Retrieve subscription data from iyzico
    const result = await retrieveSubscriptionCheckoutResult(token);

    if (!result?.success || !result.data) {
      return htmlRedirect(`${APP_URL}/dashboard/billing?error=checkout_failed`);
    }

    const sub = result.data;

    // Find user by token → stored in subscriptions.externalId during checkout
    const [pendingSub] = await db
      .select()
      .from(subscriptions)
      .where(eq(subscriptions.externalId, token));

    if (!pendingSub) {
      return htmlRedirect(`${APP_URL}/dashboard/billing?error=invalid_session&detail=no_pending_subscription`);
    }

    const [user] = await db.select().from(users).where(eq(users.id, pendingSub.userId));

    if (!user) {
      return htmlRedirect(`${APP_URL}/dashboard/billing?error=user_not_found`);
    }

    // Resolve plan from pricing plan reference code
    const planRef = sub.pricingPlanReferenceCode;
    const { planId, cycle } = resolvePlanFromRef(planRef);
    const now = new Date();

    // All plans have 14-day trial. Only set trial if user hasn't used it before.
    const isNewSubscription = !user.trialConverted && !user.activatedAt;
    const TRIAL_DAYS = 14;

    // Calculate period dates
    const trialEnd = new Date(now);
    trialEnd.setDate(trialEnd.getDate() + TRIAL_DAYS);

    const periodEnd = new Date(now);
    if (isNewSubscription) {
      periodEnd.setDate(periodEnd.getDate() + TRIAL_DAYS);
    } else if (cycle === "yearly") {
      periodEnd.setFullYear(periodEnd.getFullYear() + 1);
    } else {
      periodEnd.setMonth(periodEnd.getMonth() + 1);
    }

    // Update existing subscription (token was saved during checkout init)
    await db
      .update(subscriptions)
      .set({
        planId,
        provider: "iyzico",
        externalId: sub.referenceCode,
        status: "active",
        currentPeriodStart: now,
        currentPeriodEnd: periodEnd,
        cancelAtPeriodEnd: false,
        iyzicoSubscriptionRef: sub.referenceCode,
        iyzicoCustomerRef: sub.customerReferenceCode,
        iyzicoPlanRef: planRef,
        cycle,
        updatedAt: now,
      })
      .where(eq(subscriptions.userId, user.id));

    // Update user plan
    const userUpdate: Record<string, unknown> = {
      plan: planId,
      activatedAt: user.activatedAt ?? now,
      paymentFailedAt: null,
      paymentFailedEmailSent: false,
      paymentFailedFinalEmailSent: false,
      updatedAt: now,
    };

    if (isNewSubscription) {
      userUpdate.trialEndsAt = trialEnd;
      userUpdate.trialConverted = true;
      userUpdate.trialExpiredEmailSent = false;
      userUpdate.trialExpiredReminderSent = false;
    }

    await db.update(users).set(userUpdate).where(eq(users.id, user.id));

    // Send welcome email — simple: Pro'ya hoş geldin or İşletme'ye hoş geldin
    const planDisplayName = planId === "business" ? "İşletme" : "Pro";
    try {
      await sendEmail({
        to: user.email,
        subject: `Tıkla ${planDisplayName} planına hoş geldin! 🎉`,
        html: planWelcomeEmail({
          firstName: user.displayName || user.username,
          planName: planDisplayName,
          dashboardUrl: `${APP_URL}/dashboard`,
        }),
        userId: user.id,
        isCritical: true,
      });
    } catch (e) {
      console.error("[iyzico-callback] Email error:", e);
    }

    if (isNewSubscription && user.referredByCode) {
      try { await rewardReferrer(user.referredByCode); } catch {}
    }

    return htmlRedirect(`${APP_URL}/dashboard/billing/success`);
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    return htmlRedirect(`${APP_URL}/dashboard/billing?error=internal&detail=${encodeURIComponent(msg)}`);
  }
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
  const [refCode] = await db.select().from(referralCodes).where(eq(referralCodes.code, referredByCode));
  if (!refCode) return;

  await db.update(referralCodes).set({ successfulRefs: sql`${referralCodes.successfulRefs} + 1` }).where(eq(referralCodes.id, refCode.id));

  const newSuccessfulRefs = (refCode.successfulRefs || 0) + 1;
  if (newSuccessfulRefs % 3 === 0 && refCode.userId) {
    const [referrer] = await db.select().from(users).where(eq(users.id, refCode.userId));
    if (referrer) {
      const rewardEnd = new Date();
      if (referrer.trialEndsAt && new Date(referrer.trialEndsAt) > rewardEnd) {
        rewardEnd.setTime(new Date(referrer.trialEndsAt).getTime());
      }
      rewardEnd.setDate(rewardEnd.getDate() + 30);
      await db.update(users).set({ trialEndsAt: rewardEnd, updatedAt: new Date() }).where(eq(users.id, referrer.id));
      await db.update(referralCodes).set({ proMonthsEarned: sql`${referralCodes.proMonthsEarned} + 1` }).where(eq(referralCodes.id, refCode.id));
    }
  }
}

export async function POST(request: NextRequest) {
  return handleCallback(request);
}

export async function GET(request: NextRequest) {
  return handleCallback(request);
}
