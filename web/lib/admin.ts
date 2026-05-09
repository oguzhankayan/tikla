import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

// Add your Clerk user IDs here to grant admin access
const ADMIN_CLERK_IDS = new Set(
  (process.env.ADMIN_CLERK_IDS || "")
    .split(",")
    .map(id => id.trim())
    .filter(id => /^user_[a-zA-Z0-9]+$/.test(id))
);

export async function requireAdmin() {
  const { userId } = await auth();
  if (!userId || !ADMIN_CLERK_IDS.has(userId)) {
    return null;
  }
  return userId;
}

export function unauthorizedResponse() {
  return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
}
