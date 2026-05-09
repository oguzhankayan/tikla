import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { users, subscriptions } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { upgradeSubscription } from "@/lib/payments/iyzico";
import { sendEmail, planUpgradedEmail } from "@/lib/emails";
import { getPlanDisplayName } from "@/lib/plans";
import { isTrialActive } from "@/lib/plan-limits";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://tikla.to";

/**
 * Upgrade or downgrade subscription via iyzico's upgrade API.
 * Handles Pro ↔ Business and cycle changes (monthly ↔ yearly).
 * iyzico handles proration — no manual credit/refund needed.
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
      return NextResponse.json({ error: "Hesap bulunamadı." }, { status: 404 });
    }

    const body = await request.json();
    const { planId, cycle } = body as { planId: string; cycle: string };

    if (!planId || !["pro", "business"].includes(planId)) {
      return NextResponse.json({ error: "Geçersiz plan." }, { status: 400 });
    }
    if (!cycle || !["monthly", "yearly"].includes(cycle)) {
      return NextResponse.json({ error: "Geçersiz dönem." }, { status: 400 });
    }

    // Find existing active subscription
    const [subscription] = await db
      .select()
      .from(subscriptions)
      .where(eq(subscriptions.userId, user.id));

    if (!subscription?.iyzicoSubscriptionRef) {
      // No active iyzico subscription — redirect to normal checkout
      return NextResponse.json(
        { error: "Aktif abonelik bulunamadı. Yeni abonelik başlatmak için ödeme sayfasını kullan.", redirect: true },
        { status: 400 }
      );
    }

    if (subscription.status !== "active" && subscription.status !== "unpaid") {
      return NextResponse.json(
        { error: "Aboneliğin aktif değil. Önce aboneliğini yeniden aktif et." },
        { status: 400 }
      );
    }

    // Block upgrades during trial period — iyzico charges immediately on upgrade
    if (isTrialActive(user.plan, user.trialEndsAt)) {
      return NextResponse.json(
        { error: "Deneme süresi boyunca plan değişikliği yapılamaz. Deneme süren bittikten sonra planını yükseltebilirsin." },
        { status: 400 }
      );
    }

    // Get new plan reference code
    const planRefMap: Record<string, string | undefined> = {
      pro_monthly: process.env.IYZICO_PRO_MONTHLY_PLAN_REF,
      pro_yearly: process.env.IYZICO_PRO_YEARLY_PLAN_REF,
      business_monthly: process.env.IYZICO_BUSINESS_MONTHLY_PLAN_REF,
      business_yearly: process.env.IYZICO_BUSINESS_YEARLY_PLAN_REF,
    };

    const newPlanRef = planRefMap[`${planId}_${cycle}`];
    if (!newPlanRef) {
      return NextResponse.json(
        { error: "Plan yapılandırması eksik. Lütfen destek ile iletişime geç." },
        { status: 500 }
      );
    }

    // Check if it's the same plan
    if (subscription.iyzicoPlanRef === newPlanRef) {
      return NextResponse.json({ error: "Zaten bu plandasın." }, { status: 400 });
    }

    // Call iyzico upgrade API
    const result = await upgradeSubscription({
      subscriptionReferenceCode: subscription.iyzicoSubscriptionRef,
      newPricingPlanReferenceCode: newPlanRef,
      upgradePeriod: "NOW",
    });

    if (!result.success) {
      console.error("[billing/upgrade] iyzico upgrade failed:", result.error);
      return NextResponse.json(
        { error: result.error || "Plan değişikliği yapılamadı. Lütfen tekrar dene." },
        { status: 500 }
      );
    }

    const now = new Date();
    const oldPlan = user.plan;

    // Update subscription in DB
    await db
      .update(subscriptions)
      .set({
        planId,
        iyzicoPlanRef: newPlanRef,
        cycle,
        status: "active",
        cancelAtPeriodEnd: false,
        updatedAt: now,
      })
      .where(eq(subscriptions.id, subscription.id));

    // Update user plan
    await db
      .update(users)
      .set({
        plan: planId as "pro" | "business",
        updatedAt: now,
      })
      .where(eq(users.id, user.id));

    // Send upgrade email
    const oldPlanName = getPlanDisplayName(oldPlan);
    const newPlanName = getPlanDisplayName(planId);
    const newFeatures = planId === "business"
      ? ["Sınırsız sayfa", "Ajans paneli", "Öncelikli destek", "API erişimi", "Özel CSS"]
      : ["90 günlük analitik", "Zamanlı linkler", "Tıkla logosunu kaldır", "3 sayfa"];

    sendEmail({
      to: user.email,
      subject: `Planın güncellendi: ${newPlanName} 🎉`,
      html: planUpgradedEmail({
        firstName: user.displayName || user.username,
        oldPlan: oldPlanName,
        newPlan: newPlanName,
        newFeatures,
        dashboardUrl: `${APP_URL}/dashboard`,
      }),
      userId: user.id,
      isCritical: true,
    }).catch(console.error);

    return NextResponse.json({
      success: true,
      message: `${newPlanName} planına geçiş yapıldı!`,
      plan: planId,
      cycle,
    });
  } catch (error) {
    console.error("[billing/upgrade] Error:", error);
    return NextResponse.json(
      { error: "Plan değiştirilirken bir sorun oluştu. Lütfen tekrar dene." },
      { status: 500 }
    );
  }
}
