import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { contactMessages, links, pages, pageLinks } from "@/lib/db/schema";
import { eq, desc } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const messages = await db
      .select()
      .from(contactMessages)
      .where(eq(contactMessages.userId, user.id))
      .orderBy(desc(contactMessages.createdAt));

    return NextResponse.json(messages);
  } catch (error) {
    console.error("[messages] GET error:", error);
    return NextResponse.json(
      { error: "Mesajlar yüklenirken bir sorun oluştu." },
      { status: 500 }
    );
  }
}
