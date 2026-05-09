"use client";

import { useEffect, useCallback } from "react";
import { useAuth } from "@clerk/nextjs";

/**
 * Periodically refreshes the Clerk session token to prevent 401 errors
 * when the user stays on a page for an extended period (e.g. customising themes).
 *
 * Clerk's short-lived JWT tokens expire after ~60s. While Clerk auto-refreshes
 * them on navigation, long-lived single-page interactions can cause stale tokens.
 * This hook forces a token refresh every `intervalMs` milliseconds.
 * Also refreshes on window focus (tab switch back) to catch long idle periods.
 */
export function useSessionKeepAlive(intervalMs = 45 * 1000) {
  const { getToken, isSignedIn } = useAuth();

  const refresh = useCallback(() => {
    if (!isSignedIn) return;
    getToken({ skipCache: true }).catch((err) => {
      console.warn("[session-keep-alive] token refresh failed:", err);
    });
  }, [getToken, isSignedIn]);

  useEffect(() => {
    if (!isSignedIn) return;

    // Refresh immediately on mount to ensure a fresh token
    refresh();

    const id = setInterval(refresh, intervalMs);

    // Also refresh when the tab regains focus (e.g. user switches back after a break)
    const onFocus = () => refresh();
    window.addEventListener("focus", onFocus);

    return () => {
      clearInterval(id);
      window.removeEventListener("focus", onFocus);
    };
  }, [refresh, intervalMs, isSignedIn]);
}
