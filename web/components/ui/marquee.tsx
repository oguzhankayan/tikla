"use client";

import { cn } from "@/lib/utils";

interface MarqueeProps {
  items: string[];
  speed?: number;
  separator?: React.ReactNode;
  variant?: "ink" | "accent" | "paper";
}

const variantStyles = {
  ink: "bg-ink text-paper border-ink",
  accent: "bg-accent text-ink border-accent",
  paper: "bg-paper text-ink border-ink",
};

function Star() {
  return <span className="text-accent text-[30px]">★</span>;
}

export function Marquee({
  items,
  speed = 30,
  separator,
  variant = "ink",
}: MarqueeProps) {
  const sep = separator ?? <Star />;
  const content = items.flatMap((item, i) => [
    <span key={`item-${i}`}>{item}</span>,
    <span key={`sep-${i}`}>{sep}</span>,
  ]);

  return (
    <div
      className={cn(
        "border-y-2 overflow-hidden py-[18px] font-display font-black text-2xl tracking-tight",
        variantStyles[variant]
      )}
    >
      <div
        className="flex gap-10 whitespace-nowrap"
        style={{ animation: `marqueeScroll ${speed}s linear infinite` }}
      >
        <span className="inline-flex items-center gap-10">{content}</span>
        <span className="inline-flex items-center gap-10">{content}</span>
      </div>
    </div>
  );
}
