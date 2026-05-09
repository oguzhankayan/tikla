import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getEffectivePlan, type PlanType } from "@/lib/plan-limits";
import { SubscribersClient } from "./subscribers-client";

export default async function SubscribersPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in");

  const effectivePlan = getEffectivePlan(user.plan as PlanType, user.trialEndsAt);

  return <SubscribersClient plan={effectivePlan} />;
}
