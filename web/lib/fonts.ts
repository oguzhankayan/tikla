/**
 * Google Fonts URL builder.
 *
 * Instead of loading all 13 fonts upfront (~400KB), we load only
 * the font that a given profile/page actually uses.
 */

const FONT_SPECS: Record<string, string> = {
  "Bricolage Grotesque": "Bricolage+Grotesque:opsz,wght@12..96,200..800",
  "DM Sans": "DM+Sans:ital,opsz,wght@0,9..40,100..1000;1,9..40,100..1000",
  "Inter": "Inter:wght@100..900",
  "Montserrat": "Montserrat:wght@100..900",
  "Nunito": "Nunito:wght@200..1000",
  "Outfit": "Outfit:wght@100..900",
  "Playfair Display": "Playfair+Display:ital,wght@0,400..900;1,400..900",
  "Plus Jakarta Sans": "Plus+Jakarta+Sans:wght@200..800",
  "Poppins": "Poppins:wght@100;200;300;400;500;600;700;800;900",
  "Raleway": "Raleway:wght@100..900",
  "Roboto": "Roboto:wght@100..900",
  "Sora": "Sora:wght@100..800",
  "Space Grotesk": "Space+Grotesk:wght@300..700",
};

/** Build a Google Fonts CSS URL for a single font family. */
export function getGoogleFontUrl(fontFamily: string): string {
  const spec = FONT_SPECS[fontFamily];
  if (!spec) return getGoogleFontUrl("Sora"); // fallback
  return `https://fonts.googleapis.com/css2?family=${spec}&display=swap`;
}

/** Build a Google Fonts CSS URL that loads ALL available fonts (for dashboard font picker). */
export function getAllGoogleFontsUrl(): string {
  const families = Object.values(FONT_SPECS).map((s) => `family=${s}`).join("&");
  return `https://fonts.googleapis.com/css2?${families}&display=swap`;
}

export const AVAILABLE_FONTS = Object.keys(FONT_SPECS);
