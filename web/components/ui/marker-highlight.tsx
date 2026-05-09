"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { cn } from "@/lib/utils";

interface MarkerHighlightProps {
  color?: string;
  animate?: boolean;
  className?: string;
  children: React.ReactNode;
}

export function MarkerHighlight({
  color = "var(--color-yellow)",
  animate = true,
  className,
  children,
}: MarkerHighlightProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });

  return (
    <motion.span
      ref={ref}
      className={cn("relative inline-block px-1.5", className)}
      style={{
        backgroundImage: `linear-gradient(transparent 60%, ${color} 60%)`,
        backgroundRepeat: "no-repeat",
        backgroundPosition: "0 100%",
      }}
      initial={animate ? { backgroundSize: "0% 40%" } : { backgroundSize: "100% 40%" }}
      animate={
        animate && inView
          ? { backgroundSize: "100% 40%" }
          : animate
          ? {}
          : undefined
      }
      transition={{ duration: 1, delay: 0.9, ease: [0.6, 0, 0.3, 1] }}
    >
      {children}
    </motion.span>
  );
}
