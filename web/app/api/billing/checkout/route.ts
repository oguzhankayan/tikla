import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { users, subscriptions } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import {
  initializeSubscriptionCheckoutForm,
  cancelSubscription as cancelIyzicoSubscription,
} from "@/lib/payments/iyzico";

/**
 * Subscription checkout.
 * Handles:
 * - New subscription for free users (no trial)
 * - Upgrade from Pro to Business (cancels old, starts new)
 * - Plan change (monthly ↔ yearly)
 */
export async function POST(request: NextRequest) {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) {
      return NextResponse.json({ error: "Oturum bulunamadı. Sayfayı yenileyip tekrar dene." }, { status: 401 });
    }

    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.clerkId, clerkId));

    if (!user) {
      return NextResponse.json({ error: "Hesap bulunamadı. Sayfayı yenileyip tekrar dene." }, { status: 404 });
    }

    const body = await request.json();
    const { planId, cycle } = body as {
      planId: string;
      cycle: string;
    };

    if (!planId || !["pro", "business"].includes(planId)) {
      return NextResponse.json({ error: "Geçersiz plan" }, { status: 400 });
    }

    if (!cycle || !["monthly", "yearly"].includes(cycle)) {
      return NextResponse.json({ error: "Geçersiz dönem" }, { status: 400 });
    }

    // Check if user already has the same plan
    if (user.plan === planId) {
      return NextResponse.json({ error: "Zaten bu plana sahipsin" }, { status: 400 });
    }

    // If upgrading from Pro to Business (or any plan change with existing subscription),
    // cancel the old iyzico subscription first
    const [existingSub] = await db
      .select()
      .from(subscriptions)
      .where(eq(subscriptions.userId, user.id));

    if (existingSub?.iyzicoSubscriptionRef && existingSub.status === "active") {
      const cancelResult = await cancelIyzicoSubscription(existingSub.iyzicoSubscriptionRef);
      if (!cancelResult.success) {
        console.error("[billing/checkout] Failed to cancel old subscription:", cancelResult.error);
        // Continue anyway — the new subscription will override
      }

      // Mark old subscription as cancelled in DB
      await db
        .update(subscriptions)
        .set({
          status: "cancelled",
          cancelAtPeriodEnd: true,
          updatedAt: new Date(),
        })
        .where(eq(subscriptions.id, existingSub.id));
    }

    // Get pricing plan reference code from env
    const planRefMap: Record<string, string | undefined> = {
      pro_monthly: process.env.IYZICO_PRO_MONTHLY_PLAN_REF,
      pro_yearly: process.env.IYZICO_PRO_YEARLY_PLAN_REF,
      business_monthly: process.env.IYZICO_BUSINESS_MONTHLY_PLAN_REF,
      business_yearly: process.env.IYZICO_BUSINESS_YEARLY_PLAN_REF,
    };

    const planRefCode = planRefMap[`${planId}_${cycle}`];

    if (!planRefCode) {
      console.error("[billing/checkout] Missing plan reference code:", `${planId}_${cycle}`);
      return NextResponse.json(
        { error: "Plan yapılandırması eksik. Lütfen destek ile iletişime geçin." },
        { status: 500 }
      );
    }

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://tikla.to";
    const callbackUrl = `${appUrl}/checkout/iyzico-callback`;

    const nameParts = (user.displayName || user.username).split(" ");
    const firstName = nameParts[0] || user.username;
    const lastName = nameParts.slice(1).join(" ") || user.username;
    const fullName = `${firstName} ${lastName}`;

    const result = await initializeSubscriptionCheckoutForm({
      pricingPlanReferenceCode: planRefCode,
      subscriptionInitialStatus: "ACTIVE",
      callbackUrl,
      conversationId: `tikla_${user.id}_${planId}_${cycle}`,
      customer: {
        name: firstName,
        surname: lastName,
        email: user.email,
        gsmNumber: "+905350000000",
        identityNumber: "74300864791",
        billingAddress: {
          contactName: fullName,
          city: "Istanbul",
          country: "Turkey",
          address: "Istanbul, Turkey",
        },
        shippingAddress: {
          contactName: fullName,
          city: "Istanbul",
          country: "Turkey",
          address: "Istanbul, Turkey",
        },
      },
    });

    if (!result || !result.checkoutFormContent) {
      return NextResponse.json(
        { error: result?.error || "Ödeme formu oluşturulamadı. Lütfen daha sonra tekrar deneyin." },
        { status: 500 }
      );
    }

    // Save token → userId mapping so callback can find the user
    const [pendingSub] = await db
      .select({ id: subscriptions.id })
      .from(subscriptions)
      .where(eq(subscriptions.userId, user.id));

    if (pendingSub) {
      await db
        .update(subscriptions)
        .set({
          planId,
          provider: "iyzico",
          externalId: result.token,
          status: "pending",
          currentPeriodStart: new Date(),
          currentPeriodEnd: new Date(),
          cancelAtPeriodEnd: false,
          cycle,
          updatedAt: new Date(),
        })
        .where(eq(subscriptions.userId, user.id));
    } else {
      await db
        .insert(subscriptions)
        .values({
          userId: user.id,
          planId,
          provider: "iyzico",
          externalId: result.token,
          status: "pending",
          currentPeriodStart: new Date(),
          currentPeriodEnd: new Date(),
          cancelAtPeriodEnd: false,
          cycle,
        });
    }

    return NextResponse.json({
      checkoutFormContent: result.checkoutFormContent,
      token: result.token,
    });
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    return NextResponse.json(
      { error: `Sunucu hatası: ${msg}` },
      { status: 500 }
    );
  }
}
