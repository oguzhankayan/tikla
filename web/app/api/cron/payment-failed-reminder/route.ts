import { NextRequest, NextResponse } from "next/server";
import { verifyCronAuth } from "@/lib/cron-auth";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { eq, and, sql, isNotNull } from "drizzle-orm";
import { sendEmail, paymentFinalWarningEmail } from "@/lib/emails";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://tikla.to";

export async function GET(request: NextRequest) {
  if (!verifyCronAuth(request)) {
    return NextResponse.json({ error: "Yetkisiz erişim." }, { status: 401 });
  }

  try {
    const now = new Date();
    const fiveDaysAgo = new Date(now);
    fiveDaysAgo.setDate(fiveDaysAgo.getDate() - 5);

    // Find users whose payment failed 5+ days ago and haven't received final warning
    const eligibleUsers = await db
      .select()
      .from(users)
      .where(
        and(
          isNotNull(users.paymentFailedAt),
          sql`${users.paymentFailedAt} < ${fiveDaysAgo}`,
          eq(users.paymentFailedFinalEmailSent, false),
        ),
      );

    const results = { sent: 0, errors: 0 };

    for (const user of eligibleUsers) {
      try {
        // This is a critical email — bypasses unsubscribe
        await sendEmail({
          to: user.email,
          subject: "\u26A0\uFE0F 48 saat i\u00e7inde g\u00fcncelleme yapmazsan hesab\u0131n k\u0131s\u0131tlanacak",
          html: paymentFinalWarningEmail({
            firstName: user.displayName || user.username,
            updateUrl: `${APP_URL}/dashboard/billing`,
          }),
          userId: user.id,
          isCritical: true,
        });
        await db
          .update(users)
          .set({ paymentFailedFinalEmailSent: true, updatedAt: new Date() })
          .where(eq(users.id, user.id));
        results.sent++;
      } catch (err) {
        results.errors++;
        console.error(`[payment-failed-reminder] Failed for user ${user.id}:`, err);
      }
    }

    return NextResponse.json({ success: true, ...results, totalUsers: eligibleUsers.length });
  } catch (error) {
    console.error("[cron/payment-failed-reminder] Error:", error);
    return NextResponse.json({ error: "İşlem sırasında bir sorun oluştu." }, { status: 500 });
  }
}
