import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { users, subscriptions } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { cancelSubscription as cancelIyzicoSubscription } from "@/lib/payments/iyzico";
import { sendEmail, subscriptionCancelledEmail } from "@/lib/emails";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://tikla.to";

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
        { error: "Aktif abonelik bulunamadı" },
        { status: 404 }
      );
    }

    if (subscription.cancelAtPeriodEnd) {
      return NextResponse.json(
        { error: "Abonelik zaten iptal edilmiş" },
        { status: 400 }
      );
    }

    // Cancel subscription in iyzico
    if (subscription.iyzicoSubscriptionRef) {
      const result = await cancelIyzicoSubscription(subscription.iyzicoSubscriptionRef);
      if (!result.success) {
        console.error("[billing/cancel] iyzico cancel failed:", result.error);
        // Still mark locally as cancelled — iyzico may have already processed it
      }
    }

    // Mark subscription as cancelled — user keeps access until currentPeriodEnd
    await db
      .update(subscriptions)
      .set({
        cancelAtPeriodEnd: true,
        status: "cancelled",
        updatedAt: new Date(),
      })
      .where(eq(subscriptions.id, subscription.id));

    // Send cancellation email
    const periodEndDate = subscription.currentPeriodEnd
      ? subscription.currentPeriodEnd.toLocaleDateString("tr-TR", {
          day: "numeric",
          month: "long",
          year: "numeric",
        })
      : "bilinmiyor";

    sendEmail({
      to: user.email,
      subject: "Aboneliğin iptal edildi",
      html: subscriptionCancelledEmail({
        firstName: user.displayName || user.username,
        periodEndDate,
        feedbackUrl: `${APP_URL}/contact`,
        reactivateUrl: `${APP_URL}/dashboard/billing`,
      }),
      userId: user.id,
    }).catch(console.error);

    return NextResponse.json({
      success: true,
      message: "Aboneliğin iptal edildi. Dönem sonuna kadar Pro özelliklerini kullanmaya devam edebilirsin.",
      cancelDate: subscription.currentPeriodEnd?.toISOString(),
    });
  } catch (error) {
    console.error("[billing/cancel] Error:", error);
    return NextResponse.json(
      { error: "Abonelik iptal edilirken bir sorun oluştu. Lütfen tekrar dene." },
      { status: 500 }
    );
  }
}
