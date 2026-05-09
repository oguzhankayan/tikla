"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { IconExternalLink, IconCopy, IconCheck } from "@tabler/icons-react";

interface SchemeBouncePPageProps {
  schemeUrl: string;
  fallbackUrl: string;
  platform: string;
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
  facebook: "Facebook",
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

export function SchemeBouncePage({ schemeUrl, fallbackUrl, platform }: SchemeBouncePPageProps) {
  const [showFallback, setShowFallback] = useState(false);
  const [copied, setCopied] = useState(false);
  const attempted = useRef(false);

  const appName = PLATFORM_NAMES[platform] || PLATFORM_NAMES.unknown;

  useEffect(() => {
    if (attempted.current) return;
    attempted.current = true;

    // Try opening the native app via scheme URL
    window.location.href = schemeUrl;

    // After 1.5s, if still here (app didn't open), show fallback UI
    const timer = setTimeout(() => {
      if (!document.hidden) {
        setShowFallback(true);
      }
    }, 1500);

    // If user returns from app, show fallback UI so they see a usable page
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        setShowFallback(true);
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [schemeUrl, fallbackUrl]);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(fallbackUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const textArea = document.createElement("textarea");
      textArea.value = fallbackUrl;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand("copy");
      document.body.removeChild(textArea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  // Loading state (while waiting for native app to open)
  if (!showFallback) {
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

        <div className="text-3xl font-bold text-white tracking-tight mb-6 z-10">
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-white to-brand-200">
            Tıkla
          </span>
        </div>
        <div className="w-8 h-8 border-2 border-white border-t-transparent rounded-full animate-spin z-10" />
        <p className="mt-4 text-white/70 text-sm z-10">{appName} açılıyor...</p>
      </div>
    );
  }

  // Fallback state (app didn't open or user returned)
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

      {/* Logo */}
      <motion.div
        className="mb-8 z-10"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <div className="text-3xl font-bold text-white tracking-tight">
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-white to-brand-200">
            Tıkla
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
            {appName} bağlantısı açılıyor
          </motion.h2>

          {/* Instructions */}
          <motion.p
            className="text-white/80 text-sm text-center mb-4 leading-relaxed"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
          >
            Uygulama açılmadıysa aşağıdaki butona tıklayarak devam edebilirsiniz.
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
            <p className="text-white/70 text-xs truncate font-mono">{fallbackUrl}</p>
          </motion.div>

          {/* Open in browser button */}
          <motion.a
            href={fallbackUrl}
            className="w-full flex items-center justify-center gap-2 bg-white text-brand-700 font-semibold py-3 px-4 rounded-xl transition-colors border border-white/20 mb-3"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.9 }}
          >
            <IconExternalLink className="w-4 h-4" />
            Tarayıcıda Aç
          </motion.a>

          {/* IconCopy link button */}
          <motion.button
            onClick={handleCopy}
            className="w-full flex items-center justify-center gap-2 bg-white/20 hover:bg-white/30 text-white font-medium py-3 px-4 rounded-xl transition-colors border border-white/20"
            whileTap={{ scale: 0.97 }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.0 }}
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
                  Kopyalandı!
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
                  Bağlantıyı Kopyala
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
        Powered by Tıkla
      </motion.p>
    </div>
  );
}
