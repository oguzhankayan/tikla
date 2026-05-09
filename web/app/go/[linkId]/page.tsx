import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { db } from "@/lib/db";
import { links, users } from "@/lib/db/schema";
import { eq, sql } from "drizzle-orm";
import { detectInAppBrowser } from "@/lib/deep-link/detect";
import { detectPlatform } from "@/lib/deep-link/app-registry";
import { getRedirectStrategy } from "@/lib/deep-link/strategies";
import { trackLinkClick } from "@/lib/analytics/track-click";
import { PLAN_LIMITS, getEffectivePlan } from "@/lib/plan-limits";
import { BouncePage } from "@/components/deep-link/bounce-page";
import { IOSBouncePage } from "@/components/deep-link/ios-bounce-page";
import { SchemeBouncePage } from "@/components/deep-link/scheme-bounce-page";
import { sendEmail, firstClickEmail, hundredClicksEmail } from "@/lib/emails";

interface Props {
  params: Promise<{ linkId: string }>;
}

/**
 * Append UTM parameters to a URL without overwriting existing ones.
 * utm_source=tikla, utm_medium=bio_link, utm_campaign={username}
 */
function appendUtmParams(url: string, username: string): string {
  try {
    const parsed = new URL(url);
    // Don't overwrite existing UTM params
    if (!parsed.searchParams.has("utm_source")) {
      parsed.searchParams.set("utm_source", "tikla");
    }
    if (!parsed.searchParams.has("utm_medium")) {
      parsed.searchParams.set("utm_medium", "bio_link");
    }
    if (!parsed.searchParams.has("utm_campaign")) {
      parsed.searchParams.set("utm_campaign", username);
    }
    return parsed.toString();
  } catch {
    // Invalid URL or scheme URL (e.g. spotify://...) — return as-is
    return url;
  }
}

export default async function RedirectPage({ params }: Props) {
  const { linkId } = await params;

  // Fetch link
  let [link] = await db
    .select()
    .from(links)
    .where(eq(links.id, linkId));

  if (!link || !link.isActive) {
    redirect("/");
  }

  // Block dangerous URL schemes (javascript:, data:, etc.)
  const lowerUrl = link.url.trim().toLowerCase();
  if (
    lowerUrl.startsWith("javascript:") ||
    lowerUrl.startsWith("data:") ||
    lowerUrl.startsWith("vbscript:") ||
    lowerUrl.startsWith("file:")
  ) {
    redirect("/");
  }

  // Ensure URL has a protocol so redirect() doesn't treat it as a relative path
  if (!/^[a-z][a-z0-9+.-]*:/i.test(link.url.trim())) {
    link = { ...link, url: `https://${link.url.trim()}` };
  }

  // Fetch the link owner to check plan
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.id, link.userId));

  if (!user) {
    redirect("/");
  }

  // Track click (fire-and-forget)
  trackLinkClick(link.id, link.userId);

  // Increment click count
  await db
    .update(links)
    .set({ clickCount: sql`${links.clickCount} + 1` })
    .where(eq(links.id, link.id));

  // Activate user on first click (fire-and-forget)
  if (!user.activatedAt) {
    db.update(users)
      .set({ activatedAt: new Date() })
      .where(eq(users.id, user.id))
      .catch(() => {});
  }

  const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://tikla.to";

  // Milestone: First click email
  if (!user.firstClickEmailSent) {
    sendEmail({
      to: user.email,
      subject: "\u0130lk t\u0131klaman\u0131 ald\u0131n! \u{1F3AF}",
      html: firstClickEmail({
        firstName: user.displayName || user.username,
        profileUrl: `${APP_URL}/${user.username}`,
        statsUrl: `${APP_URL}/dashboard/analytics`,
      }),
      userId: user.id,
    }).catch(console.error);
    db.update(users)
      .set({ firstClickEmailSent: true })
      .where(eq(users.id, user.id))
      .catch(() => {});
  }

  // Milestone: 100th click
  const newClickCount = (link.clickCount || 0) + 1;
  const totalUserClicks = await db
    .select({ total: sql<number>`COALESCE(SUM(${links.clickCount}), 0)` })
    .from(links)
    .where(eq(links.userId, user.id));
  const totalClicks = Number(totalUserClicks[0]?.total || 0) + 1;

  if (totalClicks >= 100 && !user.hundredClicksEmailSent) {
    sendEmail({
      to: user.email,
      subject: "100 t\u0131klama! Art\u0131k b\u00fcy\u00fcyorsun \u{1F680}",
      html: hundredClicksEmail({
        firstName: user.displayName || user.username,
        totalClicks,
        topLinkName: link.title,
        topLinkClicks: newClickCount,
        statsUrl: `${APP_URL}/dashboard/analytics`,
      }),
      userId: user.id,
    }).catch(console.error);
    db.update(users)
      .set({ hundredClicksEmailSent: true })
      .where(eq(users.id, user.id))
      .catch(() => {});
  }

  // Append UTM parameters for paid plan users only
  const effectivePlan = getEffectivePlan(user.plan, user.trialEndsAt);
  const isPaidPlan = effectivePlan !== "free";
  const utmUrl = isPaidPlan ? appendUtmParams(link.url, user.username) : link.url;
  const linkWithUtm = { ...link, url: utmUrl };

  // Get user-agent for redirect strategy
  const headersList = await headers();
  const userAgent = headersList.get("user-agent") || "";

  // Check if user has deep link access (all plans)
  const hasDeepLinks = PLAN_LIMITS[effectivePlan].deepLinks;

  if (!hasDeepLinks) {
    redirect(utmUrl);
  }

  // Detect in-app browser and platform
  const inAppResult = detectInAppBrowser(userAgent);
  const platform = linkWithUtm.deepLinkConfig?.platform || detectPlatform(linkWithUtm.url);

  // Get redirect strategy
  const strategy = getRedirectStrategy(linkWithUtm.url, platform, inAppResult);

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
    // Server-side 302 causes "link not found" when user returns from native app
    // because the in-app browser's URL is left on the target domain.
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

  // Fallback
  redirect(utmUrl);
}
