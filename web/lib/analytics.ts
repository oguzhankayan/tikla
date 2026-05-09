// Google Analytics 4 + Meta Pixel event tracking utility

type EventParams = Record<string, string | number | boolean>;

// ─── Google Analytics ───
export function trackGA(eventName: string, params?: EventParams) {
  if (typeof window === "undefined") return;
  const w = window as typeof window & { gtag?: (...args: unknown[]) => void };
  w.gtag?.("event", eventName, params);
}

// ─── Meta Pixel ───
export function trackPixel(eventName: string, params?: EventParams) {
  if (typeof window === "undefined") return;
  const w = window as typeof window & { fbq?: (...args: unknown[]) => void };
  w.fbq?.("track", eventName, params);
}

// ─── Combined tracking helpers ───

export function trackSignUp(method: string = "clerk") {
  trackGA("sign_up", { method });
  trackPixel("CompleteRegistration", { method });
}

export function trackLinkCreate(linkType: string) {
  trackGA("link_create", { link_type: linkType });
  trackPixel("CustomizeProduct", { link_type: linkType });
}

export function trackProfileView(username: string) {
  trackGA("profile_view", { username });
  trackPixel("ViewContent", { content_name: username });
}

export function trackPlanUpgrade(planId: string, value?: number) {
  trackGA("plan_upgrade", { plan_id: planId, value: value ?? 0 });
  trackPixel("Subscribe", { plan_id: planId, value: value ?? 0 });
}

export function trackOnboardingComplete() {
  trackGA("onboarding_complete");
  trackPixel("CompleteRegistration", { step: "onboarding" });
}

export function trackLinkClick(linkId: string, linkType: string) {
  trackGA("link_click", { link_id: linkId, link_type: linkType });
  trackPixel("Lead", { link_id: linkId, link_type: linkType });
}
