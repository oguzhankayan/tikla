"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { IconX } from "@tabler/icons-react";
import {
  detectInAppClient,
  getOpenInBrowserInstructions,
  type ClientInAppResult,
  type BrowserOpenInstruction,
} from "./detect-inapp";
import { detectPlatform } from "@/lib/deep-link/app-registry";

interface InAppBrowserOverlayProps {
  /** Only show overlay when explicitly enabled (requires Pro+ plan AND user toggle) */
  enabled?: boolean;
  /** Link list to check if clicked link goes to a known platform (skip overlay) */
  links?: { id: string; url: string }[];
  /** Force overlay for all links (used when the in-app browser blocks /go/ navigations, e.g. TikTok) */
  forceAll?: boolean;
}

/**
 * Full-screen overlay shown when the user is in an in-app browser.
 * Shows animated arrow pointing to the menu button and step-by-step instructions.
 */
export function InAppBrowserOverlay({ enabled = false, links = [], forceAll = false }: InAppBrowserOverlayProps) {
  const [browserInfo, setBrowserInfo] = useState<ClientInAppResult | null>(null);
  const [instructions, setInstructions] = useState<BrowserOpenInstruction | null>(null);
  const [dismissed, setDismissed] = useState(false);
  const [show, setShow] = useState(false);

  useEffect(() => {
    const info = detectInAppClient();
    setBrowserInfo(info);

    if (!info.isInApp) return;

    // TikTok (and some other in-app browsers) block navigation to /go/ URLs
    // entirely, showing their own "Open in browser" page. For these browsers
    // we must always intercept link clicks regardless of the enabled setting.
    const blocksGoNavigation = info.app === "tiktok" || info.app === "snapchat";
    const isActive = enabled || blocksGoNavigation;
    if (!isActive) return;

    // Check if already dismissed in this session
    const key = `inapp_dismissed_${info.app}`;
    if (sessionStorage.getItem(key)) return;

    const instr = getOpenInBrowserInstructions(info.app, info.isIOS);
    setInstructions(instr);

    // Show overlay on first link click, not on page load.
    // When forceAll or browser blocks /go/ navigations, intercept ALL link clicks.
    // Otherwise, skip overlay for whitelisted domains — they open via native app scheme.
    const shouldSkipPlatformCheck = forceAll || blocksGoNavigation;
    const handleLinkClick = (e: MouseEvent) => {
      const anchor = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="/go/"]');
      if (!anchor) return;
      // Already dismissed — let clicks through
      if (sessionStorage.getItem(key)) return;

      if (!shouldSkipPlatformCheck) {
        // Extract linkId from href (/go/{linkId}) and check if it's a known platform
        const linkId = anchor.getAttribute("href")?.replace("/go/", "");
        if (linkId) {
          const link = links.find((l) => l.id === linkId);
          if (link && detectPlatform(link.url)) {
            // Known platform — skip overlay, let /go/[linkId] handle it
            return;
          }
        }
      }

      e.preventDefault();
      e.stopPropagation();
      setShow(true);
    };

    document.addEventListener("click", handleLinkClick, true);
    return () => document.removeEventListener("click", handleLinkClick, true);
  }, [enabled, forceAll, links]);

  const handleDismiss = useCallback(() => {
    setDismissed(true);
    if (browserInfo?.app) {
      sessionStorage.setItem(`inapp_dismissed_${browserInfo.app}`, "1");
    }
    setTimeout(() => setShow(false), 300);
  }, [browserInfo]);

  if (!show || !instructions || dismissed) return null;

  return (
    <AnimatePresence>
      {!dismissed && (
        <motion.div
          className="fixed inset-0 z-[9999] flex flex-col"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
        >
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            onClick={handleDismiss}
          />

          {/* Animated arrow pointing to menu position */}
          <ArrowIndicator
            position={instructions.menuPosition}
            menuIcon={instructions.menuIcon}
          />

          {/* Instruction card at bottom */}
          <motion.div
            className="relative mt-auto mx-4 mb-8 z-10"
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200, damping: 25 }}
          >
            <div className="bg-white rounded-2xl p-6 shadow-2xl">
              {/* Close button */}
              <button
                onClick={handleDismiss}
                aria-label="Kapat"
                className="absolute top-4 right-4 p-1.5 rounded-full bg-zinc-100 text-zinc-400 hover:text-zinc-600 hover:bg-zinc-200 transition-colors"
              >
                <IconX className="h-4 w-4" />
              </button>

              {/* App badge */}
              <div className="flex items-center gap-2 mb-4">
                <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-brand-500 to-brand-600 flex items-center justify-center">
                  <span className="text-white text-xs font-bold">T</span>
                </div>
                <div>
                  <p className="text-xs font-semibold text-zinc-900">Tıkla</p>
                  <p className="text-[10px] text-zinc-500">
                    {instructions.appName} tarayıcısında açtın
                  </p>
                </div>
              </div>

              {/* Title */}
              <h3 className="text-lg font-bold text-zinc-900 mb-1">
                Daha iyi deneyim için tarayıcıda aç
              </h3>
              <p className="text-sm text-zinc-500 mb-5">
                Linkler düzgün çalışsın diye tarayıcına yönlendirelim
              </p>

              {/* Steps */}
              <div className="space-y-3">
                {instructions.steps.map((step, i) => (
                  <motion.div
                    key={i}
                    className="flex items-start gap-3"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.4 + i * 0.15 }}
                  >
                    <div className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-100 text-brand-600 text-xs font-bold flex-shrink-0">
                      {i + 1}
                    </div>
                    <p className="text-sm text-zinc-700 pt-0.5 leading-relaxed">
                      {step}
                    </p>
                  </motion.div>
                ))}
              </div>

              {/* Dismiss button */}
              <button
                onClick={handleDismiss}
                className="w-full mt-5 py-3 rounded-2xl bg-zinc-100 text-sm font-medium text-zinc-600 hover:bg-zinc-200 transition-colors"
              >
                Anladım, kapat
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/**
 * Animated arrow pointing to the browser's menu button.
 */
function ArrowIndicator({
  position,
  menuIcon,
}: {
  position: BrowserOpenInstruction["menuPosition"];
  menuIcon: BrowserOpenInstruction["menuIcon"];
}) {
  // Determine arrow placement
  const positionClasses =
    position === "top-right"
      ? "top-2 right-3"
      : position === "bottom-right"
        ? "bottom-20 right-3"
        : "bottom-20 left-1/2 -translate-x-1/2";

  const isBottom = position.startsWith("bottom");

  return (
    <motion.div
      className={`absolute z-20 ${positionClasses} flex flex-col items-center`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.5 }}
    >
      {/* Pulsing circle around the menu icon area */}
      <motion.div
        className="relative"
        animate={{
          y: isBottom ? [0, 8, 0] : [0, -8, 0],
        }}
        transition={{
          duration: 1.2,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      >
        {/* Arrow SVG */}
        <svg
          width="60"
          height="80"
          viewBox="0 0 60 80"
          className={isBottom ? "rotate-180" : ""}
        >
          {/* Arrow shaft */}
          <motion.path
            d="M30 70 L30 20"
            stroke="white"
            strokeWidth="3"
            strokeLinecap="round"
            fill="none"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.6, delay: 0.6 }}
          />
          {/* Arrow head */}
          <motion.path
            d="M18 32 L30 18 L42 32"
            stroke="white"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
          />
        </svg>

        {/* Label below arrow */}
        <motion.div
          className={`absolute ${isBottom ? "top-0 -translate-y-full" : "bottom-0 translate-y-full"} left-1/2 -translate-x-1/2 whitespace-nowrap`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2 }}
        >
          <span className="bg-white text-zinc-900 text-xs font-bold px-3 py-1.5 rounded-full shadow-lg">
            {menuIcon === "safari" ? "Safari'ye dokun" : "Buraya dokun ↑"}
          </span>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
