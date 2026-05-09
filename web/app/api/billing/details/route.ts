import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { users, subscriptions } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { getSubscription } from "@/lib/payments/iyzico";

/**
 * Fetch live subscription details from iyzico.
 * Returns subscription status, trial info, next payment, and order history.
 */
export async function GET() {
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

    const [subscription] = await db
      .select()
      .from(subscriptions)
      .where(eq(subscriptions.userId, user.id));

    if (!subscription?.iyzicoSubscriptionRef) {
      return NextResponse.json({ subscription: null });
    }

    const result = await getSubscription(subscription.iyzicoSubscriptionRef);

    if (!result.success || !result.data) {
      // Return local data as fallback
      return NextResponse.json({
        subscription: null,
        fallback: true,
      });
    }

    const sub = result.data;

    // Parse iyzico dates (epoch milliseconds)
    const trialEndDate = sub.trialEndDate ? new Date(sub.trialEndDate) : null;
    const startDate = sub.startDate ? new Date(sub.startDate) : null;
    const createdDate = sub.createdDate || null;

    // Resolve plan name from pricing plan reference
    const planRef = sub.pricingPlanReferenceCode;
    const proMonthly = process.env.IYZICO_PRO_MONTHLY_PLAN_REF;
    const proYearly = process.env.IYZICO_PRO_YEARLY_PLAN_REF;
    const planName = (planRef === proMonthly || planRef === proYearly) ? "Pro" : "İşletme";

    // Find next upcoming order
    const now = Date.now();
    const upcomingOrders = (sub.orders || [])
      .filter((o) => o.startDate > now || o.orderStatus === "WAITING")
      .sort((a, b) => a.startDate - b.startDate);

    const nextPayment = upcomingOrders[0] || null;

    // Past/completed orders for billing history
    const pastOrders = (sub.orders || [])
      .filter((o) => o.orderStatus === "SUCCESS" || o.orderStatus === "MERCHANT_APPROVED")
      .sort((a, b) => b.startDate - a.startDate);

    return NextResponse.json({
      subscription: {
        status: sub.subscriptionStatus,
        trialDays: sub.trialDays,
        trialEndDate: trialEndDate?.toISOString() || null,
        startDate: startDate?.toISOString() || null,
        createdDate,
        pricingPlanRef: sub.pricingPlanReferenceCode,
        planName,
        nextPayment: nextPayment
          ? {
              date: new Date(nextPayment.startDate).toISOString(),
              amount: nextPayment.price,
              status: nextPayment.orderStatus,
            }
          : null,
        orders: pastOrders.map((o) => ({
          referenceCode: o.orderReferenceCode,
          date: new Date(o.startDate).toISOString(),
          amount: o.price,
          status: o.orderStatus,
        })),
      },
    });
  } catch (error) {
    console.error("[billing/details] Error:", error);
    return NextResponse.json(
      { error: "Abonelik bilgileri alınırken bir sorun oluştu." },
      { status: 500 }
    );
  }
}
