import { NextRequest, NextResponse } from "next/server";
import { verifyCronAuth } from "@/lib/cron-auth";

/**
 * Unified cron endpoint that runs all scheduled tasks.
 * Vercel Hobby plan only supports 1 cron job, so we consolidate here.
 *
 * Runs daily and dispatches to individual cron handlers.
 */
export async function GET(request: NextRequest) {
  if (!verifyCronAuth(request)) {
    return NextResponse.json({ error: "Yetkisiz erişim." }, { status: 401 });
  }

  const results: Record<string, unknown> = {};

  // 1. Check subscriptions
  try {
    const { runCheckSubscriptions } = await import(
      "./check-subscriptions/handler"
    );
    results.subscriptions = await runCheckSubscriptions();
  } catch (error) {
    console.error("[cron] check-subscriptions error:", error);
    results.subscriptions = { error: String(error) };
  }

  // 2. Retry failed payments
  try {
    const { runPaymentRetry } = await import("./payment-retry/handler");
    results.paymentRetry = await runPaymentRetry();
  } catch (error) {
    console.error("[cron] payment-retry error:", error);
    results.paymentRetry = { error: String(error) };
  }

  // 3. Aggregate clicks
  try {
    const { runAggregateClicks } = await import("./aggregate-clicks/handler");
    results.aggregateClicks = await runAggregateClicks();
  } catch (error) {
    console.error("[cron] aggregate-clicks error:", error);
    results.aggregateClicks = { error: String(error) };
  }

  // 4. Digest emails (only on Fridays)
  const today = new Date();
  if (today.getUTCDay() === 5) {
    try {
      const { runDigest } = await import("./digest/handler");
      results.digest = await runDigest();
    } catch (error) {
      console.error("[cron] digest error:", error);
      results.digest = { error: String(error) };
    }
  } else {
    results.digest = { skipped: true, reason: "Not Friday" };
  }

  return NextResponse.json({
    success: true,
    ranAt: new Date().toISOString(),
    results,
  });
}
