"use client";

import { useRef, useCallback, useEffect, type ReactNode } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { IconX } from "@tabler/icons-react";
import { cn } from "@/lib/utils";

interface DialogShellProps {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  /** Dialog width: "sm" (384px), "md" (448px), "lg" (672px). Default "md". */
  size?: "sm" | "md" | "lg";
  /** Hide the default close button (e.g. for custom headers). */
  hideClose?: boolean;
  /** Additional className on the dialog container. */
  className?: string;
}

const sizeMap = {
  sm: "max-w-sm",
  md: "max-w-md",
  lg: "max-w-2xl",
};

export function DialogShell({
  open,
  onClose,
  children,
  size = "md",
  hideClose = false,
  className,
}: DialogShellProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  // Trap focus inside dialog
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (e.key !== "Tab" || !dialogRef.current) return;
      const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), textarea, input:not([disabled]), select, [tabindex]:not([tabindex="-1"])'
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    },
    [onClose]
  );

  // Save & restore focus
  useEffect(() => {
    if (open) {
      previousFocusRef.current = document.activeElement as HTMLElement;
    } else if (previousFocusRef.current) {
      previousFocusRef.current.focus();
      previousFocusRef.current = null;
    }
  }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/70"
            onClick={onClose}
            aria-hidden="true"
          />

          {/* Dialog */}
          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            tabIndex={-1}
            onKeyDown={handleKeyDown}
            initial={{ y: 48, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 48, opacity: 0 }}
            transition={{ type: "spring", damping: 26, stiffness: 300 }}
            className={cn(
              "relative z-10 w-full mx-4 rounded-2xl bg-zinc-900 border border-zinc-800 shadow-2xl flex flex-col overflow-hidden outline-none",
              sizeMap[size],
              className
            )}
            style={{ maxHeight: "90vh" }}
          >
            {/* Close button */}
            {!hideClose && (
              <button
                onClick={onClose}
                className="absolute top-4 right-4 z-20 rounded-lg p-2 text-zinc-400 hover:bg-white/10 hover:text-white transition-colors"
                aria-label="Kapat"
              >
                <IconX className="h-5 w-5" />
              </button>
            )}

            {children}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

interface DialogHeaderProps {
  title: string;
  subtitle?: string;
  icon?: ReactNode;
}

export function DialogHeader({ title, subtitle, icon }: DialogHeaderProps) {
  return (
    <div className="flex items-center gap-2.5 px-5 pt-5 pb-4 pr-14">
      {icon && (
        <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand-500/15 shrink-0">
          {icon}
        </div>
      )}
      <div className="min-w-0">
        <h2 className="text-base font-semibold text-white truncate">{title}</h2>
        {subtitle && (
          <p className="text-xs text-zinc-500 mt-0.5">{subtitle}</p>
        )}
      </div>
    </div>
  );
}
