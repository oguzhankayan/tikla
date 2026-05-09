import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { supportTickets, supportMessages, users } from "@/lib/db/schema";
import { requireAdmin, unauthorizedResponse } from "@/lib/admin";
import { eq, desc, count } from "drizzle-orm";

// GET: List all tickets for admin
export async function GET() {
  try {
    const adminId = await requireAdmin();
    if (!adminId) return unauthorizedResponse();

    const tickets = await db
      .select({
        id: supportTickets.id,
        subject: supportTickets.subject,
        status: supportTickets.status,
        createdAt: supportTickets.createdAt,
        updatedAt: supportTickets.updatedAt,
        userId: supportTickets.userId,
        username: users.username,
        displayName: users.displayName,
        email: users.email,
      })
      .from(supportTickets)
      .leftJoin(users, eq(supportTickets.userId, users.id))
      .orderBy(desc(supportTickets.updatedAt));

    // Get message counts for each ticket
    const messageCounts = await db
      .select({
        ticketId: supportMessages.ticketId,
        count: count(),
      })
      .from(supportMessages)
      .groupBy(supportMessages.ticketId);

    const countMap = new Map(messageCounts.map((m) => [m.ticketId, m.count]));

    const result = tickets.map((t) => ({
      ...t,
      messageCount: countMap.get(t.id) || 0,
    }));

    return NextResponse.json(result);
  } catch (error) {
    console.error("Error fetching admin tickets:", error);
    return NextResponse.json({ error: "İşlem sırasında bir sorun oluştu." }, { status: 500 });
  }
}
