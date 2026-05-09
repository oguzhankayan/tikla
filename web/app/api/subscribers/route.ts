import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { emailContacts, users } from "@/lib/db/schema";
import { eq, and, desc, sql, count } from "drizzle-orm";

/**
 * GET: List email subscribers for the authenticated user.
 * DELETE: Remove a subscriber by id.
 */
export async function GET(request: NextRequest) {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) {
      return NextResponse.json({ error: "Oturum bulunamadı." }, { status: 401 });
    }

    const [user] = await db.select().from(users).where(eq(users.clerkId, clerkId));
    if (!user) {
      return NextResponse.json({ error: "Hesap bulunamadı." }, { status: 404 });
    }

    const page = parseInt(request.nextUrl.searchParams.get("page") || "1");
    const limit = 50;
    const offset = (page - 1) * limit;

    const [totalResult] = await db
      .select({ total: count() })
      .from(emailContacts)
      .where(and(eq(emailContacts.userId, user.id), eq(emailContacts.unsubscribed, false)));

    const subscribers = await db
      .select()
      .from(emailContacts)
      .where(and(eq(emailContacts.userId, user.id), eq(emailContacts.unsubscribed, false)))
      .orderBy(desc(emailContacts.createdAt))
      .limit(limit)
      .offset(offset);

    const confirmedCount = await db
      .select({ total: count() })
      .from(emailContacts)
      .where(and(eq(emailContacts.userId, user.id), eq(emailContacts.confirmed, true), eq(emailContacts.unsubscribed, false)));

    return NextResponse.json({
      subscribers,
      total: Number(totalResult?.total || 0),
      confirmed: Number(confirmedCount[0]?.total || 0),
      page,
      totalPages: Math.ceil(Number(totalResult?.total || 0) / limit),
    });
  } catch (error) {
    console.error("[subscribers] Error:", error);
    return NextResponse.json({ error: "Aboneler yüklenirken bir sorun oluştu." }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) {
      return NextResponse.json({ error: "Oturum bulunamadı." }, { status: 401 });
    }

    const [user] = await db.select().from(users).where(eq(users.clerkId, clerkId));
    if (!user) {
      return NextResponse.json({ error: "Hesap bulunamadı." }, { status: 404 });
    }

    const body = await request.json();
    const { id } = body as { id: string };

    if (!id) {
      return NextResponse.json({ error: "Abone ID gerekli." }, { status: 400 });
    }

    // Only delete own subscribers
    const [contact] = await db
      .select()
      .from(emailContacts)
      .where(and(eq(emailContacts.id, id), eq(emailContacts.userId, user.id)));

    if (!contact) {
      return NextResponse.json({ error: "Abone bulunamadı." }, { status: 404 });
    }

    await db.delete(emailContacts).where(eq(emailContacts.id, id));

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[subscribers] Delete error:", error);
    return NextResponse.json({ error: "Abone silinirken bir sorun oluştu." }, { status: 500 });
  }
}
