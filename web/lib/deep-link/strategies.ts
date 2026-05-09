import { type InAppResult } from "./detect";
import {
  APP_REGISTRY,
  ECOMMERCE_PLATFORMS,
  buildAndroidIntent,
  buildAndroidIntentWithFallback,
  buildNativeSchemeUrl,
} from "./app-registry";

export type RedirectStrategy =
  | { type: "direct"; url: string }
  | { type: "direct-scheme"; schemeUrl: string; fallbackUrl: string; platform: string }
  | { type: "android-intent"; intentUrl: string; fallbackUrl: string }
  | {
      type: "ios-direct";
      url: string;
      targetApp: string | null;
      sourceApp: string | null;
      schemeUrl: string | null;
    }
  | {
      type: "overlay-only";
      url: string;
      platform: string;
      sourceApp: string | null;
    }
  | { type: "ios-bounce"; url: string; platform: string; sourceApp: string | null };

/**
 * Decision tree:
 *
 * 1. Normal browser + iOS → native scheme (spotify://, youtube://) with https fallback
 * 2. Normal browser + Android/Desktop → direct redirect
 * 3. Android in-app browser → intent:// auto-escape, overlay fallback after 1.5s
 * 4. iOS in-app browser → ios-direct (server-side 302 redirect for Universal Links)
 */
export function getRedirectStrategy(
  url: string,
  platform: string | null,
  inAppResult: InAppResult,
): RedirectStrategy {
  const targetPlatform = platform || null;
  const appConfig = targetPlatform ? APP_REGISTRY[targetPlatform] : null;

  // --- Not in an in-app browser ---
  if (!inAppResult.isInApp) {
    // iOS normal browser: try native scheme to open app directly
    if (inAppResult.isIOS && appConfig?.iosScheme && targetPlatform) {
      const schemeUrl = buildNativeSchemeUrl(url, targetPlatform);
      if (schemeUrl) {
        return {
          type: "direct-scheme",
          schemeUrl,
          fallbackUrl: url,
          platform: targetPlatform,
        };
      }
    }

    // Android/Desktop or no scheme available → direct
    return { type: "direct", url };
  }

  // --- In an in-app browser ---

  // Android in-app browser → use intent URL
  if (inAppResult.isAndroid) {
    if (appConfig) {
      // E-commerce platforms use fallback intent (opens web if app not installed)
      const isEcommerce = targetPlatform && ECOMMERCE_PLATFORMS.has(targetPlatform);
      const intentUrl = isEcommerce
        ? buildAndroidIntentWithFallback(
            url,
            appConfig.androidPackage,
            appConfig.iosFallbackUrl || url,
          )
        : buildAndroidIntent(url, appConfig.androidPackage);
      return {
        type: "android-intent",
        intentUrl,
        fallbackUrl: url,
      };
    }
    // No known package → intent without package (less reliable) or overlay
    return {
      type: "android-intent",
      intentUrl: `intent://${url.replace(/^https?:\/\//, "")}#Intent;scheme=https;end`,
      fallbackUrl: url,
    };
  }

  // iOS in-app browser → ios-direct with optional native scheme
  if (inAppResult.isIOS) {
    const schemeUrl = targetPlatform ? buildNativeSchemeUrl(url, targetPlatform) : null;
    return {
      type: "ios-direct",
      url,
      targetApp: targetPlatform,
      sourceApp: inAppResult.app,
      schemeUrl,
    };
  }

  // Fallback — direct redirect
  return { type: "direct", url };
}
