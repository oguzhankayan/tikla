import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { DeeplinksClient } from "./deeplinks-client";
import { getEffectivePlan } from "@/lib/plan-limits";

export default async function DeeplinksPage() {
  const { userId: clerkId } = await auth();
  if (!clerkId) redirect("/sign-in");

  const [user] = await db.select().from(users).where(eq(users.clerkId, clerkId));
  if (!user) redirect("/onboarding");

  return <DeeplinksClient username={user.username} plan={getEffectivePlan(user.plan, user.trialEndsAt)} />;
}
