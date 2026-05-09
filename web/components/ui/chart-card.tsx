"use client";

import { useRef } from "react";
import {
  motion,
  useInView,
  useMotionValue,
  useTransform,
  animate,
} from "framer-motion";
import { useEffect } from "react";
import { cn } from "@/lib/utils";

interface MiniStat {
  label: string;
  value: number;
  suffix?: string;
  icon?: React.ReactNode;
  bg?: string;
}

interface DataPoint {
  month: string;
  clicks: number;
}

interface ChartCardProps {
  total: number;
  filters: { label: string; value: string }[];
  dataPoints: DataPoint[];
  miniStats: MiniStat[];
}

function CountUp({ target, suffix }: { target: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const count = useMotionValue(0);
  const rounded = useTransform(count, (v) => {
    if (suffix === "K") return `${Math.round(v / 1000)}`;
    if (target >= 1000) return `${Math.round(v / 1000)}K`;
    return Math.round(v).toString();
  });

  useEffect(() => {
    if (inView) {
      animate(count, target, {
        duration: 2,
        ease: [0.2, 0.7, 0.2, 1],
      });
    }
  }, [inView, target, count]);

  return (
    <span ref={ref} className="font-display text-[30px] font-black leading-none">
      <motion.span>{rounded}</motion.span>
      {suffix && <span>{suffix}</span>}
    </span>
  );
}

function AreaChart({ data }: { data: DataPoint[] }) {
  const ref = useRef<SVGSVGElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const max = Math.max(...data.map((d) => d.clicks));
  const w = 600;
  const h = 220;
  const padY = 20;
  const padBottom = 40;
  const chartH = h - padBottom;

  const points = data.map((d, i) => {
    const x = (i / (data.length - 1)) * w;
    const y = chartH - padY - (d.clicks / max) * (chartH - padY * 2);
    return `${x},${y}`;
  });

  const linePath = `M${points.join(" L")}`;
  const areaPath = `${linePath} L${w},${chartH - padY} L0,${chartH - padY} Z`;

  const lastX = w;
  const lastY = data.length > 0 ? chartH - padY - (data[data.length - 1].clicks / max) * (chartH - padY * 2) : 0;

  const labelIndices = [0, Math.floor(data.length / 3), Math.floor((data.length * 2) / 3), data.length - 1];

  return (
    <svg ref={ref} viewBox={`0 0 ${w} ${h}`} className="w-full h-auto">
      <defs>
        <linearGradient id="chartFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--color-brand-600)" stopOpacity="0.3" />
          <stop offset="100%" stopColor="var(--color-brand-600)" stopOpacity="0.02" />
        </linearGradient>
      </defs>
      <motion.path
        d={areaPath}
        fill="url(#chartFill)"
        initial={{ opacity: 0 }}
        animate={inView ? { opacity: 1 } : {}}
        transition={{ duration: 1.2, delay: 0.3 }}
      />
      <motion.path
        d={linePath}
        fill="none"
        stroke="var(--color-brand-600)"
        strokeWidth="3"
        strokeLinejoin="round"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        animate={inView ? { pathLength: 1 } : {}}
        transition={{ duration: 1.5, ease: [0.2, 0.7, 0.2, 1] }}
      />
      {data.length > 0 && (
        <motion.circle
          cx={lastX}
          cy={lastY}
          r="6"
          fill="var(--color-brand-600)"
          stroke="white"
          strokeWidth="3"
          initial={{ opacity: 0, scale: 0 }}
          animate={inView ? { opacity: 1, scale: 1 } : {}}
          transition={{ duration: 0.3, delay: 1.4 }}
        />
      )}
      {labelIndices.map((idx) => {
        const x = (idx / (data.length - 1)) * w;
        return (
          <text
            key={idx}
            x={x}
            y={h - 8}
            textAnchor="middle"
            className="fill-[var(--color-ink-soft)] text-[13px] font-mono"
            style={{ fontSize: 13 }}
          >
            {data[idx].month}
          </text>
        );
      })}
    </svg>
  );
}

export function ChartCard({
  total,
  filters,
  dataPoints,
  miniStats,
}: ChartCardProps) {
  const formattedTotal = total.toLocaleString("tr-TR");

  return (
    <div className="bg-white border-[2.5px] border-ink rounded-[28px] p-10 shadow-[8px_8px_0_var(--color-brand-600)] relative">
      {/* Header */}
      <div className="flex justify-between items-start mb-8 flex-wrap gap-4">
        <div>
          <h3 className="font-display text-[32px] font-extrabold leading-none">
            Son tıklamalar
          </h3>
          <p className="text-sm text-ink-soft mt-2">
            Toplamda{" "}
            <b className="bg-accent px-2 py-0.5 rounded-md font-mono">{formattedTotal}</b>{" "}
            tıklama — son 12 ayda
          </p>
        </div>
        <div className="flex gap-1 p-1 bg-[#f5f0e4] border-[1.5px] border-ink rounded-[10px]">
          {filters.map((f) => (
            <button
              key={f.value}
              className={cn(
                "px-3 py-1.5 text-xs font-bold rounded-[7px]",
                f.value === "all"
                  ? "bg-ink text-paper"
                  : "text-muted"
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Chart area */}
      <div className="grid grid-cols-[240px_1fr] gap-6 max-md:grid-cols-1">
        <div className="flex flex-col gap-3 max-md:flex-row max-md:overflow-x-auto">
          {miniStats.map((stat) => (
            <div
              key={stat.label}
              className={cn(
                "border-2 border-ink rounded-2xl p-[18px]",
                stat.bg ? "" : "bg-cream"
              )}
              style={stat.bg ? { backgroundColor: stat.bg } : undefined}
            >
              {stat.icon && (
                <div className="w-[38px] h-[38px] bg-yellow border-2 border-ink rounded-[10px] grid place-items-center mb-2.5 text-lg">
                  {stat.icon}
                </div>
              )}
              <CountUp target={stat.value} suffix={stat.suffix} />
              <div className="text-[11px] text-muted mt-1 font-semibold">
                {stat.label}
              </div>
            </div>
          ))}
        </div>
        <div className="bg-paper border-2 border-dashed border-ink rounded-2xl p-5 flex flex-col">
          <div className="flex-1">
            <AreaChart data={dataPoints} />
          </div>
          <div className="mt-3">
            <div className="inline-flex flex-col border-[1.5px] border-ink rounded-lg px-3 py-2">
              <span className="text-[10px] text-ink-soft font-mono">03/26</span>
              <span className="text-sm font-bold text-ink">42.000 tıklama ↑</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
