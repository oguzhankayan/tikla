import { z } from "zod";

/**
 * Comprehensive email validation beyond basic regex.
 * Checks format, disposable domains, DNS MX records (optional).
 */

// Common disposable/temporary email domains
const DISPOSABLE_DOMAINS = new Set([
  "mailinator.com",
  "guerrillamail.com",
  "tempmail.com",
  "throwaway.email",
  "yopmail.com",
  "10minutemail.com",
  "trashmail.com",
  "fakeinbox.com",
  "sharklasers.com",
  "guerrillamailblock.com",
  "grr.la",
  "dispostable.com",
  "mailnesia.com",
  "maildrop.cc",
  "discard.email",
  "temp-mail.org",
  "getnada.com",
  "mohmal.com",
  "tempail.com",
  "emailondeck.com",
  "33mail.com",
  "getairmail.com",
  "mailcatch.com",
  "meltmail.com",
  "harakirimail.com",
  "spam4.me",
  "trashmail.net",
  "mytemp.email",
  "burpcollaborator.net",
  "mailsac.com",
  "inboxkitten.com",
]);

// Zod schema for strict email validation
export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(5, "E-posta adresi çok kısa.")
  .max(254, "E-posta adresi çok uzun.")
  .email("Geçerli bir e-posta adresi girin.")
  .refine(
    (email) => {
      // Additional format checks beyond zod's .email()
      const parts = email.split("@");
      if (parts.length !== 2) return false;
      const [local, domain] = parts;

      // Local part checks
      if (local.length === 0 || local.length > 64) return false;
      if (local.startsWith(".") || local.endsWith(".")) return false;
      if (local.includes("..")) return false;

      // Domain checks
      if (domain.length === 0 || domain.length > 253) return false;
      if (!domain.includes(".")) return false;
      const tld = domain.split(".").pop();
      if (!tld || tld.length < 2) return false;

      return true;
    },
    { message: "Geçersiz e-posta formatı." }
  );

// Check if the domain is a disposable email provider
export function isDisposableEmail(email: string): boolean {
  const domain = email.split("@")[1]?.toLowerCase();
  if (!domain) return false;
  return DISPOSABLE_DOMAINS.has(domain);
}

// Verify DNS MX record for the email domain (server-side only)
export async function verifyEmailDomain(email: string): Promise<boolean> {
  const domain = email.split("@")[1];
  if (!domain) return false;

  try {
    const { promises: dns } = await import("dns");
    const records = await dns.resolveMx(domain);
    return records.length > 0;
  } catch {
    // DNS resolution failed — domain likely doesn't have mail servers
    return false;
  }
}

export interface EmailValidationResult {
  valid: boolean;
  email: string;
  error?: string;
}

/**
 * Full email validation pipeline:
 * 1. Format validation (zod)
 * 2. Disposable domain check
 * 3. DNS MX verification (optional, server-side)
 */
export async function validateEmail(
  rawEmail: string,
  options: { checkDns?: boolean } = {}
): Promise<EmailValidationResult> {
  const { checkDns = false } = options;

  // Step 1: Format validation
  const parsed = emailSchema.safeParse(rawEmail);
  if (!parsed.success) {
    return {
      valid: false,
      email: rawEmail.trim().toLowerCase(),
      error: parsed.error.issues?.[0]?.message || "Geçersiz e-posta adresi.",
    };
  }

  const email = parsed.data;

  // Step 2: Disposable domain check
  if (isDisposableEmail(email)) {
    return {
      valid: false,
      email,
      error: "Geçici e-posta adresleri kabul edilmiyor.",
    };
  }

  // Step 3: DNS MX verification (server-side only)
  if (checkDns) {
    const hasMx = await verifyEmailDomain(email);
    if (!hasMx) {
      return {
        valid: false,
        email,
        error: "Bu e-posta alanı geçerli görünmüyor.",
      };
    }
  }

  return { valid: true, email };
}
