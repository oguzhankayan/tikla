"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

interface ClaimInputProps {
  placeholder?: string;
  ctaLabel?: string;
  onSubmit?: (username: string) => void;
  variant?: "lime" | "brand" | "ink";
}

const ctaVariants = {
  lime: "bg-accent text-ink",
  brand: "bg-brand-600 text-white",
  ink: "bg-ink text-paper",
};

export function ClaimInput({
  placeholder = "kullanıcıadın",
  ctaLabel = "Ücretsiz Başla",
  onSubmit,
  variant = "lime",
}: ClaimInputProps) {
  const [value, setValue] = useState("");
  const router = useRouter();

  const handleSubmit = () => {
    if (onSubmit) {
      onSubmit(value);
    } else if (value.trim()) {
      router.push(`/sign-up?username=${encodeURIComponent(value.trim())}`);
    } else {
      router.push("/sign-up");
    }
  };

  return (
    <div className="flex gap-3 items-stretch max-w-[520px] mx-auto max-sm:flex-col max-sm:max-w-full">
      <div className="flex-1 bg-white border-[2.5px] border-ink rounded-[14px] px-[18px] flex items-center gap-2 shadow-[4px_4px_0_var(--color-ink)] min-w-0">
        <span className="font-mono text-muted text-[15px] shrink-0">
          tikla.to/
        </span>
        <input
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
          placeholder={placeholder}
          className="flex-1 border-none outline-none font-mono text-[15px] bg-transparent py-4 min-w-0"
          aria-label="Kullanıcı adını gir"
        />
      </div>
      <button
        onClick={handleSubmit}
        className={cn(
          "px-6 py-4 rounded-[14px] font-extrabold text-[15px] border-[2.5px] border-ink shadow-[4px_4px_0_var(--color-ink)] transition-all duration-150 whitespace-nowrap cursor-pointer",
          "hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[6px_6px_0_var(--color-ink)]",
          ctaVariants[variant]
        )}
        aria-label={ctaLabel}
      >
        {ctaLabel}
      </button>
    </div>
  );
}
