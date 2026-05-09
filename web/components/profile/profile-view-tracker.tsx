"use client";

import { useEffect } from "react";
import { trackProfileView } from "@/lib/analytics";

export function ProfileViewTracker({ username }: { username: string }) {
  useEffect(() => {
    trackProfileView(username);
  }, [username]);

  return null;
}
