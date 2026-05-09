import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { supportTickets, supportMessages } from "@/lib/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { eq, and } from "drizzle-orm";
import { z } from "zod";

const messageSchema = z.object({
  message: z.string().min(1).max(5000),
});

// POST: User replies to a ticket
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Oturum bulunamadı. Sayfayı yenileyip tekrar dene." }, { status: 401 });
    }

    const { id } = await params;

    const [ticket] = await db
      .select()
      .from(supportTickets)
      .where(and(eq(supportTickets.id, id), eq(supportTickets.userId, user.id)));

    if (!ticket) {
      return NextResponse.json({ error: "Destek talebi bulunamadı." }, { status: 404 });
    }

    if (ticket.status === "closed") {
      return NextResponse.json({ error: "Bu destek talebi kapatılmış." }, { status: 400 });
    }

    const body = await request.json();
    const parsed = messageSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Validation failed" }, { status: 400 });
    }

    const [msg] = await db
      .insert(supportMessages)
      .values({
        ticketId: id,
        senderId: user.id,
        isAdmin: false,
        message: parsed.data.message,
      })
      .returning();

    // Update ticket status back to open when user replies
    await db
      .update(supportTickets)
      .set({ status: "open", updatedAt: new Date() })
      .where(eq(supportTickets.id, id));

    return NextResponse.json(msg, { status: 201 });
  } catch (error) {
    console.error("Error sending message:", error);
    return NextResponse.json({ error: "Destek talebi işlenirken bir sorun oluştu." }, { status: 500 });
  }
}
