import { Resend } from "resend";
import { db } from "@/lib/db";
import { users, digestEmails } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { getWeeklyStats } from "@/lib/digest/getWeeklyStats";
import {
  getDigestSubject,
  generateUnsubscribeToken,
  renderDigestEmail,
  renderZeroClicksEmail,
} from "@/lib/digest/digestTemplate";

const BATCH_SIZE = 100;

function getWeekBoundaries(): { weekStart: Date; weekEnd: Date } {
  const now = new Date();
  const day = now.getUTCDay();
  const diff = day === 0 ? 6 : day - 1;
  const weekStart = new Date(now);
  weekStart.setUTCDate(now.getUTCDate() - diff);
  weekStart.setUTCHours(0, 0, 0, 0);

  const weekEnd = new Date(weekStart);
  weekEnd.setUTCDate(weekStart.getUTCDate() + 6);
  weekEnd.setUTCHours(23, 59, 59, 999);

  return { weekStart, weekEnd };
}

function formatDate(d: Date): string {
  return d.toISOString().split("T")[0];
}

export async function runDigest() {
  const resend = process.env.RESEND_API_KEY
    ? new Resend(process.env.RESEND_API_KEY)
    : null;

  if (!resend) {
    return { error: "Resend not configured" };
  }

  const { weekStart, weekEnd } = getWeekBoundaries();
  const weekStartStr = formatDate(weekStart);
  const weekEndStr = formatDate(weekEnd);

  const eligibleUsers = await db
    .select({
      id: users.id,
      email: users.email,
      displayName: users.displayName,
      username: users.username,
    })
    .from(users)
    .where(eq(users.digestUnsubscribed, false));

  const results = { sent: 0, skipped: 0, errors: 0 };
  const errors: { userId: string; error: string }[] = [];

  for (let i = 0; i < eligibleUsers.length; i += BATCH_SIZE) {
    const batch = eligibleUsers.slice(i, i + BATCH_SIZE);

    const emailPromises = batch.map(async (user) => {
      try {
        const stats = await getWeeklyStats(user.id, weekStart, weekEnd);
        const name = user.displayName || user.username;
        const unsubscribeToken = generateUnsubscribeToken(
          user.id,
          weekStartStr
        );

        let subject: string;
        let html: string;

        if (stats.totalClicks === 0) {
          subject = `${name}, sayfanı bu hafta paylaştın mı?`;
          html = renderZeroClicksEmail({
            name,
            username: user.username,
            unsubscribeToken,
          });
        } else {
          subject = getDigestSubject(stats.totalClicks);
          html = renderDigestEmail({
            name,
            username: user.username,
            stats,
            unsubscribeToken,
          });
        }

        const { data, error } = await resend.emails.send({
          from: "Tıkla <noreply@tikla.to>",
          to: user.email,
          subject,
          html,
        });

        if (error) {
          throw new Error(error.message);
        }

        await db.insert(digestEmails).values({
          userId: user.id,
          weekStart: weekStartStr,
          weekEnd: weekEndStr,
          totalClicks: stats.totalClicks,
          prevClicks: stats.prevClicks,
          topLinkName: stats.topLink?.name ?? null,
          topLinkClicks: stats.topLink?.clicks ?? null,
          resendId: data?.id ?? null,
          status: "sent",
        });

        results.sent++;
      } catch (err) {
        results.errors++;
        errors.push({
          userId: user.id,
          error: err instanceof Error ? err.message : "Unknown error",
        });
        console.error(`Digest email failed for user ${user.id}:`, err);
      }
    });

    await Promise.all(emailPromises);
  }

  return {
    weekStart: weekStartStr,
    weekEnd: weekEndStr,
    ...results,
    totalUsers: eligibleUsers.length,
  };
}
