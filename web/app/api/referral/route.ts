import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { referralCodes, referrals, users } from "@/lib/db/schema";
import { eq, desc } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get or create referral code
    let [refCode] = await db
      .select()
      .from(referralCodes)
      .where(eq(referralCodes.userId, user.id));

    if (!refCode) {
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
        if (inserted) { refCode = inserted; break; }
        retries--;
      }
      if (!refCode) {
        [refCode] = await db
          .select()
          .from(referralCodes)
          .where(eq(referralCodes.userId, user.id));
      }
    }

    // Get recent referrals
    const recentReferrals = await db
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

    return NextResponse.json({
      code: refCode?.code ?? null,
      totalVisits: recentReferrals.length,
      successfulReferrals: refCode?.successfulRefs ?? 0,
      proMonthsEarned: refCode?.proMonthsEarned ?? 0,
      recentReferrals: recentReferrals.map((r) => ({
        id: r.id,
        converted: r.converted ?? false,
        createdAt: r.createdAt?.toISOString() ?? null,
        convertedAt: r.convertedAt?.toISOString() ?? null,
      })),
    });
  } catch (error) {
    console.error("[referral] GET error:", error);
    return NextResponse.json(
      { error: "Referral bilgileri yüklenemedi." },
      { status: 500 }
    );
  }
}
