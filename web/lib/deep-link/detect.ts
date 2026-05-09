export type DetectionConfidence = "high" | "medium" | "low";

export type InAppResult = {
  isInApp: boolean;
  app: string | null;
  isIOS: boolean;
  isAndroid: boolean;
  isIPad: boolean;
  confidence: DetectionConfidence;
};

/**
 * Server-side in-app browser detection from user-agent string.
 *
 * Notes:
 * - Twitter iOS uses SFSafariViewController with a standard Safari UA,
 *   so it cannot be detected via UA — falls through to generic iOS WebView check.
 * - Telegram detection via UA is unreliable; client-side uses window.TelegramWebviewProxy.
 * - iPad OS 13+ reports as "Macintosh" — requires client-side maxTouchPoints check.
 */
export function detectInAppBrowser(userAgent: string): InAppResult {
  const rules: Record<string, RegExp> = {
    tiktok: /musical_ly|TikTok|BytedanceWebview|ByteLocale|trill_/i,
    instagram: /Instagram/i,
    facebook: /FBAN|FBAV|FB_IAB/i,
    messenger: /Messenger/i,
    snapchat: /Snapchat/i,
    linkedin: /LinkedInApp/i,
    twitter: /Twitter/i,
    line: /\bLine\//i,
    wechat: /MicroMessenger/i,
  };

  const isIOS = /iPhone|iPad|iPod/i.test(userAgent);
  const isAndroid = /Android/i.test(userAgent);
  // iPad OS 13+ masquerades as Mac — detected server-side only if "iPad" is in UA
  const isIPad = /iPad/i.test(userAgent);

  // Named app detection — high confidence
  for (const [app, regex] of Object.entries(rules)) {
    if (regex.test(userAgent)) {
      return { isInApp: true, app, isIOS, isAndroid, isIPad, confidence: "high" };
    }
  }

  // Generic Android WebView: "; wv)" pattern
  if (isAndroid && /;\s*wv\)/i.test(userAgent)) {
    return { isInApp: true, app: "webview", isIOS, isAndroid, isIPad, confidence: "medium" };
  }

  // Generic iOS WebView: has AppleWebKit but no "Safari/" token
  if (isIOS && /AppleWebKit/i.test(userAgent) && !/Safari\//i.test(userAgent)) {
    return { isInApp: true, app: "webview", isIOS, isAndroid, isIPad, confidence: "low" };
  }

  return { isInApp: false, app: null, isIOS, isAndroid, isIPad, confidence: "high" };
}

/**
 * Client-side only: detect Telegram via window objects.
 * Call this from a "use client" component.
 */
export function detectTelegramClient(): boolean {
  if (typeof window === "undefined") return false;
  return !!(
    (window as Record<string, unknown>).TelegramWebviewProxy ||
    ((window as Record<string, unknown>).Telegram as Record<string, unknown>)?.WebApp
  );
}

/**
 * Client-side only: detect iPad OS 13+ (reports as Mac).
 */
export function detectIPadOS(): boolean {
  if (typeof navigator === "undefined") return false;
  return navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;
}
