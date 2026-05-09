import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { links, contactMessages } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { checkRateLimit, strictRatelimit } from "@/lib/rate-limit";
import { validateEmail } from "@/lib/email-validation";

const contactSchema = z.object({
  linkId: z.string().uuid(),
  name: z.string().min(1).max(200),
  email: z.string().email().max(200),
  message: z.string().min(1).max(2000),
});

export async function POST(request: NextRequest) {
  try {
    // Rate limit by IP
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0] ?? "anonymous";
    const limited = await checkRateLimit(strictRatelimit, `contact:${ip}`);
    if (limited) return limited;

    const body = await request.json();
    const parsed = contactSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    // Full email validation: format, disposable domain check
    const emailResult = await validateEmail(parsed.data.email);
    if (!emailResult.valid) {
      return NextResponse.json(
        { error: emailResult.error || "Geçersiz e-posta adresi." },
        { status: 400 }
      );
    }

    // Find the link and its owner
    const [link] = await db
      .select()
      .from(links)
      .where(eq(links.id, parsed.data.linkId));

    if (!link || link.type !== "contact-form" || !link.isActive) {
      return NextResponse.json({ error: "İletişim formu bulunamadı." }, { status: 404 });
    }

    const [msg] = await db
      .insert(contactMessages)
      .values({
        userId: link.userId,
        linkId: link.id,
        name: parsed.data.name,
        email: parsed.data.email,
        message: parsed.data.message,
      })
      .returning();

    return NextResponse.json({ success: true, id: msg.id }, { status: 201 });
  } catch (error) {
    console.error("Error saving contact message:", error);
    return NextResponse.json(
      { error: "Mesaj gönderilemedi. Lütfen tekrar dene." },
      { status: 500 }
    );
  }
}
