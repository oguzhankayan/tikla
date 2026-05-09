import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { users, agencyMembers, agencyInvites } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { z } from "zod";

const respondSchema = z.object({
  action: z.enum(["accept", "decline"]),
});

// POST - Accept or decline an invite by ID
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: inviteId } = await params;
    const { userId: clerkId } = await auth();
    if (!clerkId)
      return NextResponse.json({ error: "Oturum bulunamadı." }, { status: 401 });

    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.clerkId, clerkId));
    if (!user)
      return NextResponse.json({ error: "Hesap bulunamadı." }, { status: 404 });

    const body = await request.json();
    const parsed = respondSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Geçersiz istek." }, { status: 400 });
    }

    // Find invite
    const [invite] = await db
      .select()
      .from(agencyInvites)
      .where(eq(agencyInvites.id, inviteId));

    if (!invite) {
      return NextResponse.json({ error: "Davet bulunamadı." }, { status: 404 });
    }

    // Verify this invite belongs to the current user
    if (invite.email !== user.email) {
      return NextResponse.json(
        { error: "Bu davet size ait değil." },
        { status: 403 }
      );
    }

    // Check expiry
    if (new Date(invite.expiresAt) < new Date()) {
      await db.delete(agencyInvites).where(eq(agencyInvites.id, inviteId));
      return NextResponse.json(
        { error: "Davetin süresi dolmuş." },
        { status: 410 }
      );
    }

    if (parsed.data.action === "accept") {
      // Add user as member
      await db.insert(agencyMembers).values({
        agencyId: invite.agencyId,
        userId: user.id,
        role: invite.role,
      });
    }

    // Delete the invite regardless of accept/decline
    await db.delete(agencyInvites).where(eq(agencyInvites.id, inviteId));

    return NextResponse.json({
      success: true,
      action: parsed.data.action,
    });
  } catch (error) {
    console.error("Error responding to invite:", error);
    return NextResponse.json(
      { error: "Bir sorun oluştu. Lütfen tekrar dene." },
      { status: 500 }
    );
  }
}
