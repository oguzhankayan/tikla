import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { users, subscriptions } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { initializeSubscriptionCheckoutForm } from "@/lib/payments/iyzico";

/**
 * Start a Pro subscription with 14-day free trial via iyzico Subscription API.
 * Card is verified with ₺1 charge/refund. After 14 days, ₺79/month is automatically charged.
 * If user doesn't cancel, subscription continues (classic SaaS model).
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

    // Only free plan users without active trial can start
    if (user.plan !== "free") {
      return NextResponse.json({ error: "Zaten ücretli bir planın var" }, { status: 400 });
    }
    if (user.trialEndsAt && new Date(user.trialEndsAt) > new Date()) {
      return NextResponse.json({ error: "Zaten aktif bir denemen var" }, { status: 400 });
    }
    if (user.trialConverted) {
      return NextResponse.json({ error: "Daha önce deneme kullanmışsın" }, { status: 400 });
    }

    const body = await request.json().catch(() => ({}));
    const cycle = (body as { cycle?: string }).cycle || "monthly";

    if (!["monthly", "yearly"].includes(cycle)) {
      return NextResponse.json({ error: "Geçersiz dönem" }, { status: 400 });
    }

    // Get the pricing plan reference code from environment
    // These should be created once in iyzico dashboard or via setup script
    const planRefCode =
      cycle === "monthly"
        ? process.env.IYZICO_PRO_MONTHLY_PLAN_REF
        : process.env.IYZICO_PRO_YEARLY_PLAN_REF;

    if (!planRefCode) {
      console.error("[billing/start-trial] Missing plan reference code for cycle:", cycle);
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
      conversationId: `tikla_${user.id}_trial_${cycle}`,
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
    const [existingSub] = await db
      .select({ id: subscriptions.id })
      .from(subscriptions)
      .where(eq(subscriptions.userId, user.id));

    if (existingSub) {
      await db
        .update(subscriptions)
        .set({
          planId: "pro",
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
          planId: "pro",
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
