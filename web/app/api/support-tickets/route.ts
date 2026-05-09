import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { supportTickets, supportMessages } from "@/lib/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { eq, desc } from "drizzle-orm";
import { z } from "zod";

const createSchema = z.object({
  subject: z.string().min(1).max(200),
  message: z.string().min(1).max(5000),
});

// GET: List user's tickets
export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Oturum bulunamadı. Sayfayı yenileyip tekrar dene." }, { status: 401 });
    }

    const tickets = await db
      .select()
      .from(supportTickets)
      .where(eq(supportTickets.userId, user.id))
      .orderBy(desc(supportTickets.updatedAt));

    return NextResponse.json(tickets);
  } catch (error) {
    console.error("Error fetching tickets:", error);
    return NextResponse.json({ error: "Destek talebi işlenirken bir sorun oluştu." }, { status: 500 });
  }
}

// POST: Create a new ticket
export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Oturum bulunamadı. Sayfayı yenileyip tekrar dene." }, { status: 401 });
    }

    const body = await request.json();
    const parsed = createSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Validation failed" }, { status: 400 });
    }

    const [ticket] = await db
      .insert(supportTickets)
      .values({
        userId: user.id,
        subject: parsed.data.subject,
      })
      .returning();

    await db.insert(supportMessages).values({
      ticketId: ticket.id,
      senderId: user.id,
      isAdmin: false,
      message: parsed.data.message,
    });

    return NextResponse.json(ticket, { status: 201 });
  } catch (error) {
    console.error("Error creating ticket:", error);
    return NextResponse.json({ error: "Destek talebi işlenirken bir sorun oluştu." }, { status: 500 });
  }
}
