"use client";

import { forwardRef, type ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "ghost" | "lime" | "dark";
type Size = "sm" | "md" | "lg";

interface HardShadowButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

const variantStyles: Record<Variant, string> = {
  primary:
    "bg-ink text-paper border-2.5 border-ink shadow-[4px_4px_0_var(--color-accent)] hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[6px_6px_0_var(--color-accent)]",
  ghost:
    "bg-transparent border-2 border-transparent hover:border-ink hover:rounded-full",
  lime:
    "bg-accent text-ink border-2.5 border-ink shadow-[4px_4px_0_var(--color-ink)] hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[6px_6px_0_var(--color-ink)]",
  dark:
    "bg-ink text-paper border-2.5 border-ink shadow-[4px_4px_0_var(--color-ink)] hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[6px_6px_0_var(--color-ink)]",
};

const sizeStyles: Record<Size, string> = {
  sm: "px-4 py-2 text-xs",
  md: "px-[22px] py-3 text-sm",
  lg: "px-8 py-4 text-base",
};

export const HardShadowButton = forwardRef<
  HTMLButtonElement,
  HardShadowButtonProps
>(({ variant = "primary", size = "md", className, ...props }, ref) => {
  return (
    <button
      ref={ref}
      className={cn(
        "inline-flex items-center justify-center font-bold rounded-full transition-all duration-150 cursor-pointer whitespace-nowrap",
        variantStyles[variant],
        sizeStyles[size],
        className
      )}
      {...props}
    />
  );
}) as React.ForwardRefExoticComponent<HardShadowButtonProps & React.RefAttributes<HTMLButtonElement>>;

HardShadowButton.displayName = "HardShadowButton";
