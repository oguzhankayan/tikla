import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { db } from "@/lib/db";
import { emailContacts, users } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
import { sendEmail } from "@/lib/emails";
import { PLAN_LIMITS, getEffectivePlan, type PlanType } from "@/lib/plan-limits";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://tikla.to";

/**
 * Public endpoint — visitors subscribe to a creator's email list.
 * No auth required. Rate limited by IP via middleware.
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, name, username } = body as {
      email?: string;
      name?: string;
      username?: string;
    };

    if (!email || !username) {
      return NextResponse.json({ error: "E-posta ve kullanıcı adı gerekli." }, { status: 400 });
    }

    // Basic email validation
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "Geçerli bir e-posta adresi girin." }, { status: 400 });
    }

    // Find the creator
    const [creator] = await db
      .select()
      .from(users)
      .where(eq(users.username, username));

    if (!creator) {
      return NextResponse.json({ error: "Kullanıcı bulunamadı." }, { status: 404 });
    }

    // Check if creator has email collection enabled (paid feature)
    const effectivePlan = getEffectivePlan(creator.plan as PlanType, creator.trialEndsAt);
    if (effectivePlan === "free") {
      return NextResponse.json({ error: "Bu özellik kullanılamıyor." }, { status: 403 });
    }

    // Check if already subscribed
    const [existing] = await db
      .select()
      .from(emailContacts)
      .where(and(eq(emailContacts.userId, creator.id), eq(emailContacts.email, email.toLowerCase())));

    if (existing) {
      if (existing.unsubscribed) {
        // Re-subscribe
        const token = crypto.randomBytes(32).toString("hex");
        await db
          .update(emailContacts)
          .set({ unsubscribed: false, confirmed: false, confirmToken: token, name: name || existing.name })
          .where(eq(emailContacts.id, existing.id))
          .catch(() => {});

        await sendConfirmationEmail(email, creator.displayName || creator.username, token);
        return NextResponse.json({ success: true, message: "Doğrulama e-postası gönderildi." });
      }

      if (!existing.confirmed) {
        // Resend confirmation
        const token = existing.confirmToken || crypto.randomBytes(32).toString("hex");
        if (!existing.confirmToken) {
          await db
            .update(emailContacts)
            .set({ confirmToken: token })
            .where(eq(emailContacts.id, existing.id));
        }
        await sendConfirmationEmail(email, creator.displayName || creator.username, token);
        return NextResponse.json({ success: true, message: "Doğrulama e-postası tekrar gönderildi." });
      }

      return NextResponse.json({ success: true, message: "Zaten abone olmuşsunuz." });
    }

    // Create new subscriber with confirmation token
    const token = crypto.randomBytes(32).toString("hex");
    await db.insert(emailContacts).values({
      userId: creator.id,
      email: email.toLowerCase(),
      name: name || null,
      source: "bio_link",
      confirmed: false,
      confirmToken: token,
    });

    // Send double opt-in confirmation email
    await sendConfirmationEmail(email, creator.displayName || creator.username, token);

    return NextResponse.json({ success: true, message: "Doğrulama e-postası gönderildi." });
  } catch (error) {
    console.error("[subscribe] Error:", error);
    return NextResponse.json({ error: "Abonelik işlenirken bir sorun oluştu." }, { status: 500 });
  }
}

async function sendConfirmationEmail(subscriberEmail: string, creatorName: string, token: string) {
  const confirmUrl = `${APP_URL}/api/subscribers/confirm?token=${token}`;
  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 480px; margin: 0 auto; padding: 32px 24px;">
      <h2 style="font-size: 20px; font-weight: 700; color: #18181b; margin: 0 0 12px;">E-posta adresinizi doğrulayın</h2>
      <p style="font-size: 14px; color: #71717a; line-height: 1.6; margin: 0 0 24px;">
        <strong>${creatorName}</strong> adlı kişinin bültenine abone oldunuz. Aboneliğinizi onaylamak için aşağıdaki butona tıklayın.
      </p>
      <a href="${confirmUrl}" style="display: inline-block; background: #6c47ff; color: #ffffff; font-size: 14px; font-weight: 600; text-decoration: none; padding: 12px 28px; border-radius: 12px;">
        Aboneliğimi Onayla
      </a>
      <p style="font-size: 12px; color: #a1a1aa; margin: 24px 0 0; line-height: 1.5;">
        Bu e-postayı siz talep etmediyseniz güvenle yoksayabilirsiniz.
      </p>
    </div>
  `;

  await sendEmail({
    to: subscriberEmail,
    subject: `${creatorName} bültenine aboneliğinizi onaylayın`,
    html,
    isCritical: true,
  });
}
