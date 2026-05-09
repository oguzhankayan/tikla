"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { cn } from "@/lib/utils";

interface ScribbleUnderlineProps {
  color?: string;
  animate?: boolean;
  className?: string;
  children: React.ReactNode;
}

export function ScribbleUnderline({
  color = "var(--color-red)",
  animate = true,
  className,
  children,
}: ScribbleUnderlineProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });

  return (
    <span
      ref={ref}
      className={cn(
        "relative inline-block text-brand-600 italic font-serif font-normal leading-none",
        className
      )}
    >
      {children}
      <motion.svg
        className="absolute -left-1.5 -right-1.5 -bottom-0.5 w-[calc(100%+12px)] h-2 pointer-events-none"
        viewBox="0 0 200 10"
        preserveAspectRatio="none"
        style={{ transform: "rotate(-1deg)" }}
      >
        <motion.path
          d="M2 5 Q 50 1, 100 5 T 198 5"
          stroke={color}
          strokeWidth="2.5"
          fill="none"
          strokeLinecap="round"
          initial={animate ? { pathLength: 0 } : { pathLength: 1 }}
          animate={
            animate && inView ? { pathLength: 1 } : animate ? {} : undefined
          }
          transition={{ duration: 1.1, delay: 0.6, ease: [0.7, 0, 0.3, 1] }}
        />
      </motion.svg>
    </span>
  );
}
