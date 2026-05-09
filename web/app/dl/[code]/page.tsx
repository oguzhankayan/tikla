import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { db } from "@/lib/db";
import { deeplinks } from "@/lib/db/schema";
import { eq, sql } from "drizzle-orm";
import { detectInAppBrowser } from "@/lib/deep-link/detect";
import { detectPlatform } from "@/lib/deep-link/app-registry";
import { getRedirectStrategy } from "@/lib/deep-link/strategies";
import { BouncePage } from "@/components/deep-link/bounce-page";
import { IOSBouncePage } from "@/components/deep-link/ios-bounce-page";
import { SchemeBouncePage } from "@/components/deep-link/scheme-bounce-page";

interface Props {
  params: Promise<{ code: string }>;
}

export default async function DeeplinkRedirectPage({ params }: Props) {
  const { code } = await params;

  const [deeplink] = await db
    .select()
    .from(deeplinks)
    .where(eq(deeplinks.code, code));

  if (!deeplink || !deeplink.isActive) {
    redirect("/");
  }

  // Increment click count
  await db
    .update(deeplinks)
    .set({ clickCount: sql`${deeplinks.clickCount} + 1` })
    .where(eq(deeplinks.id, deeplink.id));

  const headersList = await headers();
  const userAgent = headersList.get("user-agent") || "";

  const inAppResult = detectInAppBrowser(userAgent);
  const platform = deeplink.platform || detectPlatform(deeplink.originalUrl);

  const strategy = getRedirectStrategy(deeplink.originalUrl, platform, inAppResult);

  if (strategy.type === "direct") {
    redirect(strategy.url);
  }

  if (strategy.type === "direct-scheme") {
    return (
      <SchemeBouncePage
        schemeUrl={strategy.schemeUrl}
        fallbackUrl={strategy.fallbackUrl}
        platform={platform || "unknown"}
      />
    );
  }

  if (strategy.type === "android-intent") {
    return (
      <BouncePage
        url={strategy.fallbackUrl}
        platform={platform || "unknown"}
        strategyType="android-intent"
        intentUrl={strategy.intentUrl}
        sourceApp={inAppResult.app}
        isIOS={false}
      />
    );
  }

  if (strategy.type === "ios-direct") {
    // Always use bounce page for iOS in-app browsers.
    // Server-side 302 causes "link not found" when user returns from native app.
    return (
      <IOSBouncePage
        url={strategy.url}
        targetApp={strategy.targetApp}
        sourceApp={strategy.sourceApp}
        schemeUrl={strategy.schemeUrl}
      />
    );
  }

  if (strategy.type === "overlay-only") {
    return (
      <BouncePage
        url={strategy.url}
        platform={strategy.platform}
        strategyType="overlay-only"
        sourceApp={strategy.sourceApp}
        isIOS={true}
      />
    );
  }

  if (strategy.type === "ios-bounce") {
    return (
      <BouncePage
        url={strategy.url}
        platform={strategy.platform}
        strategyType="ios-bounce"
        sourceApp={strategy.sourceApp}
        isIOS={true}
      />
    );
  }

  redirect(deeplink.originalUrl);
}
