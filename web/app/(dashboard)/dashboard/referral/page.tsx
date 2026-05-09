import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { referralCodes, referrals } from "@/lib/db/schema";
import { eq, and, desc } from "drizzle-orm";
import { ReferralPageClient } from "./referral-client";

export default async function ReferralPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in");

  // Fetch referral code, or create one if it doesn't exist (lazy generation for existing users)
  let refCode: { code: string; successfulRefs: number; proMonthsEarned: number } | null = null;
  try {
    let [rc] = await db
      .select({
        code: referralCodes.code,
        successfulRefs: referralCodes.successfulRefs,
        proMonthsEarned: referralCodes.proMonthsEarned,
      })
      .from(referralCodes)
      .where(eq(referralCodes.userId, user.id));

    // Lazy generation: create referral code for users who don't have one yet.
    // This write happens during SSR render intentionally — we need the code to exist
    // before we can display the referral page. Uses onConflictDoNothing + retry to
    // handle both race conditions and code collisions (same pattern as onboarding).
    if (!rc) {
      const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
      let retries = 3;
      while (retries > 0) {
        const bytes = crypto.getRandomValues(new Uint8Array(5));
        const randomPart = Array.from(bytes, (b) => chars[b % chars.length]).join("");
        const code = `tikla-${randomPart}`;
        const [inserted] = await db
          .insert(referralCodes)
          .values({ userId: user.id, code })
          .onConflictDoNothing()
          .returning();
        if (inserted) break;
        retries--;
      }

      [rc] = await db
        .select({
          code: referralCodes.code,
          successfulRefs: referralCodes.successfulRefs,
          proMonthsEarned: referralCodes.proMonthsEarned,
        })
        .from(referralCodes)
        .where(eq(referralCodes.userId, user.id));
    }

    if (rc) {
      refCode = {
        code: rc.code,
        successfulRefs: rc.successfulRefs ?? 0,
        proMonthsEarned: rc.proMonthsEarned ?? 0,
      };
    }
  } catch {
    // table may not exist yet
  }

  // Fetch recent referrals
  let recentReferrals: { id: string; converted: boolean | null; createdAt: Date | null; convertedAt: Date | null }[] = [];
  try {
    recentReferrals = await db
      .select({
        id: referrals.id,
        converted: referrals.converted,
        createdAt: referrals.createdAt,
        convertedAt: referrals.convertedAt,
      })
      .from(referrals)
      .where(eq(referrals.referrerUserId, user.id))
      .orderBy(desc(referrals.createdAt))
      .limit(20);
  } catch {
    // table may not exist yet
  }

  return (
    <ReferralPageClient
      username={user.username}
      referral={refCode}
      recentReferrals={recentReferrals.map((r) => ({
        id: r.id,
        converted: r.converted ?? false,
        createdAt: r.createdAt?.toISOString() ?? null,
        convertedAt: r.convertedAt?.toISOString() ?? null,
      }))}
    />
  );
}
