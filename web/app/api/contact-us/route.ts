import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";
import { validateEmail } from "@/lib/email-validation";

const resend = process.env.RESEND_API_KEY
  ? new Resend(process.env.RESEND_API_KEY)
  : null;

const FROM_EMAIL = "Tıkla <noreply@tikla.to>";
const SUPPORT_EMAIL = "destek@tikla.to";

// Simple in-memory rate limiting (resets on server restart)
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();
const RATE_LIMIT = 3; // max 3 submissions per window
const RATE_WINDOW_MS = 60 * 60 * 1000; // 1 hour

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(ip);

  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return true;
  }

  if (entry.count >= RATE_LIMIT) return false;

  entry.count++;
  return true;
}

export async function POST(req: NextRequest) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";

  if (!checkRateLimit(ip)) {
    return NextResponse.json(
      { error: "Çok fazla istek. Lütfen bir saat sonra tekrar deneyin." },
      { status: 429 }
    );
  }

  let body: { name?: string; email?: string; subject?: string; message?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Geçersiz istek." }, { status: 400 });
  }

  const { name, email, subject, message } = body;

  // Input type validation
  if (typeof name !== "string" || typeof email !== "string" || typeof subject !== "string" || typeof message !== "string") {
    return NextResponse.json(
      { error: "Geçersiz alan türü." },
      { status: 400 }
    );
  }

  // Length limits
  if (name.length > 200 || email.length > 200 || subject.length > 500 || message.length > 5000) {
    return NextResponse.json(
      { error: "Alan uzunluk sınırı aşıldı." },
      { status: 400 }
    );
  }

  if (!name?.trim() || !email?.trim() || !subject?.trim() || !message?.trim()) {
    return NextResponse.json(
      { error: "Tüm alanlar zorunludur." },
      { status: 400 }
    );
  }

  // Comprehensive email validation: format + disposable domain + DNS MX
  const emailResult = await validateEmail(email, { checkDns: true });
  if (!emailResult.valid) {
    return NextResponse.json(
      { error: emailResult.error || "Geçersiz e-posta adresi." },
      { status: 400 }
    );
  }

  if (!resend) {
    // Resend not configured — skip silently
    return NextResponse.json({ ok: true });
  }

  try {
    await resend.emails.send({
      from: FROM_EMAIL,
      to: SUPPORT_EMAIL,
      replyTo: email,
      subject: `[İletişim] ${escapeHtml(subject)}`,
      html: `
        <div style="font-family: 'Inter', -apple-system, sans-serif; max-width: 560px; margin: 0 auto; padding: 40px 20px;">
          <div style="text-align: center; margin-bottom: 32px;">
            <h1 style="font-size: 24px; font-weight: 700; color: #18181b; margin: 0;">Tıkla — Yeni İletişim Mesajı</h1>
          </div>
          <div style="background: #ffffff; border: 1px solid #e4e4e7; border-radius: 16px; padding: 32px;">
            <table style="width: 100%; border-collapse: collapse; font-size: 14px; color: #52525b;">
              <tr>
                <td style="padding: 8px 0; font-weight: 600; color: #18181b; width: 100px;">Ad Soyad</td>
                <td style="padding: 8px 0;">${escapeHtml(name)}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; font-weight: 600; color: #18181b;">E-posta</td>
                <td style="padding: 8px 0;"><a href="mailto:${escapeHtml(email)}" style="color: #6c47ff;">${escapeHtml(email)}</a></td>
              </tr>
              <tr>
                <td style="padding: 8px 0; font-weight: 600; color: #18181b;">Konu</td>
                <td style="padding: 8px 0;">${escapeHtml(subject)}</td>
              </tr>
            </table>
            <hr style="border: none; border-top: 1px solid #e4e4e7; margin: 20px 0;" />
            <p style="font-size: 13px; font-weight: 600; color: #18181b; margin: 0 0 8px 0;">Mesaj</p>
            <p style="font-size: 14px; color: #52525b; line-height: 1.6; margin: 0; white-space: pre-wrap;">${escapeHtml(message)}</p>
          </div>
          <p style="font-size: 11px; color: #a1a1aa; text-align: center; margin-top: 24px;">
            Bu mesaj tikla.to iletişim formu aracılığıyla gönderilmiştir.
          </p>
        </div>
      `,
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Failed to send contact email:", error);
    return NextResponse.json(
      { error: "Mesaj gönderilemedi. Lütfen daha sonra tekrar deneyin." },
      { status: 500 }
    );
  }
}
