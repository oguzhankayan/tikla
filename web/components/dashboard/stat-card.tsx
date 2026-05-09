"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import {
  IconEye,
  IconPointer,
  IconTrendingUp,
  IconTrendingDown,
  IconGlobe,
  IconLink,
  IconPercentage,
  IconChartBar,
} from "@tabler/icons-react";
import type { Icon } from "@tabler/icons-react";

const iconMap: Record<string, Icon> = {
  IconEye,
  IconPointer,
  IconTrendingUp,
  IconGlobe,
  IconLink,
  IconPercentage,
  IconChartBar,
};

interface StatCardProps {
  title: string;
  value: number;
  suffix?: string;
  change?: number;
  iconName: string;
}

function useCountUp(target: number, duration = 1200) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const hasAnimated = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasAnimated.current) {
          hasAnimated.current = true;
          const startTime = performance.now();

          const tick = (now: number) => {
            const elapsed = now - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setCount(Math.round(eased * target));
            if (progress < 1) requestAnimationFrame(tick);
          };

          requestAnimationFrame(tick);
        }
      },
      { threshold: 0.3 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [target, duration]);

  return { count, ref };
}

export function StatCard({
  title,
  value,
  suffix,
  change,
  iconName,
}: StatCardProps) {
  const { count, ref } = useCountUp(value);
  const displayValue = count.toLocaleString();
  const Icon = iconMap[iconName] ?? IconEye;
  const isPositive = typeof change === "number" && change >= 0;

  return (
    <motion.div
      ref={ref}
      whileHover={{ y: -2 }}
      transition={{ duration: 0.15 }}
      className="rounded-2xl border border-white/[0.06] bg-zinc-900/80 p-5 shadow-sm"
    >
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-zinc-400">{title}</span>
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500/10">
          <Icon className="h-4.5 w-4.5 text-brand-400" />
        </div>
      </div>
      <div className="mt-3 flex items-baseline gap-2">
        <span className="text-2xl font-bold text-white tabular-nums">
          {displayValue}
          {suffix && (
            <span className="text-lg font-semibold text-zinc-400">
              {suffix}
            </span>
          )}
        </span>
        {typeof change === "number" && (
          <span
            className={cn(
              "inline-flex items-center gap-0.5 text-xs font-medium rounded-full px-2 py-0.5",
              isPositive
                ? "bg-[var(--color-success-light)] text-[var(--color-success-text)]"
                : "bg-[var(--color-danger-light)] text-[var(--color-danger-text)]"
            )}
          >
            {isPositive ? (
              <IconTrendingUp className="h-3 w-3" />
            ) : (
              <IconTrendingDown className="h-3 w-3" />
            )}
            {isPositive ? "+" : ""}
            {change}%
          </span>
        )}
      </div>
    </motion.div>
  );
}
