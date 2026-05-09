export type PlanType = "free" | "starter" | "pro" | "business";

export interface PlanLimits {
  links: number;
  themes: number;
  maxPages: number;
  removeBranding: boolean;
  analyticsRetentionDays: number;
  deepLinks: boolean;
  scheduledLinks: boolean;
  emailCollection: boolean;
  customCss: boolean;
  agencyAccess: boolean;
  exclusiveContent: boolean;
}

export const PLAN_LIMITS: Record<PlanType, PlanLimits> = {
  free: {
    links: Infinity,
    themes: 3,
    maxPages: 1,
    removeBranding: false,
    analyticsRetentionDays: 7,
    deepLinks: true,
    scheduledLinks: false,
    emailCollection: false,
    customCss: false,
    agencyAccess: false,
    exclusiveContent: false,
  },
  starter: {
    links: Infinity,
    themes: Infinity,
    maxPages: 3,
    removeBranding: true,
    analyticsRetentionDays: 90,
    deepLinks: true,
    scheduledLinks: true,
    emailCollection: true,
    customCss: false,
    agencyAccess: false,
    exclusiveContent: false,
  },
  pro: {
    links: Infinity,
    themes: Infinity,
    maxPages: 3,
    removeBranding: true,
    analyticsRetentionDays: 90,
    deepLinks: true,
    scheduledLinks: true,
    emailCollection: true,
    customCss: false,
    agencyAccess: true,
    exclusiveContent: true,
  },
  business: {
    links: Infinity,
    themes: Infinity,
    maxPages: 3,
    removeBranding: true,
    analyticsRetentionDays: 365,
    deepLinks: true,
    scheduledLinks: true,
    emailCollection: true,
    customCss: true,
    agencyAccess: true,
    exclusiveContent: true,
  },
};

export const PLAN_PRICES = {
  tr: {
    starter: { monthly: 79, yearly: 756, currency: "₺" },
    pro: { monthly: 79, yearly: 756, currency: "₺" },
    business: { monthly: 199, yearly: 1908, currency: "₺" },
  },
};

/**
 * Returns the effective plan considering trial status.
 * During active trial, free users get "pro" features.
 * After trial or for paid users, returns their actual plan.
 */
export function getEffectivePlan(
  plan: PlanType,
  trialEndsAt: Date | string | null | undefined
): PlanType {
  if (plan !== "free") return plan;
  if (!trialEndsAt) return "free";
  const trialEnd = typeof trialEndsAt === "string" ? new Date(trialEndsAt) : trialEndsAt;
  return trialEnd > new Date() ? "pro" : "free";
}

/**
 * Returns true if the user's trial is currently active.
 * With the new subscription model, trial users have plan="pro" but trialEndsAt is set.
 */
export function isTrialActive(
  plan: PlanType,
  trialEndsAt: Date | string | null | undefined
): boolean {
  if (!trialEndsAt) return false;
  const trialEnd = typeof trialEndsAt === "string" ? new Date(trialEndsAt) : trialEndsAt;
  return trialEnd > new Date();
}

/**
 * Returns remaining trial days (0 if expired or not applicable).
 */
export function getTrialDaysRemaining(
  trialEndsAt: Date | string | null | undefined
): number {
  if (!trialEndsAt) return 0;
  const trialEnd = typeof trialEndsAt === "string" ? new Date(trialEndsAt) : trialEndsAt;
  const diff = trialEnd.getTime() - Date.now();
  return diff > 0 ? Math.ceil(diff / (1000 * 60 * 60 * 24)) : 0;
}

/**
 * Checks if a paid subscription is still within its valid period.
 * Returns true if the user has no subscription (trial/free) or
 * if the subscription period hasn't ended yet.
 */
export function isSubscriptionValid(
  currentPeriodEnd: Date | string | null | undefined
): boolean {
  if (!currentPeriodEnd) return true; // no subscription = rely on plan field
  const end = typeof currentPeriodEnd === "string" ? new Date(currentPeriodEnd) : currentPeriodEnd;
  // 3-day grace period for payment processing
  const grace = new Date(end);
  grace.setDate(grace.getDate() + 3);
  return grace > new Date();
}

export function canAccessFeature(
  plan: PlanType,
  feature: keyof PlanLimits
): boolean {
  const limits = PLAN_LIMITS[plan];
  const value = limits[feature];
  if (typeof value === "boolean") return value;
  if (typeof value === "number") return value > 0;
  return false;
}
