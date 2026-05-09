"use client";

import { useState, useRef, useCallback, useEffect } from "react";

// ─── Colour helpers ───

function hsvToHex(h: number, s: number, v: number): string {
  s /= 100; v /= 100;
  const c = v * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = v - c;
  let r = 0, g = 0, b = 0;
  if (h < 60) { r = c; g = x; }
  else if (h < 120) { r = x; g = c; }
  else if (h < 180) { g = c; b = x; }
  else if (h < 240) { g = x; b = c; }
  else if (h < 300) { r = x; b = c; }
  else { r = c; b = x; }
  return "#" + [r + m, g + m, b + m].map((ch) => Math.round(ch * 255).toString(16).padStart(2, "0")).join("");
}

export function hexToHsv(hex: string): { h: number; s: number; v: number } | null {
  if (!/^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/.test(hex)) return null;
  let c = hex.replace("#", "");
  if (c.length === 3) c = c[0] + c[0] + c[1] + c[1] + c[2] + c[2];
  const r = parseInt(c.substring(0, 2), 16) / 255;
  const g = parseInt(c.substring(2, 4), 16) / 255;
  const b = parseInt(c.substring(4, 6), 16) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const d = max - min;
  let h = 0;
  if (d !== 0) {
    if (max === r) h = ((g - b) / d + 6) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60;
  }
  const s2 = max === 0 ? 0 : (d / max) * 100;
  const v2 = max * 100;
  return { h, s: s2, v: v2 };
}

/**
 * Self-contained HSV color picker with square + hue bar + hex input + preview.
 * Initializes from `value` prop. Calls `onChange` on every interaction.
 */
export function ColorPicker({ value, onChange, allowTransparent }: { value: string; onChange: (hex: string) => void; allowTransparent?: boolean }) {
  const initial = hexToHsv(value);
  const [hue, setHue] = useState(initial?.h ?? 0);
  const [sat, setSat] = useState(initial?.s ?? 100);
  const [val, setVal] = useState(initial?.v ?? 100);
  const [hexInput, setHexInput] = useState(value);
  const squareRef = useRef<HTMLDivElement>(null);
  const hueRef = useRef<HTMLDivElement>(null);
  const dragging = useRef<"square" | "hue" | null>(null);

  const updateSquare = useCallback((cx: number, cy: number) => {
    const rect = squareRef.current?.getBoundingClientRect();
    if (!rect) return;
    const s = Math.max(0, Math.min(100, ((cx - rect.left) / rect.width) * 100));
    const v = Math.max(0, Math.min(100, 100 - ((cy - rect.top) / rect.height) * 100));
    setSat(s); setVal(v);
    const hex = hsvToHex(hue, s, v);
    setHexInput(hex); onChange(hex);
  }, [hue, onChange]);

  const updateHue = useCallback((cx: number) => {
    const rect = hueRef.current?.getBoundingClientRect();
    if (!rect) return;
    const h = Math.max(0, Math.min(360, ((cx - rect.left) / rect.width) * 360));
    setHue(h);
    const hex = hsvToHex(h, sat, val);
    setHexInput(hex); onChange(hex);
  }, [sat, val, onChange]);

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      if (dragging.current === "square") updateSquare(e.clientX, e.clientY);
      if (dragging.current === "hue") updateHue(e.clientX);
    };
    const onTouchMove = (e: TouchEvent) => {
      if (!dragging.current) return;
      e.preventDefault();
      const touch = e.touches[0];
      if (dragging.current === "square") updateSquare(touch.clientX, touch.clientY);
      if (dragging.current === "hue") updateHue(touch.clientX);
    };
    const onUp = () => { dragging.current = null; };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("touchend", onUp);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onUp);
    };
  }, [updateSquare, updateHue]);

  const pureHue = hsvToHex(hue, 100, 100);

  return (
    <div className="space-y-3">
      <div
        ref={squareRef}
        className="relative h-36 w-full rounded-xl cursor-crosshair select-none"
        style={{ background: `linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, ${pureHue})` }}
        onMouseDown={(e) => { dragging.current = "square"; updateSquare(e.clientX, e.clientY); }}
        onTouchStart={(e) => { dragging.current = "square"; const t = e.touches[0]; updateSquare(t.clientX, t.clientY); }}
      >
        <div
          className="absolute h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-md pointer-events-none"
          style={{ left: `${sat}%`, top: `${100 - val}%`, background: hexInput }}
        />
      </div>
      <div
        ref={hueRef}
        className="relative h-3 w-full rounded-full cursor-pointer select-none"
        style={{ background: "linear-gradient(to right, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00)" }}
        onMouseDown={(e) => { dragging.current = "hue"; updateHue(e.clientX); }}
        onTouchStart={(e) => { dragging.current = "hue"; const t = e.touches[0]; updateHue(t.clientX); }}
      >
        <div
          className="absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-md pointer-events-none"
          style={{ left: `${(hue / 360) * 100}%`, background: pureHue }}
        />
      </div>
      <div className="flex items-center gap-2">
        <div className="h-8 w-8 rounded-lg border border-white/10 flex-shrink-0" style={{ background: hexInput === "transparent" ? undefined : hexInput }}>
          {hexInput === "transparent" && (
            <div className="w-full h-full rounded-lg" style={{ background: "repeating-conic-gradient(#3f3f46 0% 25%, transparent 0% 50%) 50% / 12px 12px" }} />
          )}
        </div>
        <input
          type="text"
          value={hexInput === "transparent" ? "" : hexInput}
          onChange={(e) => { setHexInput(e.target.value); if (/^#[0-9a-fA-F]{6}$/.test(e.target.value)) onChange(e.target.value); }}
          className="flex-1 rounded-xl border border-white/10 bg-zinc-800 px-3 py-1.5 text-xs text-white font-mono focus:outline-none focus:border-brand-500"
          maxLength={7}
          placeholder={hexInput === "transparent" ? "Renk yok" : "#000000"}
        />
        {allowTransparent && (
          <button
            type="button"
            onClick={() => { setHexInput("transparent"); onChange("transparent"); }}
            className="rounded-xl bg-zinc-800 border border-white/10 px-3 py-1.5 text-xs text-zinc-400 hover:text-white transition-colors whitespace-nowrap"
          >
            Renk yok
          </button>
        )}
      </div>
    </div>
  );
}
