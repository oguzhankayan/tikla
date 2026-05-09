import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { users, subscriptions } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { activateSubscription } from "@/lib/payments/iyzico";

/**
 * Reactivate a cancelled subscription before period end.
 * Reverses cancelAtPeriodEnd — subscription continues as normal.
 */
export async function POST() {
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

    if (!subscription) {
      return NextResponse.json(
        { error: "Abonelik bulunamadı" },
        { status: 404 }
      );
    }

    if (!subscription.cancelAtPeriodEnd) {
      return NextResponse.json(
        { error: "Abonelik zaten aktif" },
        { status: 400 }
      );
    }

    // Reactivate in iyzico
    if (subscription.iyzicoSubscriptionRef) {
      const result = await activateSubscription(subscription.iyzicoSubscriptionRef);
      if (!result.success) {
        console.error("[billing/reactivate] iyzico reactivate failed:", result.error);
        // Still reactivate locally
      }
    }

    // Reactivate locally
    await db
      .update(subscriptions)
      .set({
        cancelAtPeriodEnd: false,
        status: "active",
        updatedAt: new Date(),
      })
      .where(eq(subscriptions.id, subscription.id));

    return NextResponse.json({
      success: true,
      message: "Aboneliğin yeniden aktif edildi.",
    });
  } catch (error) {
    console.error("[billing/reactivate] Error:", error);
    return NextResponse.json(
      { error: "Abonelik yeniden aktifleştirilirken bir sorun oluştu. Lütfen tekrar dene." },
      { status: 500 }
    );
  }
}
