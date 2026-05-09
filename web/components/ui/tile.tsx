"use client";

import { cn } from "@/lib/utils";

type TileColor =
  | "paper"
  | "cream"
  | "yellow"
  | "brand"
  | "lime"
  | "rose"
  | "dark"
  | "white";

type TapeColor = "pink" | "blue" | "lime" | "none";

interface TileProps {
  color: TileColor;
  span?: { cols?: number; rows?: number };
  tape?: TapeColor;
  hoverLift?: boolean;
  className?: string;
  children: React.ReactNode;
}

const colorStyles: Record<TileColor, string> = {
  paper: "bg-paper text-ink",
  cream: "bg-cream text-ink",
  yellow: "bg-yellow text-ink",
  brand: "bg-brand-600 text-white",
  lime: "bg-accent text-ink",
  rose: "bg-rose text-ink",
  dark: "bg-ink text-paper",
  white: "bg-white text-ink",
};

const tapeStyles: Record<Exclude<TapeColor, "none">, string> = {
  pink: "bg-pink/60",
  blue: "bg-brand-600/30",
  lime: "bg-accent/70",
};

export function Tile({
  color,
  span,
  tape = "none",
  hoverLift = true,
  className,
  children,
}: TileProps) {
  const colSpan = span?.cols ? `col-span-${span.cols}` : "";
  const rowSpan = span?.rows ? `row-span-${span.rows}` : "";

  return (
    <div
      className={cn(
        "border-[2.5px] border-ink rounded-[22px] p-7 relative overflow-hidden transition-transform duration-200",
        "shadow-[5px_5px_0_var(--color-ink)]",
        hoverLift &&
          "hover:translate-x-[-3px] hover:translate-y-[-3px] hover:shadow-[8px_8px_0_var(--color-ink)]",
        colorStyles[color],
        className
      )}
      style={{
        gridColumn: span?.cols ? `span ${span.cols}` : undefined,
        gridRow: span?.rows ? `span ${span.rows}` : undefined,
      }}
    >
      {tape !== "none" && (
        <div
          className={cn(
            "absolute -top-3 left-8 w-20 h-6 -rotate-3 border border-dashed border-black/15",
            tapeStyles[tape]
          )}
        />
      )}
      {children}
    </div>
  );
}
