import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { users, deeplinks } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) {
      return NextResponse.json({ error: "Oturum bulunamadı. Sayfayı yenileyip tekrar dene." }, { status: 401 });
    }

    const { id } = await params;

    const [user] = await db.select().from(users).where(eq(users.clerkId, clerkId));
    if (!user) {
      return NextResponse.json({ error: "Hesap bulunamadı." }, { status: 404 });
    }

    await db
      .delete(deeplinks)
      .where(and(eq(deeplinks.id, id), eq(deeplinks.userId, user.id)));

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[deeplinks] DELETE error:", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "Deep link kaydedilirken bir sorun oluştu." }, { status: 500 });
  }
}
