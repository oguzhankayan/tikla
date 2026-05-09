/**
 * Client-side in-app browser detection utility.
 * This runs in the browser (unlike the server-side detect.ts in lib/).
 */

import { getPlatformInstructions, type PlatformInstruction } from "@/lib/deep-link/overlay-config";

export interface ClientInAppResult {
  isInApp: boolean;
  app: string | null;
  isIOS: boolean;
  isAndroid: boolean;
  canOpenExternalBrowser: boolean;
}

const IN_APP_RULES: Record<string, RegExp> = {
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

/**
 * Detects if the current browser is an in-app browser.
 * Must be called in a client component (requires `window` and `navigator`).
 */
export function detectInAppClient(): ClientInAppResult {
  if (typeof window === "undefined" || typeof navigator === "undefined") {
    return {
      isInApp: false,
      app: null,
      isIOS: false,
      isAndroid: false,
      canOpenExternalBrowser: true,
    };
  }

  const ua = navigator.userAgent;
  const isIOS = /iPhone|iPad|iPod/i.test(ua);
  const isAndroid = /Android/i.test(ua);

  // Check Telegram via window objects first (UA detection is unreliable)
  if (
    (window as Record<string, unknown>).TelegramWebviewProxy ||
    ((window as Record<string, unknown>).Telegram as Record<string, unknown>)?.WebApp
  ) {
    return {
      isInApp: true,
      app: "telegram",
      isIOS,
      isAndroid,
      canOpenExternalBrowser: isAndroid,
    };
  }

  for (const [app, regex] of Object.entries(IN_APP_RULES)) {
    if (regex.test(ua)) {
      return {
        isInApp: true,
        app,
        isIOS,
        isAndroid,
        canOpenExternalBrowser: isAndroid,
      };
    }
  }

  // Check for generic WebView indicators
  const isWebView =
    /wv|WebView/i.test(ua) ||
    (isAndroid && /;\s*wv\)/i.test(ua)) ||
    (isIOS && !/Safari\//i.test(ua) && /AppleWebKit/i.test(ua));

  if (isWebView) {
    return {
      isInApp: true,
      app: "webview",
      isIOS,
      isAndroid,
      canOpenExternalBrowser: isAndroid,
    };
  }

  return {
    isInApp: false,
    app: null,
    isIOS,
    isAndroid,
    canOpenExternalBrowser: true,
  };
}

/**
 * Returns the name of the in-app browser if detected, or null.
 */
export function getInAppBrowserName(): string | null {
  const result = detectInAppClient();
  return result.app;
}

/**
 * Checks if the user should be shown the "Open in Browser" instructions.
 */
export function shouldShowBounce(): boolean {
  const result = detectInAppClient();
  return result.isInApp && result.isIOS;
}

/**
 * App-specific instructions for opening in an external browser.
 * Now delegates to the central overlay-config.
 */
export type BrowserOpenInstruction = {
  appName: string;
  menuPosition: "top-right" | "bottom-right" | "bottom-center";
  menuIcon: "three-dots" | "three-dots-horizontal" | "share" | "compass" | "safari" | "more";
  steps: string[];
};

const APP_NAMES: Record<string, string> = {
  tiktok: "TikTok",
  instagram: "Instagram",
  facebook: "Facebook",
  messenger: "Messenger",
  snapchat: "Snapchat",
  twitter: "X (Twitter)",
  linkedin: "LinkedIn",
  telegram: "Telegram",
  line: "LINE",
  wechat: "WeChat",
};

function instructionToMenuIcon(instruction: PlatformInstruction): BrowserOpenInstruction["menuIcon"] {
  if (instruction.icon === "Safari") return "safari";
  return "three-dots";
}

export function getOpenInBrowserInstructions(
  app: string | null,
  isIOS: boolean,
): BrowserOpenInstruction {
  const instruction = getPlatformInstructions(app, isIOS);
  const steps = [instruction.step1];
  if (instruction.step2) steps.push(instruction.step2);

  return {
    appName: APP_NAMES[app || ""] || "Uygulama",
    menuPosition: instruction.menuPosition,
    menuIcon: instructionToMenuIcon(instruction),
    steps,
  };
}
