import crypto from "crypto";
import { NextRequest } from "next/server";

/**
 * Verifies cron job authorization using timing-safe comparison
 * to prevent timing attacks on the bearer token.
 */
export function verifyCronAuth(request: NextRequest): boolean {
  const cronSecret = process.env.CRON_SECRET;
  if (!cronSecret) {
    // In production, fail-secure: deny if no secret configured
    if (process.env.NODE_ENV === "production") {
      console.error("[cron-auth] CRON_SECRET not configured in production");
      return false;
    }
    return true; // Allow in development mode
  }

  const authHeader = request.headers.get("authorization");
  if (!authHeader) return false;

  const expected = `Bearer ${cronSecret}`;

  // Timing-safe comparison to prevent timing attacks
  if (authHeader.length !== expected.length) return false;

  try {
    return crypto.timingSafeEqual(
      Buffer.from(authHeader),
      Buffer.from(expected)
    );
  } catch {
    return false;
  }
}
