"use client";

import { cn } from "@/lib/utils";

type StickerColor = "yellow" | "brand" | "pink" | "lime" | "cream";
type StickerShape = "pill" | "square" | "circle";
type StickerSize = "sm" | "md" | "lg";

interface StickerProps {
  color?: StickerColor;
  rotate?: number;
  shape?: StickerShape;
  size?: StickerSize;
  wobble?: boolean;
  className?: string;
  children: React.ReactNode;
}

const colorStyles: Record<StickerColor, string> = {
  yellow: "bg-yellow text-ink",
  brand: "bg-brand-600 text-white",
  pink: "bg-pink text-white",
  lime: "bg-accent text-ink",
  cream: "bg-cream text-ink",
};

const shapeStyles: Record<StickerShape, string> = {
  pill: "rounded-full",
  square: "rounded-xl",
  circle: "rounded-full aspect-square grid place-items-center",
};

const sizeStyles: Record<StickerSize, string> = {
  sm: "px-3 py-1.5 text-[11px]",
  md: "px-4 py-2.5 text-[13px]",
  lg: "px-5 py-3 text-[15px]",
};

const wobbleAnimations = [
  "animate-wobble-1",
  "animate-wobble-2",
  "animate-wobble-3",
];

export function Sticker({
  color = "yellow",
  rotate,
  shape = "pill",
  size = "md",
  wobble = true,
  className,
  children,
}: StickerProps) {
  const defaultRotate = rotate ?? (Math.random() > 0.5 ? 8 : -6);
  const wobbleClass = wobble
    ? wobbleAnimations[Math.floor(Math.random() * wobbleAnimations.length)]
    : "";

  return (
    <span
      className={cn(
        "absolute font-display font-extrabold z-10 border-[2.5px] border-ink shadow-hard-4",
        colorStyles[color],
        shapeStyles[shape],
        shape !== "circle" && sizeStyles[size],
        wobble && wobbleClass,
        className
      )}
      style={{
        transform: !wobble ? `rotate(${defaultRotate}deg)` : undefined,
      }}
    >
      {children}
    </span>
  );
}
