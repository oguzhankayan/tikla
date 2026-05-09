"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { IconAlertTriangle, IconX } from "@tabler/icons-react";
import { detectInAppClient, getOpenInBrowserInstructions } from "./detect-inapp";

/**
 * A non-intrusive warning banner shown at the top of /ref and /davet pages
 * when the user is visiting from an in-app browser.
 * Does not interfere with page functionality.
 */
export function InAppBanner() {
  const [show, setShow] = useState(false);
  const [instructionText, setInstructionText] = useState("");

  useEffect(() => {
    const result = detectInAppClient();
    if (!result.isInApp) return;

    const instructions = getOpenInBrowserInstructions(result.app, result.isIOS);
    const text = instructions.steps.join(" → ");
    setInstructionText(text);
    setShow(true);
  }, []);

  if (!show) return null;

  return (
    <AnimatePresence>
      <motion.div
        className="fixed top-0 left-0 right-0 z-50"
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: -100, opacity: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
      >
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-3">
          <div className="flex items-start gap-3 max-w-lg mx-auto">
            <IconAlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-amber-800">
                Uygulama içi tarayıcıdasın
              </p>
              <p className="text-xs text-amber-600 mt-0.5 leading-relaxed">
                Daha iyi bir deneyim için tarayıcıda aç: {instructionText}
              </p>
            </div>
            <button
              onClick={() => setShow(false)}
              className="flex-shrink-0 p-1 rounded-full hover:bg-amber-100 transition-colors"
            >
              <IconX className="w-4 h-4 text-amber-500" />
            </button>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
