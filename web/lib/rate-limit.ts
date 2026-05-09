import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import { NextResponse } from "next/server";

const url = process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.UPSTASH_REDIS_REST_TOKEN;

const redis = url && token ? new Redis({ url, token }) : null;

function createLimiter(window: number, limit: number, prefix: string) {
  if (!redis) return null;
  return new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(limit, `${window} s`),
    analytics: true,
    prefix: `tikla:${prefix}`,
  });
}

// General rate limit: 100 req / 60s
export const ratelimit = createLimiter(60, 100, "ratelimit");

// Stricter API rate limit: 30 req / 60s
export const apiRatelimit = createLimiter(60, 30, "api-ratelimit");

// Public/unauthenticated endpoints: 10 req / 60s
export const publicRatelimit = createLimiter(60, 10, "public-ratelimit");

// Very strict: 5 req / 60s (contact forms, username check)
export const strictRatelimit = createLimiter(60, 5, "strict-ratelimit");

/**
 * Check rate limit and return 429 response if exceeded.
 * Returns null if within limits (or if Redis is not configured).
 */
export async function checkRateLimit(
  limiter: Ratelimit | null,
  identifier: string
): Promise<NextResponse | null> {
  if (!limiter) return null;
  const { success } = await limiter.limit(identifier);
  if (!success) {
    return NextResponse.json(
      { error: "Too many requests" },
      { status: 429 }
    );
  }
  return null;
}

export { redis };
