"use client";

import { useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { getImageUrl, isOwnStorageUrl } from "@/lib/image-url";
import type { Link } from "@/lib/db/schema";

interface ExclusiveContentCardProps {
  link: Link;
  buttonColor: string;
  buttonTextColor: string;
  textColor: string;
  userId: string;
}

export function ExclusiveContentCard({
  link,
  buttonColor,
  buttonTextColor,
  textColor,
  userId,
}: ExclusiveContentCardProps) {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [error, setError] = useState("");

  const meta = link.metadata as {
    description?: string;
    unlockButtonText?: string;
    gateType?: string;
  } | null;

  const unlockText = meta?.unlockButtonText || "İçeriği Aç";
  const description = meta?.description;
  const hasThumbnail = !!link.thumbnailUrl;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || submitting) return;

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      setError("Geçerli bir e-posta adresi girin");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const res = await fetch(`/api/exclusive-content/${link.id}/unlock`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), userId }),
      });

      if (res.ok) {
        const data = await res.json();
        setUnlocked(true);
        // Redirect to content after a brief moment
        if (data.url && data.url !== "#exclusive") {
          setTimeout(() => {
            window.open(data.url, "_blank", "noopener,noreferrer");
          }, 500);
        }
      } else {
        const err = await res.json().catch(() => null);
        setError(err?.error || "Bir hata oluştu. Lütfen tekrar deneyin.");
      }
    } catch {
      setError("Bağlantı hatası. Lütfen tekrar deneyin.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <motion.div
      className="w-full overflow-hidden rounded-xl border border-white/[0.08]"
      style={{ backgroundColor: `${buttonColor}10` }}
      initial={{ opacity: 0, y: 20, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.45, ease: [0.25, 1, 0.5, 1] }}
    >
      {/* Thumbnail with lock overlay */}
      <div className="relative w-full aspect-video">
        {hasThumbnail ? (
          <>
            {isOwnStorageUrl(link.thumbnailUrl!) ? (
              <Image
                src={getImageUrl(link.thumbnailUrl!, 672)}
                alt={link.title || ""}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 672px"
              />
            ) : (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={link.thumbnailUrl!}
                alt={link.title || ""}
                className="absolute inset-0 w-full h-full object-cover"
                loading="lazy"
              />
            )}
            {!unlocked && (
              <div className="absolute inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center">
                <div className="h-12 w-12 rounded-full bg-white/15 backdrop-blur-md flex items-center justify-center">
                  <svg
                    className="h-6 w-6 text-white"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                </div>
              </div>
            )}
          </>
        ) : (
          <div
            className="absolute inset-0 flex items-center justify-center"
            style={{ backgroundColor: `${buttonColor}15` }}
          >
            <div className="h-12 w-12 rounded-full bg-white/10 flex items-center justify-center">
              <svg
                className="h-6 w-6"
                style={{ color: buttonColor }}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
            </div>
          </div>
        )}
      </div>

      {/* Content area */}
      <div className="p-4">
        <h3
          className="text-base font-bold"
          style={{ color: textColor }}
        >
          {link.title}
        </h3>
        {description && (
          <p
            className="text-sm mt-1 opacity-70 line-clamp-2"
            style={{ color: textColor }}
          >
            {description}
          </p>
        )}

        {/* Email form or success state */}
        {unlocked ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mt-3 rounded-xl px-4 py-3 text-center"
            style={{ backgroundColor: `${buttonColor}20` }}
          >
            <svg
              className="h-5 w-5 mx-auto mb-1"
              style={{ color: buttonColor }}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M20 6 9 17l-5-5" />
            </svg>
            <p className="text-sm font-semibold" style={{ color: buttonColor }}>
              İçerik açıldı!
            </p>
            {link.url && link.url !== "#exclusive" && (
              <a
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block mt-1 text-xs underline underline-offset-2 opacity-80 hover:opacity-100 transition-opacity"
                style={{ color: buttonColor }}
              >
                Tekrar aç
              </a>
            )}
          </motion.div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-3 space-y-2">
            <div className="flex gap-2">
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError("");
                }}
                placeholder="E-posta adresiniz"
                required
                className="flex-1 rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-sm placeholder:opacity-40 focus:outline-none focus:ring-2 focus:ring-offset-0"
                style={{
                  color: textColor,
                  borderColor: `${buttonColor}30`,
                  // @ts-expect-error CSS custom property
                  "--tw-ring-color": `${buttonColor}40`,
                }}
              />
              <button
                type="submit"
                disabled={submitting || !email.trim()}
                className="shrink-0 rounded-xl px-4 py-2.5 text-sm font-bold transition-all hover:opacity-90 disabled:opacity-50"
                style={{
                  backgroundColor: buttonColor,
                  color: buttonTextColor,
                }}
              >
                {submitting ? (
                  <svg
                    className="h-4 w-4 animate-spin"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                  </svg>
                ) : (
                  unlockText
                )}
              </button>
            </div>
            {error && (
              <p className="text-xs text-red-400">{error}</p>
            )}
            <p
              className="text-[10px] opacity-40 text-center"
              style={{ color: textColor }}
            >
              E-posta adresiniz güvende tutulur
            </p>
          </form>
        )}
      </div>
    </motion.div>
  );
}
