/**
 * Client-side analytics for iOS Shortcuts trick success/failure.
 * Fires a beacon to track whether the escape worked — critical for
 * detecting if Apple disables the Shortcuts callback trick in future iOS updates.
 */

export type ShortcutsResult = "success" | "failure";

export function trackShortcutsResult(
  result: ShortcutsResult,
  sourceApp: string | null,
): void {
  // Use sendBeacon for fire-and-forget (works even if page is unloading)
  const payload = JSON.stringify({
    event: "shortcuts_escape",
    result,
    source_app: sourceApp || "unknown",
    timestamp: new Date().toISOString(),
    user_agent: navigator.userAgent,
  });

  try {
    if (navigator.sendBeacon) {
      navigator.sendBeacon("/api/analytics/shortcuts", payload);
    } else {
      fetch("/api/analytics/shortcuts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: payload,
        keepalive: true,
      }).catch(() => {});
    }
  } catch {
    // Silent fail — analytics should never break the user flow
  }
}
