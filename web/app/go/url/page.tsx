import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { detectInAppBrowser } from "@/lib/deep-link/detect";
import { detectPlatform } from "@/lib/deep-link/app-registry";
import { getRedirectStrategy } from "@/lib/deep-link/strategies";
import { validateRedirectUrl } from "@/lib/deep-link/url-validator";
import { PLAN_LIMITS, getEffectivePlan } from "@/lib/plan-limits";
import { BouncePage } from "@/components/deep-link/bounce-page";
import { IOSBouncePage } from "@/components/deep-link/ios-bounce-page";
import { SchemeBouncePage } from "@/components/deep-link/scheme-bounce-page";

interface Props {
  searchParams: Promise<{ url?: string; uid?: string }>;
}

export default async function SocialRedirectPage({ searchParams }: Props) {
  const { url, uid } = await searchParams;

  if (!url || !uid) {
    redirect("/");
  }

  // Validate URL against whitelist to prevent open redirect
  const targetUrl = validateRedirectUrl(url);
  if (!targetUrl) {
    redirect("/");
  }

  // Fetch user to check plan
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.id, uid));

  if (!user) {
    redirect(targetUrl);
  }

  // Check if user has deep link access
  const hasDeepLinks = PLAN_LIMITS[getEffectivePlan(user.plan, user.trialEndsAt)].deepLinks;

  if (!hasDeepLinks) {
    redirect(targetUrl);
  }

  // Detect in-app browser and platform
  const headersList = await headers();
  const userAgent = headersList.get("user-agent") || "";
  const inAppResult = detectInAppBrowser(userAgent);
  const platform = detectPlatform(targetUrl);

  // Get redirect strategy
  const strategy = getRedirectStrategy(targetUrl, platform, inAppResult);

  if (strategy.type === "direct") {
    redirect(strategy.url);
  }

  if (strategy.type === "direct-scheme") {
    return (
      <SchemeBouncePage
        schemeUrl={strategy.schemeUrl}
        fallbackUrl={strategy.fallbackUrl}
        platform={strategy.platform}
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
    const DIRECT_ONLY_PLATFORMS = [
      "youtube", "facebook", "twitter", "instagram",
      "spotify", "tiktok", "telegram", "whatsapp",
      "discord", "twitch", "linkedin",
    ];

    const needsBounce = !strategy.targetApp ||
      !DIRECT_ONLY_PLATFORMS.includes(strategy.targetApp);

    if (!needsBounce) {
      redirect(strategy.url);
    }

    return (
      <IOSBouncePage
        url={strategy.url}
        targetApp={strategy.targetApp}
        sourceApp={strategy.sourceApp}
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

  // Fallback
  redirect(targetUrl);
}
