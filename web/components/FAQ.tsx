"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { faqs, type FAQ as FAQType } from "@/lib/faq/data";

interface FAQProps {
  page: "pricing" | "features" | "faq";
  category?: FAQType["category"] | "all";
}

export default function FAQ({ page, category = "all" }: FAQProps) {
  const [openId, setOpenId] = useState<string | null>(null);

  const filtered = faqs.filter((faq) => {
    const matchesPage = faq.showOn.includes(page);
    const matchesCategory = category === "all" || faq.category === category;
    return matchesPage && matchesCategory;
  });

  return (
    <div className="space-y-3">
      {filtered.map((faq) => {
        const isOpen = openId === faq.id;

        return (
          <div
            key={faq.id}
            id={faq.id}
            className="rounded-2xl border border-zinc-200 bg-white overflow-hidden scroll-mt-24"
          >
            <button
              onClick={() => setOpenId(isOpen ? null : faq.id)}
              className="flex w-full items-center justify-between px-6 py-5 text-left"
            >
              <span className="text-sm font-semibold text-zinc-900 sm:text-base pr-4">
                {faq.question}
              </span>
              <span
                className={`shrink-0 flex h-6 w-6 items-center justify-center rounded-full border border-zinc-300 text-zinc-500 transition-transform duration-200 ${
                  isOpen ? "rotate-0" : "rotate-0"
                }`}
              >
                <motion.span
                  animate={{ rotate: isOpen ? 45 : 0 }}
                  transition={{ duration: 0.2 }}
                  className="text-lg leading-none"
                >
                  +
                </motion.span>
              </span>
            </button>
            <AnimatePresence>
              {isOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className="overflow-hidden"
                >
                  <p className="px-6 pb-5 text-sm leading-relaxed text-zinc-500">
                    {faq.answer}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
