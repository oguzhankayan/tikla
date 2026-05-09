import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { users, agencyMembers, agencyInvites } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { z } from "zod";

const acceptSchema = z.object({
  token: z.string().min(1),
});

// POST - Accept an invite
export async function POST(request: NextRequest) {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId)
      return NextResponse.json({ error: "Oturum bulunamadı. Sayfayı yenileyip tekrar dene." }, { status: 401 });

    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.clerkId, clerkId));
    if (!user)
      return NextResponse.json({ error: "Hesap bulunamadı." }, { status: 404 });

    const body = await request.json();
    const parsed = acceptSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed" },
        { status: 400 }
      );
    }

    // Find invite
    const [invite] = await db
      .select()
      .from(agencyInvites)
      .where(eq(agencyInvites.token, parsed.data.token));

    if (!invite) {
      return NextResponse.json(
        { error: "Davet bulunamadı." },
        { status: 404 }
      );
    }

    // Check expiry
    if (new Date(invite.expiresAt) < new Date()) {
      return NextResponse.json(
        { error: "Davetin süresi dolmuş." },
        { status: 410 }
      );
    }

    // Check email matches
    if (invite.email !== user.email) {
      return NextResponse.json(
        { error: "Bu davet farklı bir e-posta adresine gönderilmiş." },
        { status: 403 }
      );
    }

    // Add user as member
    await db.insert(agencyMembers).values({
      agencyId: invite.agencyId,
      userId: user.id,
      role: invite.role,
    });

    // Delete the invite
    await db
      .delete(agencyInvites)
      .where(eq(agencyInvites.id, invite.id));

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error accepting invite:", error);
    return NextResponse.json(
      { error: "Ajans işlemi sırasında bir sorun oluştu. Lütfen tekrar dene." },
      { status: 500 }
    );
  }
}
