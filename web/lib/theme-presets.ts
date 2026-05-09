// ─── Theme & Appearance Presets ───
// Shared between customize-profile-dialog and other components

export interface ThemePreset {
  id: string;
  name: string;
  bg: string;
  buttonColor: string;
  buttonTextColor: string;
  textColor: string;
  titleColor: string;
  fontFamily: string;
  wallpaperStyle: string;
  gradientStart?: string;
  gradientEnd?: string;
  buttonStyle: string;
  buttonShape: string;
}

export const FREE_THEME_IDS = ["minimal-light", "bloom", "dark-classic"];
export const FREE_FONT_VALUES = ["Montserrat", "Poppins", "Inter"];

type Panel =
  | "main"
  | "themes"
  | "header"
  | "wallpaper"
  | "buttons"
  | "text"
  | "colors"
  | "css";

// ── Theme presets ────────────────────────────────────────────────────────

export const THEME_PRESETS: ThemePreset[] = [
  // ── Light themes ──
  {
    id: "minimal-light",
    name: "Air",
    bg: "#ffffff",
    buttonColor: "#0f172a",
    buttonTextColor: "#ffffff",
    textColor: "#64748b",
    titleColor: "#0f172a",
    fontFamily: "Inter",
    wallpaperStyle: "gradient",
    gradientStart: "#ffffff",
    gradientEnd: "#f1f5f9",
    buttonStyle: "pill",
    buttonShape: "pill",
  },
  {
    id: "mineral",
    name: "Mineral",
    bg: "#faf7f2",
    buttonColor: "#78716c",
    buttonTextColor: "#ffffff",
    textColor: "#a8a29e",
    titleColor: "#1c1917",
    fontFamily: "Playfair Display",
    wallpaperStyle: "gradient",
    gradientStart: "#faf7f2",
    gradientEnd: "#f0ebe3",
    buttonStyle: "rounded",
    buttonShape: "rounded",
  },
  {
    id: "haven",
    name: "Haven",
    bg: "#f5f0e8",
    buttonColor: "#92400e",
    buttonTextColor: "#fffbeb",
    textColor: "#78716c",
    titleColor: "#292524",
    fontFamily: "Raleway",
    wallpaperStyle: "gradient",
    gradientStart: "#f5f0e8",
    gradientEnd: "#e7dfd4",
    buttonStyle: "pill",
    buttonShape: "pill",
  },
  {
    id: "cotton",
    name: "Cotton",
    bg: "#fdf4ff",
    buttonColor: "#a855f7",
    buttonTextColor: "#ffffff",
    textColor: "#9333ea",
    titleColor: "#581c87",
    fontFamily: "Nunito",
    wallpaperStyle: "gradient",
    gradientStart: "#fdf4ff",
    gradientEnd: "#f3e8ff",
    buttonStyle: "pill",
    buttonShape: "pill",
  },
  {
    id: "sage",
    name: "Sage",
    bg: "#f0fdf4",
    buttonColor: "#166534",
    buttonTextColor: "#ffffff",
    textColor: "#4ade80",
    titleColor: "#14532d",
    fontFamily: "DM Sans",
    wallpaperStyle: "gradient",
    gradientStart: "#f0fdf4",
    gradientEnd: "#dcfce7",
    buttonStyle: "rounded",
    buttonShape: "rounded",
  },
  {
    id: "linen",
    name: "Linen",
    bg: "#fffbeb",
    buttonColor: "#d97706",
    buttonTextColor: "#ffffff",
    textColor: "#92400e",
    titleColor: "#451a03",
    fontFamily: "Bricolage Grotesque",
    wallpaperStyle: "gradient",
    gradientStart: "#fffbeb",
    gradientEnd: "#fef3c7",
    buttonStyle: "rounded",
    buttonShape: "square",
  },
  // ── Colorful / warm themes ──
  {
    id: "breeze",
    name: "Breeze",
    bg: "#fff1f2",
    buttonColor: "#e11d48",
    buttonTextColor: "#ffffff",
    textColor: "#be123c",
    titleColor: "#881337",
    fontFamily: "Poppins",
    wallpaperStyle: "gradient",
    gradientStart: "#fff1f2",
    gradientEnd: "#fce7f3",
    buttonStyle: "pill",
    buttonShape: "pill",
  },
  {
    id: "coral",
    name: "Coral",
    bg: "#fff7ed",
    buttonColor: "#ea580c",
    buttonTextColor: "#ffffff",
    textColor: "#c2410c",
    titleColor: "#7c2d12",
    fontFamily: "Outfit",
    wallpaperStyle: "gradient",
    gradientStart: "#fff7ed",
    gradientEnd: "#fed7aa",
    buttonStyle: "rounded",
    buttonShape: "pill",
  },
  {
    id: "dusk",
    name: "Dusk",
    bg: "#1e1b4b",
    buttonColor: "#f472b6",
    buttonTextColor: "#ffffff",
    textColor: "#c7d2fe",
    titleColor: "#e0e7ff",
    fontFamily: "Plus Jakarta Sans",
    wallpaperStyle: "gradient",
    gradientStart: "#312e81",
    gradientEnd: "#4c1d95",
    buttonStyle: "rounded",
    buttonShape: "rounded",
  },
  {
    id: "purple-blocks",
    name: "Blocks",
    bg: "#1e1b4b",
    buttonColor: "#a78bfa",
    buttonTextColor: "#1e1b4b",
    textColor: "#c7d2fe",
    titleColor: "#e0e7ff",
    fontFamily: "Space Grotesk",
    wallpaperStyle: "gradient",
    gradientStart: "#1e1b4b",
    gradientEnd: "#4338ca",
    buttonStyle: "rounded",
    buttonShape: "square",
  },
  {
    id: "nourish",
    name: "Nourish",
    bg: "#022c22",
    buttonColor: "#34d399",
    buttonTextColor: "#022c22",
    textColor: "#6ee7b7",
    titleColor: "#ecfdf5",
    fontFamily: "Bricolage Grotesque",
    wallpaperStyle: "gradient",
    gradientStart: "#022c22",
    gradientEnd: "#064e3b",
    buttonStyle: "pill",
    buttonShape: "pill",
  },
  {
    id: "ember",
    name: "Ember",
    bg: "#1c0a00",
    buttonColor: "#f97316",
    buttonTextColor: "#ffffff",
    textColor: "#fdba74",
    titleColor: "#fff7ed",
    fontFamily: "Montserrat",
    wallpaperStyle: "gradient",
    gradientStart: "#1c0a00",
    gradientEnd: "#431407",
    buttonStyle: "rounded",
    buttonShape: "rounded",
  },
  // ── Dark themes ──
  {
    id: "dark-classic",
    name: "Astrid",
    bg: "#09090b",
    buttonColor: "#b45309",
    buttonTextColor: "#fef3c7",
    textColor: "#a1a1aa",
    titleColor: "#fafafa",
    fontFamily: "Sora",
    wallpaperStyle: "gradient",
    gradientStart: "#09090b",
    gradientEnd: "#1c1917",
    buttonStyle: "rounded",
    buttonShape: "rounded",
  },
  {
    id: "dark-minimal",
    name: "Aura",
    bg: "#0c0a09",
    buttonColor: "#f59e0b",
    buttonTextColor: "#1c1917",
    textColor: "#a8a29e",
    titleColor: "#fafaf9",
    fontFamily: "DM Sans",
    wallpaperStyle: "gradient",
    gradientStart: "#0c0a09",
    gradientEnd: "#292524",
    buttonStyle: "rounded",
    buttonShape: "square",
  },
  {
    id: "bloom",
    name: "Bloom",
    bg: "#0c0015",
    buttonColor: "#a855f7",
    buttonTextColor: "#ffffff",
    textColor: "#c4b5fd",
    titleColor: "#f5f3ff",
    fontFamily: "Outfit",
    wallpaperStyle: "gradient",
    gradientStart: "#0c0015",
    gradientEnd: "#2e1065",
    buttonStyle: "pill",
    buttonShape: "pill",
  },
  {
    id: "lake",
    name: "Lake",
    bg: "#020617",
    buttonColor: "#06b6d4",
    buttonTextColor: "#ffffff",
    textColor: "#67e8f9",
    titleColor: "#ecfeff",
    fontFamily: "Space Grotesk",
    wallpaperStyle: "gradient",
    gradientStart: "#020617",
    gradientEnd: "#0c4a6e",
    buttonStyle: "rounded",
    buttonShape: "rounded",
  },
  {
    id: "rise",
    name: "Rise",
    bg: "#0a0118",
    buttonColor: "#ec4899",
    buttonTextColor: "#ffffff",
    textColor: "#f0abfc",
    titleColor: "#fdf4ff",
    fontFamily: "Montserrat",
    wallpaperStyle: "gradient",
    gradientStart: "#0a0118",
    gradientEnd: "#4a044e",
    buttonStyle: "pill",
    buttonShape: "pill",
  },
  {
    id: "slate",
    name: "Slate",
    bg: "#0c1524",
    buttonColor: "#2563eb",
    buttonTextColor: "#ffffff",
    textColor: "#93c5fd",
    titleColor: "#dbeafe",
    fontFamily: "Roboto",
    wallpaperStyle: "gradient",
    gradientStart: "#0c1524",
    gradientEnd: "#1e3a5f",
    buttonStyle: "rounded",
    buttonShape: "square",
  },
  {
    id: "obsidian",
    name: "Obsidian",
    bg: "#000000",
    buttonColor: "#ffffff",
    buttonTextColor: "#000000",
    textColor: "#a1a1aa",
    titleColor: "#ffffff",
    fontFamily: "Inter",
    wallpaperStyle: "gradient",
    gradientStart: "#000000",
    gradientEnd: "#18181b",
    buttonStyle: "rounded",
    buttonShape: "rounded",
  },
  {
    id: "cherry",
    name: "Cherry",
    bg: "#1a0000",
    buttonColor: "#dc2626",
    buttonTextColor: "#ffffff",
    textColor: "#fca5a5",
    titleColor: "#fef2f2",
    fontFamily: "Sora",
    wallpaperStyle: "gradient",
    gradientStart: "#1a0000",
    gradientEnd: "#450a0a",
    buttonStyle: "pill",
    buttonShape: "pill",
  },
  {
    id: "midnight",
    name: "Midnight",
    bg: "#020617",
    buttonColor: "#8b5cf6",
    buttonTextColor: "#ffffff",
    textColor: "#94a3b8",
    titleColor: "#e2e8f0",
    fontFamily: "Poppins",
    wallpaperStyle: "gradient",
    gradientStart: "#020617",
    gradientEnd: "#0f172a",
    buttonStyle: "rounded",
    buttonShape: "pill",
  },
  {
    id: "forest",
    name: "Forest",
    bg: "#052e16",
    buttonColor: "#4ade80",
    buttonTextColor: "#052e16",
    textColor: "#86efac",
    titleColor: "#f0fdf4",
    fontFamily: "Raleway",
    wallpaperStyle: "gradient",
    gradientStart: "#052e16",
    gradientEnd: "#14532d",
    buttonStyle: "rounded",
    buttonShape: "rounded",
  },
];

// ── Font options ─────────────────────────────────────────────────────────

export const FONT_OPTIONS = [
  { label: "DM Sans", value: "DM Sans" },
  { label: "Sora", value: "Sora" },
  { label: "Inter", value: "Inter" },
  { label: "Poppins", value: "Poppins" },
  { label: "Montserrat", value: "Montserrat" },
  { label: "Plus Jakarta Sans", value: "Plus Jakarta Sans" },
  { label: "Space Grotesk", value: "Space Grotesk" },
  { label: "Outfit", value: "Outfit" },
  { label: "Nunito", value: "Nunito" },
  { label: "Raleway", value: "Raleway" },
  { label: "Roboto", value: "Roboto" },
  { label: "Playfair Display", value: "Playfair Display" },
  { label: "Bricolage Grotesque", value: "Bricolage Grotesque" },
];

// ── Button shape options ─────────────────────────────────────────────────

export const BUTTON_SHAPES = [
  { id: "rounded", label: "Yuvarlak", radius: "12px" },
  { id: "pill", label: "Hap", radius: "9999px" },
  { id: "square", label: "Kare", radius: "4px" },
];

export const BUTTON_STYLES = [
  { id: "fill", label: "Dolu" },
  { id: "outline", label: "Çerçeve" },
  { id: "shadow", label: "Gölge" },
];

// ── Wallpaper styles ─────────────────────────────────────────────────────

export const WALLPAPER_STYLES = [
  { id: "fill", label: "Düz Renk" },
  { id: "gradient", label: "Gradyan" },
];

// ── Header layouts ───

export const HEADER_LAYOUTS = [
  { id: "classic", label: "Klasik" },
  { id: "hero", label: "Hero" },
];

export const TITLE_SIZES = [
  { id: "small", label: "Küçük" },
  { id: "large", label: "Büyük" },
];
