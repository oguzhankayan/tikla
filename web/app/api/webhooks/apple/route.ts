import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { subscriptions, users } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";

/**
 * Apple App Store Server Notifications V2 Webhook
 *
 * Apple sends a signed JWT payload for subscription lifecycle events.
 * We decode and handle: renewals, expirations, refunds, grace periods.
 *
 * Setup: Configure this URL in App Store Connect → App → App Store Server Notifications
 */

interface AppleNotification {
  notificationType: string;
  subtype?: string;
  data: {
    signedTransactionInfo: string;
    signedRenewalInfo?: string;
    environment: string;
    appAppleId?: number;
  };
  version: string;
  signedDate: number;
}

interface TransactionInfo {
  originalTransactionId: string;
  transactionId: string;
  productId: string;
  purchaseDate: number;
  expiresDate?: number;
  environment: string;
  type: string;
  revocationDate?: number;
}

function decodeJWTPayload(jwt: string): unknown {
  const parts = jwt.split(".");
  if (parts.length !== 3) throw new Error("Invalid JWT");
  const payload = Buffer.from(parts[1], "base64url").toString("utf-8");
  return JSON.parse(payload);
}

function resolveApplePlan(productId: string): { planId: string; cycle: string } | null {
  const map: Record<string, { planId: string; cycle: string }> = {
    "com.tikla.pro.monthly": { planId: "pro", cycle: "monthly" },
    "com.tikla.pro.yearly": { planId: "pro", cycle: "yearly" },
    "com.tikla.business.monthly": { planId: "business", cycle: "monthly" },
    "com.tikla.business.yearly": { planId: "business", cycle: "yearly" },
  };
  return map[productId] ?? null;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const signedPayload = body.signedPayload;

    if (!signedPayload) {
      return NextResponse.json({ error: "Missing signedPayload" }, { status: 400 });
    }

    // Decode the outer notification
    // In production, verify the JWT signature using Apple's public key
    const notification = decodeJWTPayload(signedPayload) as AppleNotification;
    const { notificationType, subtype } = notification;

    // Decode the transaction info
    const transactionInfo = decodeJWTPayload(
      notification.data.signedTransactionInfo
    ) as TransactionInfo;

    const { originalTransactionId, productId, expiresDate } = transactionInfo;

    console.log(`[Apple Webhook] ${notificationType}/${subtype ?? "none"} for txn ${originalTransactionId}`);

    // Find the subscription by Apple transaction ID
    const [sub] = await db
      .select()
      .from(subscriptions)
      .where(eq(subscriptions.appleOriginalTransactionId, originalTransactionId));

    if (!sub) {
      console.log(`[Apple Webhook] No subscription found for txn ${originalTransactionId}`);
      return NextResponse.json({ received: true });
    }

    const plan = resolveApplePlan(productId);

    switch (notificationType) {
      case "DID_RENEW":
      case "SUBSCRIBED": {
        // Successful renewal or new subscription
        await db
          .update(subscriptions)
          .set({
            status: "active",
            currentPeriodEnd: expiresDate ? new Date(expiresDate) : undefined,
            cancelAtPeriodEnd: false,
            appleProductId: productId,
            updatedAt: new Date(),
          })
          .where(eq(subscriptions.id, sub.id));

        if (plan) {
          await db
            .update(users)
            .set({
              plan: plan.planId as "free" | "starter" | "pro" | "business",
              paymentFailedAt: null,
              paymentFailedEmailSent: false,
              updatedAt: new Date(),
            })
            .where(eq(users.id, sub.userId));
        }
        break;
      }

      case "EXPIRED": {
        // Subscription expired
        await db
          .update(subscriptions)
          .set({
            status: "cancelled",
            updatedAt: new Date(),
          })
          .where(eq(subscriptions.id, sub.id));

        await db
          .update(users)
          .set({
            plan: "free" as const,
            updatedAt: new Date(),
          })
          .where(eq(users.id, sub.userId));
        break;
      }

      case "DID_FAIL_TO_RENEW": {
        // Payment failed — enters billing retry period
        await db
          .update(subscriptions)
          .set({
            status: "unpaid",
            updatedAt: new Date(),
          })
          .where(eq(subscriptions.id, sub.id));

        await db
          .update(users)
          .set({
            paymentFailedAt: new Date(),
            updatedAt: new Date(),
          })
          .where(eq(users.id, sub.userId));
        break;
      }

      case "GRACE_PERIOD_EXPIRED": {
        // Grace period ended — downgrade to free
        await db
          .update(subscriptions)
          .set({
            status: "cancelled",
            updatedAt: new Date(),
          })
          .where(eq(subscriptions.id, sub.id));

        await db
          .update(users)
          .set({
            plan: "free" as const,
            paymentFailedAt: null,
            updatedAt: new Date(),
          })
          .where(eq(users.id, sub.userId));
        break;
      }

      case "REFUND":
      case "REVOKE": {
        // Refund or family sharing revocation
        await db
          .update(subscriptions)
          .set({
            status: "cancelled",
            updatedAt: new Date(),
          })
          .where(eq(subscriptions.id, sub.id));

        await db
          .update(users)
          .set({
            plan: "free" as const,
            updatedAt: new Date(),
          })
          .where(eq(users.id, sub.userId));
        break;
      }

      case "DID_CHANGE_RENEWAL_STATUS": {
        // User turned off auto-renew
        if (subtype === "AUTO_RENEW_DISABLED") {
          await db
            .update(subscriptions)
            .set({
              cancelAtPeriodEnd: true,
              updatedAt: new Date(),
            })
            .where(eq(subscriptions.id, sub.id));
        } else if (subtype === "AUTO_RENEW_ENABLED") {
          await db
            .update(subscriptions)
            .set({
              cancelAtPeriodEnd: false,
              updatedAt: new Date(),
            })
            .where(eq(subscriptions.id, sub.id));
        }
        break;
      }

      default:
        console.log(`[Apple Webhook] Unhandled: ${notificationType}/${subtype}`);
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("[Apple Webhook] Error:", error);
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 });
  }
}
