import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { users, subscriptions } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { initializeCardUpdate, getSubscription, retrieveSubscriptionCheckoutResult } from "@/lib/payments/iyzico";

/**
 * Initialize card update form for an existing subscription.
 * iyzico verifies the new card with a ₺1 charge/refund.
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

    // Resolve iyzico refs — may be missing due to earlier data.data parsing bug
    let subRef = subscription.iyzicoSubscriptionRef;
    let customerRef = subscription.iyzicoCustomerRef;

    // If refs are missing, try to recover from externalId (checkout token)
    if (!subRef || !customerRef) {
      // externalId might be the checkout token or the subscription ref
      const extId = subscription.externalId;

      if (extId && !subRef) {
        // Try as subscription ref first
        const subDetail = await getSubscription(extId);
        if (subDetail.success && subDetail.data) {
          subRef = extId;
          customerRef = customerRef || subDetail.data.customerReferenceCode;
        } else {
          // It's probably the checkout token — retrieve subscription data from it
          const checkoutResult = await retrieveSubscriptionCheckoutResult(extId);
          if (checkoutResult?.success && checkoutResult.data) {
            subRef = checkoutResult.data.referenceCode;
            customerRef = customerRef || checkoutResult.data.customerReferenceCode;
          }
        }
      }

      if (subRef && !subscription.iyzicoSubscriptionRef) {
        // If we only had subRef, fetch customer ref from it
        if (!customerRef) {
          const subDetail = await getSubscription(subRef);
          if (subDetail.success && subDetail.data) {
            customerRef = subDetail.data.customerReferenceCode;
          }
        }
      }

      // Save recovered refs to DB
      if (subRef || customerRef) {
        await db
          .update(subscriptions)
          .set({
            ...(subRef ? { iyzicoSubscriptionRef: subRef } : {}),
            ...(customerRef ? { iyzicoCustomerRef: customerRef } : {}),
            updatedAt: new Date(),
          })
          .where(eq(subscriptions.id, subscription.id));
      }
    }

    if (!customerRef) {
      return NextResponse.json(
        { error: "Abonelik bilgileri alınamadı. Lütfen destek ile iletişime geç." },
        { status: 500 }
      );
    }

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://tikla.to";

    const result = await initializeCardUpdate({
      customerReferenceCode: customerRef,
      callbackUrl: `${appUrl}/dashboard/billing`,
      subscriptionReferenceCode: subRef || undefined,
    });

    if (!result.success || !result.data) {
      return NextResponse.json(
        { error: "Kart güncelleme formu oluşturulamadı. Lütfen daha sonra tekrar dene." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      checkoutFormContent: result.data.checkoutFormContent,
      token: result.data.token,
    });
  } catch (error) {
    console.error("[billing/update-card] Error:", error);
    return NextResponse.json(
      { error: "Beklenmeyen bir hata oluştu. Lütfen daha sonra tekrar dene." },
      { status: 500 }
    );
  }
}
