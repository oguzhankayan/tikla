import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { profiles } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { SettingsClient } from "./settings-client";
import { getEffectivePlan } from "@/lib/plan-limits";

export default async function SettingsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in");

  const [profileRow] = await db
    .select({ showBranding: profiles.showBranding })
    .from(profiles)
    .where(eq(profiles.userId, user.id));
  const showBranding = profileRow?.showBranding ?? true;

  return (
    <SettingsClient
      initialData={{
        username: user.username,
        email: user.email,
        locale: user.locale ?? "en",
        showBranding,
        digestUnsubscribed: user.digestUnsubscribed ?? false,
        allEmailsUnsubscribed: user.allEmailsUnsubscribed ?? false,
        avatarUrl: user.avatarUrl,
      }}
      userPlan={getEffectivePlan(user.plan, user.trialEndsAt)}
    />
  );
}
