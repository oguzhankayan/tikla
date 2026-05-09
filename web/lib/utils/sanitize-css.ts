/**
 * Sanitize user-provided CSS to prevent XSS and injection attacks.
 * Blocks dangerous at-rules, url(), expression(), JS protocols, etc.
 */
export function sanitizeCss(css: string | null): string | null {
  if (!css) return css;

  let s = css.slice(0, 10000);

  // Strip HTML tags (prevent <script>, <img onerror>, etc.)
  s = s.replace(/<[^>]*>/g, "");

  // Block unicode escapes that bypass filters (e.g. \0069mport)
  s = s.replace(/\\[0-9a-fA-F]{1,6}\s?/g, "");

  // Block dangerous at-rules
  s = s.replace(/@\s*import\b[^;]*/gi, "/* blocked */");
  s = s.replace(/@\s*charset\b[^;]*/gi, "/* blocked */");
  s = s.replace(/@\s*namespace\b[^;]*/gi, "/* blocked */");

  // Block url(), expression() and similar function calls
  s = s.replace(/url\s*\(/gi, "/* blocked */(");
  s = s.replace(/expression\s*\(/gi, "/* blocked */(");

  // Block JS/VB protocol and legacy IE vectors
  s = s.replace(/javascript\s*:/gi, "/* blocked */:");
  s = s.replace(/vbscript\s*:/gi, "/* blocked */:");
  s = s.replace(/behavior\s*:/gi, "/* blocked */:");
  s = s.replace(/-moz-binding\s*:/gi, "/* blocked */:");

  // Block content property (prevents data exfiltration via ::before/::after)
  s = s.replace(/content\s*:/gi, "/* blocked */:");

  return s;
}
