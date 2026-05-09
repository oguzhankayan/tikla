import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { deeplinkClicks } from "@/lib/db/schema";

export async function POST(request: Request) {
  // Always return 200 — analytics should never break UX
  try {
    const body = await request.json();
    const {
      linkId, userId, targetPlatform, sourceApp, os, strategy, strategySuccess,
      // New iOS-specific fields
      event, targetApp,
    } = body;

    // Handle new iOS deep link events
    if (event === "ios_app_opened" || event === "ios_overlay_shown" || event === "ios_direct_redirect") {
      const iosResult = event === "ios_app_opened"
        ? "app_opened"
        : event === "ios_overlay_shown"
          ? "overlay_shown"
          : "direct_redirect";

      db.insert(deeplinkClicks)
        .values({
          linkId: linkId || null,
          userId: userId || null,
          targetPlatform: targetApp || targetPlatform || null,
          sourceApp: sourceApp || null,
          os: "ios",
          strategy: "ios-direct",
          strategySuccess: event === "ios_app_opened",
          iosResult,
        })
        .catch(() => {});

      return NextResponse.json({ ok: true });
    }

    // Legacy: fire-and-forget insert
    db.insert(deeplinkClicks)
      .values({
        linkId: linkId || null,
        userId: userId || null,
        targetPlatform: targetPlatform || null,
        sourceApp: sourceApp || null,
        os: os || null,
        strategy: strategy || null,
        strategySuccess: strategySuccess ?? null,
      })
      .catch(() => {});
  } catch {
    // Silently ignore
  }

  return NextResponse.json({ ok: true });
}
