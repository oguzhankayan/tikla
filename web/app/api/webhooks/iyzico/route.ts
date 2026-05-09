import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { db } from "@/lib/db";
import { subscriptions, users } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import {
  sendEmail,
  paymentSuccessEmail,
  paymentFailedEmail,
} from "@/lib/emails";
import { verifySubscriptionWebhookSignature } from "@/lib/payments/iyzico";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://tikla.to";

function verifyIyzicoSignature(
  rawBody: string,
  signature: string | null,
  secretKey: string
): boolean {
  if (!signature) return false;
  try {
    const hmac = crypto.createHmac("sha256", secretKey);
    hmac.update(rawBody);
    const digest = hmac.digest("base64");
    return crypto.timingSafeEqual(
      Buffer.from(digest),
      Buffer.from(signature)
    );
  } catch {
    return false;
  }
}

/**
 * Unified iyzico webhook handler.
 * Handles:
 * 1. Subscription recurring payment webhooks (subscription.order.success / subscription.order.failure)
 * 2. Legacy one-time payment callbacks (for backward compatibility)
 */
export async function POST(req: NextRequest) {
  try {
    const iyzicoSecretKey = process.env.IYZICO_SECRET_KEY;
    if (!iyzicoSecretKey) {
      console.error("[iyzico] IYZICO_SECRET_KEY is not set");
      return NextResponse.json({ error: "Server configuration error" }, { status: 500 });
    }

    const rawBody = await req.text();

    let payload: Record<string, unknown>;
    try {
      payload = JSON.parse(rawBody);
    } catch {
      console.error("[iyzico] Invalid JSON body");
      return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
    }

    // ─── Detect webhook type ───
    const iyziEventType = payload.iyziEventType as string | undefined;

    if (iyziEventType) {
      // This is a subscription recurring payment webhook
      return handleSubscriptionWebhook(req, payload, iyzicoSecretKey);
    }

    // Legacy one-time payment webhook
    const signature = req.headers.get("x-iyz-signature");
    if (!verifyIyzicoSignature(rawBody, signature, iyzicoSecretKey)) {
      console.error("[iyzico] Invalid webhook signature");
      return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
    }

    return handleLegacyWebhook(payload);
  } catch (error) {
    console.error("[iyzico] Webhook error:", {
      message: error instanceof Error ? error.message : error,
      stack: error instanceof Error ? error.stack : undefined,
    });
    return NextResponse.json({ error: "Webhook işlenirken bir sorun oluştu." }, { status: 500 });
  }
}

/**
 * Handle iyzico subscription recurring payment webhooks.
 * Events: subscription.order.success, subscription.order.failure
 */
async function handleSubscriptionWebhook(
  req: NextRequest,
  payload: Record<string, unknown>,
  secretKey: string
) {
  const {
    iyziEventType,
    subscriptionReferenceCode,
    orderReferenceCode,
    customerReferenceCode,
    iyziEventTime,
  } = payload as {
    iyziEventType: string;
    subscriptionReferenceCode: string;
    orderReferenceCode: string;
    customerReferenceCode: string;
    iyziReferenceCode: string;
    iyziEventTime: number;
  };

  // Verify signature (X-IYZ-SIGNATURE-V3)
  const signatureV3 = req.headers.get("x-iyz-signature-v3");
  if (!verifySubscriptionWebhookSignature(signatureV3, {
    iyziEventType,
    subscriptionReferenceCode,
    orderReferenceCode,
    customerReferenceCode,
  })) {
    console.error("[iyzico] Invalid subscription webhook signature");
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  // Find subscription by iyzico reference
  const [sub] = await db
    .select()
    .from(subscriptions)
    .where(eq(subscriptions.iyzicoSubscriptionRef, subscriptionReferenceCode));

  if (!sub) {
    console.error("[iyzico] Subscription not found for ref:", subscriptionReferenceCode);
    return NextResponse.json({ error: "Subscription not found" }, { status: 404 });
  }

  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.id, sub.userId));

  if (!user) {
    console.error("[iyzico] User not found for subscription:", sub.userId);
    return NextResponse.json({ error: "Hesap bulunamadı." }, { status: 404 });
  }

  const now = new Date();

  if (iyziEventType === "subscription.order.success") {
    // Recurring payment successful — renew subscription period
    const periodEnd = new Date(now);
    if (sub.cycle === "yearly") {
      periodEnd.setFullYear(periodEnd.getFullYear() + 1);
    } else {
      periodEnd.setMonth(periodEnd.getMonth() + 1);
    }

    await db
      .update(subscriptions)
      .set({
        status: "active",
        currentPeriodStart: now,
        currentPeriodEnd: periodEnd,
        externalId: orderReferenceCode,
        cancelAtPeriodEnd: false,
        updatedAt: now,
      })
      .where(eq(subscriptions.id, sub.id));

    // Ensure user plan is still set correctly
    await db
      .update(users)
      .set({
        plan: sub.planId as "pro" | "business",
        trialEndsAt: null, // Clear trial after first real payment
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
    const amount = priceMap[sub.planId]?.[sub.cycle || "monthly"] || "79";
    const planDisplayName = sub.planId === "business" ? "İşletme" : "Pro";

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

    return NextResponse.json({ received: true, event: "success" });

  } else if (iyziEventType === "subscription.order.failure") {
    // Recurring payment failed — save order ref for retry
    await db
      .update(subscriptions)
      .set({
        status: "unpaid",
        externalId: orderReferenceCode || sub.externalId,
        updatedAt: now,
      })
      .where(eq(subscriptions.id, sub.id));

    if (!user.paymentFailedEmailSent) {
      await db
        .update(users)
        .set({
          paymentFailedAt: now,
          paymentFailedEmailSent: true,
          updatedAt: now,
        })
        .where(eq(users.id, user.id));

      const priceMap: Record<string, Record<string, string>> = {
        pro: { monthly: "79", yearly: "756" },
        business: { monthly: "199", yearly: "1908" },
      };
      const amount = priceMap[sub.planId]?.[sub.cycle || "monthly"] || "79";

      sendEmail({
        to: user.email,
        subject: "Ödeme alınamadı — bilgilerini güncelle ⚠️",
        html: paymentFailedEmail({
          firstName: user.displayName || user.username,
          amount,
          failDate: now.toLocaleDateString("tr-TR", {
            day: "numeric",
            month: "long",
            year: "numeric",
          }),
          updateUrl: `${APP_URL}/dashboard/billing`,
        }),
        userId: user.id,
        isCritical: true,
      }).catch(console.error);
    }

    // Don't change plan on failure — user stays on current plan with grace period
    return NextResponse.json({ received: true, event: "failure" });
  }

  console.error("[iyzico] Unhandled subscription event:", iyziEventType);
  return NextResponse.json({ received: true });
}

/**
 * Handle legacy one-time payment webhooks (backward compatibility).
 */
async function handleLegacyWebhook(payload: Record<string, unknown>) {
  const { paymentId, status, conversationId } = payload as {
    paymentId?: string;
    status?: string;
    conversationId?: string;
  };

  if (!conversationId) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }
  return NextResponse.json({ received: true, legacy: true });
}
