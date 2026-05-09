import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { subscriptions, users } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

/**
 * POST /api/billing/apple/verify
 *
 * Called by the iOS app after a StoreKit 2 purchase completes.
 * Links the Apple transaction to the user's account and activates the subscription.
 */

interface VerifyBody {
  originalTransactionId: string;
  productId: string;
  environment: string;
}

type PlanType = "free" | "starter" | "pro" | "business";

function resolveApplePlan(productId: string): { planId: PlanType; cycle: string } | null {
  const map: Record<string, { planId: PlanType; cycle: string }> = {
    "com.tikla.pro.monthly": { planId: "pro", cycle: "monthly" },
    "com.tikla.pro.yearly": { planId: "pro", cycle: "yearly" },
    "com.tikla.business.monthly": { planId: "business", cycle: "monthly" },
    "com.tikla.business.yearly": { planId: "business", cycle: "yearly" },
  };
  return map[productId] ?? null;
}

export async function POST(request: NextRequest) {
  const { userId: clerkId } = await auth();
  if (!clerkId) {
    return NextResponse.json({ error: "Oturum bulunamadı." }, { status: 401 });
  }

  const [user] = await db.select().from(users).where(eq(users.clerkId, clerkId));
  if (!user) {
    return NextResponse.json({ error: "Hesap bulunamadı." }, { status: 404 });
  }

  const { originalTransactionId, productId, environment } =
    (await request.json()) as VerifyBody;

  if (!originalTransactionId || !productId) {
    return NextResponse.json(
      { error: "originalTransactionId ve productId gerekli." },
      { status: 400 }
    );
  }

  const plan = resolveApplePlan(productId);
  if (!plan) {
    return NextResponse.json({ error: "Geçersiz ürün ID." }, { status: 400 });
  }

  // Calculate period end (approximate — Apple webhook will correct this)
  const now = new Date();
  const periodEnd = new Date(now);
  if (plan.cycle === "yearly") {
    periodEnd.setFullYear(periodEnd.getFullYear() + 1);
  } else {
    periodEnd.setMonth(periodEnd.getMonth() + 1);
  }

  // Check if user already has a subscription
  const [existingSub] = await db
    .select()
    .from(subscriptions)
    .where(eq(subscriptions.userId, user.id));

  if (existingSub) {
    // Update existing subscription to Apple IAP
    await db
      .update(subscriptions)
      .set({
        provider: "apple_iap",
        planId: plan.planId,
        status: "active",
        externalId: originalTransactionId,
        appleOriginalTransactionId: originalTransactionId,
        appleProductId: productId,
        appleEnvironment: environment,
        currentPeriodStart: now,
        currentPeriodEnd: periodEnd,
        cancelAtPeriodEnd: false,
        cycle: plan.cycle,
        updatedAt: now,
      })
      .where(eq(subscriptions.id, existingSub.id));
  } else {
    // Create new subscription
    await db.insert(subscriptions).values({
      userId: user.id,
      provider: "apple_iap",
      planId: plan.planId,
      status: "active",
      externalId: originalTransactionId,
      appleOriginalTransactionId: originalTransactionId,
      appleProductId: productId,
      appleEnvironment: environment,
      currentPeriodStart: now,
      currentPeriodEnd: periodEnd,
      cancelAtPeriodEnd: false,
      cycle: plan.cycle,
    });
  }

  // Update user plan
  await db
    .update(users)
    .set({
      plan: plan.planId,
      trialConverted: true,
      paymentFailedAt: null,
      paymentFailedEmailSent: false,
      updatedAt: now,
    })
    .where(eq(users.id, user.id));

  return NextResponse.json({ success: true, plan: plan.planId });
}
