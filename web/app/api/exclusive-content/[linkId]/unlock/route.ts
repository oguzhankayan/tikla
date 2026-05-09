import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { db } from "@/lib/db";
import { links, users, emailContacts } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";

/**
 * Public endpoint — visitors unlock exclusive content by providing their email.
 * The email is added to the creator's subscriber list.
 * No auth required.
 */
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ linkId: string }> }
) {
  try {
    const { linkId } = await params;
    const body = await request.json();
    const { email, userId } = body as { email?: string; userId?: string };

    if (!email) {
      return NextResponse.json(
        { error: "E-posta adresi gerekli." },
        { status: 400 }
      );
    }

    // Basic email validation
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Geçerli bir e-posta adresi girin." },
        { status: 400 }
      );
    }

    // Find the link
    const [link] = await db
      .select()
      .from(links)
      .where(eq(links.id, linkId));

    if (!link || link.type !== "exclusive-content") {
      return NextResponse.json(
        { error: "İçerik bulunamadı." },
        { status: 404 }
      );
    }

    // Find the creator
    const [creator] = await db
      .select()
      .from(users)
      .where(eq(users.id, link.userId));

    if (!creator) {
      return NextResponse.json(
        { error: "Kullanıcı bulunamadı." },
        { status: 404 }
      );
    }

    // Add email to creator's subscriber list (upsert)
    const normalizedEmail = email.toLowerCase().trim();
    const [existing] = await db
      .select()
      .from(emailContacts)
      .where(
        and(
          eq(emailContacts.userId, creator.id),
          eq(emailContacts.email, normalizedEmail)
        )
      );

    if (existing) {
      // Re-subscribe if previously unsubscribed
      if (existing.unsubscribed) {
        await db
          .update(emailContacts)
          .set({ unsubscribed: false, confirmed: true })
          .where(eq(emailContacts.id, existing.id));
      }
    } else {
      // Create new subscriber — confirmed immediately (they explicitly opted in)
      await db.insert(emailContacts).values({
        userId: creator.id,
        email: normalizedEmail,
        source: "exclusive_content",
        confirmed: true,
        confirmToken: crypto.randomBytes(32).toString("hex"),
      });
    }

    // Increment click count for analytics
    await db
      .update(links)
      .set({ clickCount: (link.clickCount || 0) + 1 })
      .where(eq(links.id, linkId));

    // Return the content URL
    return NextResponse.json({
      success: true,
      url: link.url !== "#exclusive" ? link.url : null,
    });
  } catch (error) {
    console.error("[exclusive-content/unlock] Error:", error);
    return NextResponse.json(
      { error: "İçerik açılırken bir sorun oluştu." },
      { status: 500 }
    );
  }
}
