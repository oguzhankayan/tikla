import { getCurrentUser } from "@/lib/auth";
import { NextResponse } from "next/server";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  return NextResponse.json({
    id: user.id,
    clerkId: user.clerkId,
    email: user.email,
    username: user.username,
    displayName: user.displayName,
    bio: user.bio,
    avatarUrl: user.avatarUrl,
    plan: user.plan,
    customDomain: user.customDomain,
    onboardingCompleted: user.onboardingCompleted,
    trialEndsAt: user.trialEndsAt,
    trialConverted: user.trialConverted,
    aiProfileGenerations: user.aiProfileGenerations,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  });
}
