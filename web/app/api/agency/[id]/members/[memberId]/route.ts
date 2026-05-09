import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { users, agencyMembers } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
import { z } from "zod";

const updateRoleSchema = z.object({
  role: z.enum(["admin", "member"]),
});

// PATCH - Update member role (owner/admin only)
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; memberId: string }> }
) {
  try {
    const { id: agencyId, memberId } = await params;
    const { userId: clerkId } = await auth();
    if (!clerkId)
      return NextResponse.json({ error: "Oturum bulunamadı. Sayfayı yenileyip tekrar dene." }, { status: 401 });

    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.clerkId, clerkId));
    if (!user)
      return NextResponse.json({ error: "Hesap bulunamadı." }, { status: 404 });

    // Check requester is owner or admin
    const [requesterMembership] = await db
      .select()
      .from(agencyMembers)
      .where(
        and(
          eq(agencyMembers.agencyId, agencyId),
          eq(agencyMembers.userId, user.id)
        )
      );

    if (!requesterMembership || requesterMembership.role === "member") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await request.json();
    const parsed = updateRoleSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed" },
        { status: 400 }
      );
    }

    // Cannot change owner role
    const [targetMember] = await db
      .select()
      .from(agencyMembers)
      .where(eq(agencyMembers.id, memberId));

    if (!targetMember) {
      return NextResponse.json(
        { error: "Üye bulunamadı." },
        { status: 404 }
      );
    }

    if (targetMember.role === "owner") {
      return NextResponse.json(
        { error: "Ajans sahibinin rolü değiştirilemez." },
        { status: 403 }
      );
    }

    const [updated] = await db
      .update(agencyMembers)
      .set({ role: parsed.data.role })
      .where(eq(agencyMembers.id, memberId))
      .returning();

    return NextResponse.json({ member: updated });
  } catch (error) {
    console.error("Error updating member:", error);
    return NextResponse.json(
      { error: "Ajans işlemi sırasında bir sorun oluştu. Lütfen tekrar dene." },
      { status: 500 }
    );
  }
}

// DELETE - Remove member from agency (owner/admin, or self-leave)
export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string; memberId: string }> }
) {
  try {
    const { id: agencyId, memberId } = await params;
    const { userId: clerkId } = await auth();
    if (!clerkId)
      return NextResponse.json({ error: "Oturum bulunamadı. Sayfayı yenileyip tekrar dene." }, { status: 401 });

    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.clerkId, clerkId));
    if (!user)
      return NextResponse.json({ error: "Hesap bulunamadı." }, { status: 404 });

    // Get target member
    const [targetMember] = await db
      .select()
      .from(agencyMembers)
      .where(eq(agencyMembers.id, memberId));

    if (!targetMember) {
      return NextResponse.json(
        { error: "Üye bulunamadı." },
        { status: 404 }
      );
    }

    // Owner cannot be removed
    if (targetMember.role === "owner") {
      return NextResponse.json(
        { error: "Ajans sahibi çıkarılamaz." },
        { status: 403 }
      );
    }

    // Check permission: either self-leave or admin/owner removing
    const isSelf = targetMember.userId === user.id;

    if (!isSelf) {
      const [requesterMembership] = await db
        .select()
        .from(agencyMembers)
        .where(
          and(
            eq(agencyMembers.agencyId, agencyId),
            eq(agencyMembers.userId, user.id)
          )
        );

      if (!requesterMembership || requesterMembership.role === "member") {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
    }

    await db
      .delete(agencyMembers)
      .where(eq(agencyMembers.id, memberId));

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error removing member:", error);
    return NextResponse.json(
      { error: "Ajans işlemi sırasında bir sorun oluştu. Lütfen tekrar dene." },
      { status: 500 }
    );
  }
}
