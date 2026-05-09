import { headers } from "next/headers";
import { detectInAppBrowser } from "@/lib/deep-link/detect";
import { trackPageView } from "./tinybird";

function parseUserAgent(ua: string) {
  let deviceType = "desktop";
  if (/Mobi|Android/i.test(ua)) deviceType = "mobile";
  else if (/Tablet|iPad/i.test(ua)) deviceType = "tablet";

  let os = "unknown";
  if (/Windows/i.test(ua)) os = "windows";
  else if (/Mac OS/i.test(ua)) os = "macos";
  else if (/iPhone|iPad|iPod/i.test(ua)) os = "ios";
  else if (/Android/i.test(ua)) os = "android";
  else if (/Linux/i.test(ua)) os = "linux";

  let browser = "unknown";
  if (/Chrome/i.test(ua) && !/Edg/i.test(ua)) browser = "chrome";
  else if (/Firefox/i.test(ua)) browser = "firefox";
  else if (/Safari/i.test(ua) && !/Chrome/i.test(ua)) browser = "safari";
  else if (/Edg/i.test(ua)) browser = "edge";

  return { deviceType, os, browser };
}

export async function trackProfilePageView(
  username: string,
  userId: string
) {
  const headersList = await headers();
  const ua = headersList.get("user-agent") || "";
  const ip = headersList.get("x-forwarded-for")?.split(",")[0] || "unknown";
  const referrer = headersList.get("referer") || "direct";
  const country = headersList.get("x-vercel-ip-country") || "unknown";
  const city = headersList.get("x-vercel-ip-city") || "unknown";

  const { deviceType, os, browser } = parseUserAgent(ua);

  // Fire-and-forget — don't await
  trackPageView({
    timestamp: new Date().toISOString(),
    username,
    user_id: userId,
    ip,
    country,
    city,
    device_type: deviceType,
    os,
    browser,
    referrer,
  });
}
