"use client";

import { cn } from "@/lib/utils";

interface PhoneMockupProps {
  rotate?: number;
  shadowColor?: string;
  float?: boolean;
  className?: string;
  children: React.ReactNode;
}

export function PhoneMockup({
  rotate = 3,
  shadowColor = "var(--color-brand-600)",
  float = true,
  className,
  children,
}: PhoneMockupProps) {
  return (
    <div
      className={cn(
        "w-[300px] bg-ink rounded-[44px] p-[10px] relative",
        float && "animate-float",
        className
      )}
      style={{
        transform: !float ? `rotate(${rotate}deg)` : undefined,
        boxShadow: `12px 12px 0 ${shadowColor}, 0 30px 60px rgba(0,0,0,0.2)`,
      }}
    >
      {/* Notch */}
      <div className="absolute top-[18px] left-1/2 -translate-x-1/2 w-[88px] h-[22px] bg-black rounded-[20px] z-10" />
      {/* Screen */}
      <div className="bg-gradient-to-b from-[#fff1e0] via-[#ffe1ee] to-brand-50 rounded-[34px] pt-12 pb-6 px-5 min-h-[580px]">
        {children}
      </div>
    </div>
  );
}

interface PhoneLinkProps {
  icon?: React.ReactNode;
  bg?: string;
  color?: string;
  delay?: number;
  children: React.ReactNode;
}

export function PhoneLink({
  icon,
  bg = "white",
  color = "var(--color-ink)",
  delay = 0,
  children,
}: PhoneLinkProps) {
  return (
    <div
      className="py-3 px-3.5 rounded-[14px] text-[11px] font-bold flex items-center gap-2 transition-transform duration-200 hover:translate-x-1 hover:scale-[1.02] opacity-0 animate-[popIn_0.5s_cubic-bezier(0.2,0.7,0.2,1)_forwards]"
      style={{
        background: bg,
        color,
        animationDelay: `${delay}s`,
      }}
    >
      {icon && <span className="text-sm">{icon}</span>}
      {children}
    </div>
  );
}
