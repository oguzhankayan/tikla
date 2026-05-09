import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { users, agencies, agencyMembers } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
import { z } from "zod";

const updateAgencySchema = z.object({
  name: z.string().min(1).max(100).optional(),
  logoUrl: z.string().nullable().optional(),
});

// PATCH - Update agency (owner/admin only)
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { userId: clerkId } = await auth();
    if (!clerkId)
      return NextResponse.json({ error: "Oturum bulunamadı. Sayfayı yenileyip tekrar dene." }, { status: 401 });

    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.clerkId, clerkId));
    if (!user)
      return NextResponse.json({ error: "Hesap bulunamadı." }, { status: 404 });

    // Check user is owner or admin
    const [membership] = await db
      .select()
      .from(agencyMembers)
      .where(
        and(
          eq(agencyMembers.agencyId, id),
          eq(agencyMembers.userId, user.id)
        )
      );

    if (!membership || membership.role === "member") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await request.json();
    const parsed = updateAgencySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const updateData: Record<string, unknown> = { updatedAt: new Date() };
    if (parsed.data.name !== undefined) updateData.name = parsed.data.name;
    if (parsed.data.logoUrl !== undefined)
      updateData.logoUrl = parsed.data.logoUrl;

    const [updated] = await db
      .update(agencies)
      .set(updateData)
      .where(eq(agencies.id, id))
      .returning();

    if (!updated) {
      return NextResponse.json(
        { error: "Ajans bulunamadı." },
        { status: 404 }
      );
    }

    return NextResponse.json({ agency: updated });
  } catch (error) {
    console.error("Error updating agency:", error);
    return NextResponse.json(
      { error: "Ajans işlemi sırasında bir sorun oluştu. Lütfen tekrar dene." },
      { status: 500 }
    );
  }
}

// DELETE - Delete agency (owner only)
export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { userId: clerkId } = await auth();
    if (!clerkId)
      return NextResponse.json({ error: "Oturum bulunamadı. Sayfayı yenileyip tekrar dene." }, { status: 401 });

    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.clerkId, clerkId));
    if (!user)
      return NextResponse.json({ error: "Hesap bulunamadı." }, { status: 404 });

    // Only owner can delete
    const [membership] = await db
      .select()
      .from(agencyMembers)
      .where(
        and(
          eq(agencyMembers.agencyId, id),
          eq(agencyMembers.userId, user.id)
        )
      );

    if (!membership || membership.role !== "owner") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const [deleted] = await db
      .delete(agencies)
      .where(eq(agencies.id, id))
      .returning();

    if (!deleted) {
      return NextResponse.json(
        { error: "Ajans bulunamadı." },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting agency:", error);
    return NextResponse.json(
      { error: "Ajans işlemi sırasında bir sorun oluştu. Lütfen tekrar dene." },
      { status: 500 }
    );
  }
}
