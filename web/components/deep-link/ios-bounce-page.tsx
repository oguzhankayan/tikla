"use client";

import { useState, useEffect, useRef } from "react";
import { getPlatformInstructions } from "@/lib/deep-link/overlay-config";
import { motion, AnimatePresence } from "framer-motion";
import {
  IconExternalLink,
  IconCopy,
  IconCheck,
  IconChevronUp,
} from "@tabler/icons-react";

interface IOSBouncePageProps {
  url: string;
  targetApp: string | null;
  sourceApp: string | null;
  schemeUrl?: string | null;
}

const PLATFORM_NAMES: Record<string, string> = {
  telegram: "Telegram",
  whatsapp: "WhatsApp",
  youtube: "YouTube",
  spotify: "Spotify",
  instagram: "Instagram",
  tiktok: "TikTok",
  twitter: "X (Twitter)",
  twitch: "Twitch",
  linkedin: "LinkedIn",
  discord: "Discord",
  trendyol: "Trendyol",
  hepsiburada: "Hepsiburada",
  amazon_tr: "Amazon",
  n11: "n11",
  ciceksepeti: "Ciceksepeti",
  boyner: "Boyner",
  lcwaikiki: "LC Waikiki",
  sahibinden: "Sahibinden",
  unknown: "Browser",
};

export function IOSBouncePage({ url, targetApp, sourceApp, schemeUrl }: IOSBouncePageProps) {
  const [showOverlay, setShowOverlay] = useState(false);
  const [copied, setCopied] = useState(false);
  const redirectAttempted = useRef(false);

  const appName = PLATFORM_NAMES[targetApp || "unknown"] || PLATFORM_NAMES.unknown;
  const instructions = getPlatformInstructions(sourceApp, true);

  useEffect(() => {
    if (redirectAttempted.current) return;
    redirectAttempted.current = true;

    // Listen for visibility change — when user returns from native app,
    // show the overlay so they don't see "link not found" in the in-app browser.
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        setShowOverlay(true);
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);

    // Try native scheme first (youtube://, spotify://, etc.) to bypass
    // in-app browser restrictions, then fall back to regular URL.
    if (schemeUrl) {
      window.location.href = schemeUrl;
    } else {
      window.location.href = url;
    }

    // After 1.5s check if app opened
    const timer = setTimeout(() => {
      if (document.hidden) {
        // App opened — fire analytics
        fetch("/api/analytics/deeplink-event", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            event: "ios_app_opened",
            targetApp,
            sourceApp,
          }),
        }).catch(() => {});
        return;
      }

      // Scheme didn't work — try regular URL before showing overlay
      if (schemeUrl) {
        window.location.href = url;
      }

      // App didn't open → show overlay after another delay
      const fallbackTimer = setTimeout(() => {
        if (document.hidden) return;
        fetch("/api/analytics/deeplink-event", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            event: "ios_overlay_shown",
            targetApp,
            sourceApp,
          }),
        }).catch(() => {});
        setShowOverlay(true);
      }, schemeUrl ? 1500 : 0);

      return () => clearTimeout(fallbackTimer);
    }, 1500);

    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [url, targetApp, sourceApp]);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const textArea = document.createElement("textarea");
      textArea.value = url;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand("copy");
      document.body.removeChild(textArea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  const instructionText = instructions.step2
    ? `${instructions.step1} ve ${instructions.step2.charAt(0).toLowerCase() + instructions.step2.slice(1)}`
    : instructions.step1;

  // Loading state (while waiting 1.5s)
  if (!showOverlay) {
    return (
      <div className="fixed inset-0 flex flex-col items-center justify-center bg-[#0f0f11]">
        <div className="text-3xl font-bold text-white tracking-tight mb-6">
          tikla.to
        </div>
        <div className="w-8 h-8 border-2 border-[#7c3aed] border-t-transparent rounded-full animate-spin" />
        <p className="mt-4 text-[#a1a1aa] text-sm">Aciliyor...</p>
      </div>
    );
  }

  // Overlay state (app didn't open)
  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-brand-600 via-brand-600 to-brand-800 px-6">
      {/* Animated background dots */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {Array.from({ length: 20 }).map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-2 h-2 rounded-full bg-white/10"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
            animate={{
              opacity: [0.1, 0.3, 0.1],
              scale: [1, 1.5, 1],
            }}
            transition={{
              duration: 3 + Math.random() * 2,
              repeat: Infinity,
              delay: Math.random() * 2,
            }}
          />
        ))}
      </div>

      {/* Pulsing arrow pointing to top-right */}
      <motion.div
        className="absolute top-6 right-6 z-20"
        animate={{ y: [0, -8, 0] }}
        transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
      >
        <div className="flex flex-col items-center gap-1">
          <IconChevronUp className="w-8 h-8 text-white drop-shadow-lg" />
          <IconChevronUp className="w-8 h-8 text-white/60 -mt-5 drop-shadow-lg" />
        </div>
      </motion.div>

      {/* Logo */}
      <motion.div
        className="mb-8 z-10"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <div className="text-3xl font-bold text-white tracking-tight">
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-white to-brand-200">
            Tikla
          </span>
        </div>
      </motion.div>

      {/* Glass card */}
      <motion.div
        className="relative z-10 w-full max-w-sm"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        <div className="bg-white/15 backdrop-blur-xl rounded-2xl p-8 border border-white/20 shadow-2xl">
          {/* App icon */}
          <motion.div
            className="flex justify-center mb-6"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 200, delay: 0.4 }}
          >
            <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center border border-white/30">
              <IconExternalLink className="w-8 h-8 text-white" />
            </div>
          </motion.div>

          {/* Status text */}
          <motion.h2
            className="text-xl font-bold text-white text-center mb-2"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            {appName} baglantisi aciliyor
          </motion.h2>

          {/* Instructions */}
          <motion.p
            className="text-white/80 text-sm text-center mb-4 leading-relaxed"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            transition={{ delay: 0.1 }}
          >
            {instructionText}
          </motion.p>

          {/* Divider */}
          <div className="border-t border-white/10 mb-6" />

          {/* URL display */}
          <motion.div
            className="bg-black/20 rounded-xl px-4 py-3 mb-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
          >
            <p className="text-white/70 text-xs truncate font-mono">{url}</p>
          </motion.div>

          {/* IconCopy link button */}
          <motion.button
            onClick={handleCopy}
            className="w-full flex items-center justify-center gap-2 bg-white/20 hover:bg-white/30 text-white font-medium py-3 px-4 rounded-xl transition-colors border border-white/20"
            whileTap={{ scale: 0.97 }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.9 }}
          >
            <AnimatePresence mode="wait">
              {copied ? (
                <motion.span
                  key="copied"
                  className="flex items-center gap-2"
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                >
                  <IconCheck className="w-4 h-4" />
                  Kopyalandi!
                </motion.span>
              ) : (
                <motion.span
                  key="copy"
                  className="flex items-center gap-2"
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                >
                  <IconCopy className="w-4 h-4" />
                  Baglantiyi Kopyala
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>
        </div>
      </motion.div>

      {/* Bottom branding */}
      <motion.p
        className="mt-8 text-white/30 text-xs z-10"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2 }}
      >
        Powered by Tikla
      </motion.p>
    </div>
  );
}
