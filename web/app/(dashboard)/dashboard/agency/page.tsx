import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { AgencyClient } from "./agency-client";
import { getEffectivePlan } from "@/lib/plan-limits";

export default async function AgencyPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in");

  return <AgencyClient userPlan={getEffectivePlan(user.plan, user.trialEndsAt)} />;
}
