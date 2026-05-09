"use client";

import { createContext, useContext, useState, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  IconX,
  IconCircleCheck,
  IconAlertCircle,
  IconInfoCircle,
  IconArrowBack,
} from "@tabler/icons-react";
import { cn } from "@/lib/utils";

interface Toast {
  id: string;
  message: string;
  type: "success" | "error" | "info";
  action?: { label: string; onClick: () => void };
}

interface ToastContextType {
  toast: (message: string, type?: Toast["type"], action?: Toast["action"]) => void;
}

const ToastContext = createContext<ToastContextType | null>(null);

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error("useToast must be used within ToastProvider");
  return context;
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const timersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

  const dismiss = useCallback((id: string) => {
    const timer = timersRef.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toast = useCallback((message: string, type: Toast["type"] = "success", action?: Toast["action"]) => {
    const id = Math.random().toString(36).slice(2);
    setToasts((prev) => [...prev, { id, message, type, action }]);
    const timer = setTimeout(() => {
      timersRef.current.delete(id);
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, action ? 5000 : 4000);
    timersRef.current.set(id, timer);
  }, []);

  const icons = {
    success: IconCircleCheck,
    error: IconAlertCircle,
    info: IconInfoCircle,
  };

  const styles = {
    success: "border-emerald-200 bg-emerald-50",
    error: "border-rose-200 bg-rose-50",
    info: "border-blue-200 bg-blue-50",
  };

  const iconStyles = {
    success: "text-emerald-500",
    error: "text-rose-500",
    info: "text-blue-500",
  };

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div
        role="region"
        aria-live="polite"
        aria-atomic="true"
        aria-label="Bildirimler"
        className="fixed bottom-20 left-4 right-4 z-[100] flex flex-col gap-2 items-center sm:items-end sm:left-auto sm:right-4 sm:top-4 sm:bottom-auto"
      >
        <AnimatePresence>
          {toasts.map((t) => {
            const Icon = icons[t.type];
            return (
              <motion.div
                key={t.id}
                role={t.type === "error" ? "alert" : "status"}
                initial={{ opacity: 0, x: 100 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 100 }}
                className={cn(
                  "flex items-center gap-3 rounded-xl border px-4 py-3 shadow-lg",
                  styles[t.type]
                )}
              >
                <Icon className={cn("h-5 w-5 shrink-0", iconStyles[t.type])} aria-hidden="true" />
                <p className="text-sm font-medium text-zinc-800">{t.message}</p>
                {t.action && (
                  <button
                    onClick={() => { t.action!.onClick(); dismiss(t.id); }}
                    className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-brand-600 hover:bg-brand-50 transition-colors whitespace-nowrap"
                  >
                    <IconArrowBack className="h-3.5 w-3.5" />
                    {t.action.label}
                  </button>
                )}
                <button
                  onClick={() => dismiss(t.id)}
                  className="ml-2 rounded-lg p-2 -mr-1 text-zinc-400 hover:text-zinc-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                  aria-label="Bildirimi kapat"
                >
                  <IconX className="h-4 w-4" />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}
