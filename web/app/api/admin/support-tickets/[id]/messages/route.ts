import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { supportTickets, supportMessages, users } from "@/lib/db/schema";
import { requireAdmin, unauthorizedResponse } from "@/lib/admin";
import { eq } from "drizzle-orm";
import { z } from "zod";

const messageSchema = z.object({
  message: z.string().min(1).max(5000),
});

// POST: Admin replies to a ticket
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const adminClerkId = await requireAdmin();
    if (!adminClerkId) return unauthorizedResponse();

    const { id } = await params;

    // Get admin user from DB
    const [adminUser] = await db
      .select()
      .from(users)
      .where(eq(users.clerkId, adminClerkId));

    if (!adminUser) {
      return NextResponse.json({ error: "Yönetici hesabı bulunamadı." }, { status: 404 });
    }

    const [ticket] = await db
      .select()
      .from(supportTickets)
      .where(eq(supportTickets.id, id));

    if (!ticket) {
      return NextResponse.json({ error: "Destek talebi bulunamadı." }, { status: 404 });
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
        senderId: adminUser.id,
        isAdmin: true,
        message: parsed.data.message,
      })
      .returning();

    // Mark ticket as answered
    await db
      .update(supportTickets)
      .set({ status: "answered", updatedAt: new Date() })
      .where(eq(supportTickets.id, id));

    return NextResponse.json(msg, { status: 201 });
  } catch (error) {
    console.error("Error sending admin message:", error);
    return NextResponse.json({ error: "İşlem sırasında bir sorun oluştu." }, { status: 500 });
  }
}
