import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { users, contactMessages } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";

export async function PATCH(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) return NextResponse.json({ error: "Oturum bulunamadı. Sayfayı yenileyip tekrar dene." }, { status: 401 });

    const [user] = await db.select({ id: users.id }).from(users).where(eq(users.clerkId, clerkId));
    if (!user) return NextResponse.json({ error: "Hesap bulunamadı." }, { status: 404 });

    const { id } = await params;

    await db
      .update(contactMessages)
      .set({ isRead: true })
      .where(and(eq(contactMessages.id, id), eq(contactMessages.userId, user.id)));

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error marking message as read:", error);
    return NextResponse.json({ error: "Mesaj okunurken bir sorun oluştu." }, { status: 500 });
  }
}
