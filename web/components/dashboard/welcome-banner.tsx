"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { IconCircleCheck, IconX } from "@tabler/icons-react";

export function WelcomeBanner() {
  const searchParams = useSearchParams();
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (searchParams.get("welcome") === "1") {
      setShow(true);
      // Clean URL without reload
      window.history.replaceState({}, "", "/dashboard/my-tiklam");
      // Auto-dismiss after 8 seconds
      const timer = setTimeout(() => setShow(false), 8000);
      return () => clearTimeout(timer);
    }
  }, [searchParams]);

  if (!show) return null;

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className="mx-4 sm:mx-6 mt-4 rounded-xl border border-[var(--color-success)]/20 bg-[var(--color-success-light)] px-4 py-3 flex items-center gap-3"
        >
          <IconCircleCheck className="h-5 w-5 text-[var(--color-success-text)] flex-shrink-0" />
          <p className="flex-1 text-sm font-medium text-[var(--color-success-text)]">
            Tıkla&apos;ya hoş geldin! Profilini özelleştirmek için doğru yerdesin.
          </p>
          <button
            onClick={() => setShow(false)}
            aria-label="Kapat"
            className="p-2 -mr-1 rounded-lg text-[var(--color-success-text)]/60 hover:text-[var(--color-success-text)] hover:bg-[var(--color-success-light)] transition-colors flex-shrink-0"
          >
            <IconX className="h-4 w-4" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
