"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  IconCheck,
  IconX,
  IconChevronRight,
  IconChevronUp,
  IconSparkles,
} from "@tabler/icons-react";
import { cn } from "@/lib/utils";

interface CompletionStep {
  label: string;
  done: boolean;
  href: string;
}

interface ProfileCompletionProps {
  steps: CompletionStep[];
}

// ─── Confetti particle ───

function ConfettiPiece({ index }: { index: number }) {
  const colors = ["#a855f7", "#6d28d9", "#10b981", "#34d399", "#fbbf24", "#f472b6", "#60a5fa"];
  const color = colors[index % colors.length];
  const left = 10 + Math.random() * 80;
  const delay = Math.random() * 0.3;
  const duration = 1.2 + Math.random() * 0.8;
  const rotation = Math.random() * 720 - 360;
  const size = 4 + Math.random() * 4;
  const isCircle = index % 3 === 0;

  return (
    <motion.div
      initial={{ y: 0, x: 0, opacity: 1, rotate: 0, scale: 1 }}
      animate={{
        y: -(80 + Math.random() * 120),
        x: (Math.random() - 0.5) * 160,
        opacity: 0,
        rotate: rotation,
        scale: 0.3,
      }}
      transition={{ duration, delay, ease: "easeOut" }}
      className="absolute pointer-events-none"
      style={{
        left: `${left}%`,
        bottom: "100%",
        width: size,
        height: isCircle ? size : size * 2.5,
        backgroundColor: color,
        borderRadius: isCircle ? "50%" : "1px",
      }}
    />
  );
}

const COMPLETION_DISMISSED_KEY = "tikla_profile_completion_dismissed";
const CELEBRATION_SHOWN_KEY = "tikla_profile_celebration_shown";

export function ProfileCompletion({ steps }: ProfileCompletionProps) {
  const [dismissed, setDismissed] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);
  const [celebrationDone, setCelebrationDone] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  // Hydrate state from localStorage on client mount
  useEffect(() => {
    const isDismissed = localStorage.getItem(COMPLETION_DISMISSED_KEY) === "true";
    const isCelebrated = localStorage.getItem(CELEBRATION_SHOWN_KEY) === "true";
    setDismissed(isDismissed);
    setCelebrationDone(isCelebrated);
    setHydrated(true);
  }, []);

  const doneCount = steps.filter((s) => s.done).length;
  const total = steps.length;
  const pct = Math.round((doneCount / total) * 100);
  const remaining = steps.filter((s) => !s.done);
  const allDone = pct === 100;

  const handleDismiss = useCallback(() => {
    setDismissed(true);
    localStorage.setItem(COMPLETION_DISMISSED_KEY, "true");
  }, []);

  // Celebrate on 100% — only once ever
  useEffect(() => {
    if (hydrated && allDone && !celebrationDone) {
      setShowCelebration(true);
      setExpanded(true);
      setCelebrationDone(true);
      localStorage.setItem(CELEBRATION_SHOWN_KEY, "true");
      // Mark as dismissed immediately so it won't reappear if user navigates away
      localStorage.setItem(COMPLETION_DISMISSED_KEY, "true");
      const timer = setTimeout(() => {
        setShowCelebration(false);
        // Auto-dismiss after celebration
        setTimeout(() => {
          handleDismiss();
        }, 2000);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [hydrated, allDone, celebrationDone, handleDismiss]);

  // Once celebration has been shown (all steps completed at least once), never show again
  if (!hydrated || dismissed || celebrationDone) return null;

  return (
    <div className="fixed bottom-20 lg:bottom-6 left-4 right-4 lg:left-[252px] lg:right-auto z-30 lg:w-[260px]">
      <AnimatePresence mode="wait">
        <motion.div
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 80, opacity: 0 }}
          transition={{ type: "spring", damping: 24, stiffness: 300 }}
          className="relative"
        >
          {/* Confetti */}
          <AnimatePresence>
            {showCelebration && (
              <div className="absolute inset-0 overflow-visible pointer-events-none">
                {Array.from({ length: 30 }).map((_, i) => (
                  <ConfettiPiece key={i} index={i} />
                ))}
              </div>
            )}
          </AnimatePresence>

          <div
            className={cn(
              "rounded-2xl border shadow-2xl shadow-black/40 backdrop-blur-xl overflow-hidden transition-colors",
              allDone
                ? "border-emerald-500/30 bg-zinc-900/95"
                : "border-white/[0.08] bg-zinc-900/95"
            )}
          >
            {/* Header bar - always visible, clickable */}
            <button
              onClick={() => !allDone && setExpanded((prev) => !prev)}
              className="w-full flex items-center gap-3 px-4 py-3 hover:bg-white/[0.02] transition-colors"
            >
              {/* Progress ring or check */}
              {allDone ? (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", damping: 12, stiffness: 200, delay: 0.2 }}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-500"
                >
                  <IconCheck className="h-5 w-5 text-white" strokeWidth={3} />
                </motion.div>
              ) : (
                <div className="relative flex-shrink-0">
                  <svg width="36" height="36" viewBox="0 0 36 36">
                    <circle
                      cx="18" cy="18" r="14"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      className="text-zinc-800"
                    />
                    <motion.circle
                      cx="18" cy="18" r="14"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      className="text-brand-500"
                      strokeDasharray={87.96}
                      initial={{ strokeDashoffset: 87.96 }}
                      animate={{ strokeDashoffset: 87.96 - (87.96 * pct) / 100 }}
                      transition={{ duration: 0.8, ease: "easeOut" }}
                      transform="rotate(-90 18 18)"
                    />
                  </svg>
                  <span className="absolute inset-0 flex items-center justify-center text-[9px] font-bold text-brand-400">
                    {doneCount}/{total}
                  </span>
                </div>
              )}

              {/* Text */}
              <div className="flex-1 text-left min-w-0">
                {allDone ? (
                  <motion.p
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-sm font-semibold text-emerald-400"
                  >
                    Tebrikler! Profil tamamlandı
                  </motion.p>
                ) : (
                  <>
                    <p className="text-xs font-semibold text-white">
                      Profilini tamamla
                    </p>
                    <p className="text-[11px] text-zinc-500">
                      {remaining.length} adım kaldı
                    </p>
                  </>
                )}
              </div>

              {/* Expand/dismiss */}
              {!allDone && (
                <IconChevronUp
                  className={cn(
                    "h-4 w-4 text-zinc-500 transition-transform",
                    expanded ? "rotate-180" : "rotate-0"
                  )}
                />
              )}

              {allDone && (
                <button
                  onClick={(e) => { e.stopPropagation(); handleDismiss(); }}
                  className="rounded-lg p-2 -mr-1 text-zinc-600 hover:text-zinc-400 transition-colors"
                >
                  <IconX className="h-4 w-4" />
                </button>
              )}
            </button>

            {/* Expandable steps */}
            <AnimatePresence>
              {expanded && !allDone && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden"
                >
                  <div className="px-3 pb-3 space-y-0.5">
                    {steps.map((step) => (
                      <Link
                        key={step.label}
                        href={step.done ? "#" : step.href}
                        onClick={step.done ? (e) => e.preventDefault() : undefined}
                        className={cn(
                          "flex items-center gap-2.5 rounded-lg px-3 py-2 transition-colors",
                          step.done
                            ? "opacity-40 cursor-default"
                            : "hover:bg-white/[0.05]"
                        )}
                      >
                        <div
                          className={cn(
                            "flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-[1.5px] transition-colors",
                            step.done
                              ? "border-emerald-500 bg-emerald-500"
                              : "border-zinc-600"
                          )}
                        >
                          {step.done && <IconCheck className="h-2 w-2 text-white" strokeWidth={3} />}
                        </div>
                        <span
                          className={cn(
                            "flex-1 text-[12px]",
                            step.done
                              ? "text-zinc-500 line-through"
                              : "text-zinc-300"
                          )}
                        >
                          {step.label}
                        </span>
                        {!step.done && (
                          <IconChevronRight className="h-3 w-3 text-zinc-600" />
                        )}
                      </Link>
                    ))}
                  </div>

                  {/* Dismiss link */}
                  <div className="border-t border-white/[0.04] px-4 py-2">
                    <button
                      onClick={() => handleDismiss()}
                      className="text-[11px] text-zinc-600 hover:text-zinc-400 transition-colors"
                    >
                      Gizle
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
