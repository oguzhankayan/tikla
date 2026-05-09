/**
 * Calculates the relative luminance of a hex color (0–255 scale).
 * Returns -1 if the input is not a valid hex color.
 */
export function getLuminance(hex: string): number {
  const c = hex.replace("#", "");
  if (!/^[0-9a-fA-F]{6}$/.test(c)) return -1;
  const r = parseInt(c.substring(0, 2), 16);
  const g = parseInt(c.substring(2, 4), 16);
  const b = parseInt(c.substring(4, 6), 16);
  return (r * 299 + g * 587 + b * 114) / 1000;
}

/**
 * Returns true if the color is considered light (luminance > threshold).
 */
export function isLightColor(hex: string, threshold = 140): boolean {
  const lum = getLuminance(hex);
  return lum >= 0 && lum > threshold;
}
