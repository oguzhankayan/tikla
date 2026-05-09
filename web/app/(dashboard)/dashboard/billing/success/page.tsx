import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { subscriptions } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { isTrialActive } from "@/lib/plan-limits";
import { getPlanDisplayName, getFormattedPrice } from "@/lib/plans";
import { SuccessClient } from "./success-client";

export default async function PaymentSuccessPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in");

  const [sub] = await db
    .select()
    .from(subscriptions)
    .where(eq(subscriptions.userId, user.id));

  const plan = getPlanDisplayName(user.plan);
  const cycle = sub?.cycle === "yearly" ? "yearly" : "monthly";
  const hasTrial = isTrialActive(user.plan, user.trialEndsAt);

  const price = getFormattedPrice(user.plan, cycle);
  const cycleLabel = cycle === "yearly" ? "yıl" : "ay";

  let nextChargeDate: string | null = null;
  if (hasTrial && user.trialEndsAt) {
    nextChargeDate = new Date(user.trialEndsAt).toLocaleDateString("tr-TR", {
      day: "numeric",
      month: "long",
    });
  } else if (sub?.currentPeriodEnd) {
    nextChargeDate = new Date(sub.currentPeriodEnd).toLocaleDateString("tr-TR", {
      day: "numeric",
      month: "long",
    });
  }

  return (
    <SuccessClient
      plan={plan}
      cycle={cycleLabel}
      price={price}
      hasTrial={hasTrial}
      nextChargeDate={nextChargeDate}
    />
  );
}
