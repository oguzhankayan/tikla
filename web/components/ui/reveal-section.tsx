"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";

interface RevealSectionProps {
  delay?: number;
  className?: string;
  children: React.ReactNode;
}

export function RevealSection({
  delay = 0,
  className,
  children,
}: RevealSectionProps) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });

  return (
    <motion.div
      ref={ref}
      className={className}
      initial={{ opacity: 0, y: 24 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{
        duration: 0.7,
        delay,
        ease: [0.2, 0.7, 0.2, 1],
      }}
    >
      {children}
    </motion.div>
  );
}
