import { Resend } from "resend";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

const resend = process.env.RESEND_API_KEY
  ? new Resend(process.env.RESEND_API_KEY)
  : null;

const FROM_EMAIL = "Tıkla <noreply@tikla.to>";

interface SendEmailOptions {
  to: string;
  subject: string;
  html: string;
  /** If true, bypasses allEmailsUnsubscribed (for payment-critical emails) */
  isCritical?: boolean;
  /** userId to check unsubscribe status. If not provided, no unsubscribe check. */
  userId?: string;
}

export async function sendEmail({
  to,
  subject,
  html,
  isCritical = false,
  userId,
}: SendEmailOptions): Promise<{ success: boolean; id?: string }> {
  if (!resend) {
    console.warn("[sendEmail] RESEND_API_KEY not configured — skipping email to:", to, "subject:", subject);
    return { success: false };
  }

  // Check unsubscribe status if userId provided
  if (userId && !isCritical) {
    try {
      const [user] = await db
        .select({ allEmailsUnsubscribed: users.allEmailsUnsubscribed })
        .from(users)
        .where(eq(users.id, userId));

      if (user?.allEmailsUnsubscribed) {
        // User unsubscribed — skip sending
        return { success: false };
      }
    } catch (err) {
      console.error("[sendEmail] Unsubscribe check failed:", err);
      // Continue sending — don't block on check failure
    }
  }

  try {
    const { data, error } = await resend.emails.send({
      from: FROM_EMAIL,
      to,
      subject,
      html,
    });

    if (error) {
      console.error("[sendEmail] Resend error:", error);
      return { success: false };
    }

    return { success: true, id: data?.id };
  } catch (err) {
    console.error("[sendEmail] Failed:", err);
    return { success: false };
  }
}
