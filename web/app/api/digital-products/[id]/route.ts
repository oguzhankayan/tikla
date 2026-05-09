import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { users, digitalProducts } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) return NextResponse.json({ error: "Oturum bulunamadı. Sayfayı yenileyip tekrar dene." }, { status: 401 });

    const [user] = await db.select().from(users).where(eq(users.clerkId, clerkId));
    if (!user) return NextResponse.json({ error: "Hesap bulunamadı." }, { status: 404 });

    const { id } = await params;
    const body = await request.json();

    const updateData: Record<string, unknown> = { updatedAt: new Date() };
    if (body.title !== undefined) updateData.title = body.title;
    if (body.description !== undefined) updateData.description = body.description;
    if (body.price !== undefined) updateData.price = body.price;
    if (body.isActive !== undefined) updateData.isActive = body.isActive;
    if (body.fileUrl !== undefined) updateData.fileUrl = body.fileUrl;
    if (body.previewUrl !== undefined) updateData.previewUrl = body.previewUrl;
    if (body.thumbnailUrl !== undefined) updateData.thumbnailUrl = body.thumbnailUrl;

    const [updated] = await db
      .update(digitalProducts)
      .set(updateData)
      .where(and(eq(digitalProducts.id, id), eq(digitalProducts.userId, user.id)))
      .returning();

    if (!updated) return NextResponse.json({ error: "Ürün bulunamadı." }, { status: 404 });

    return NextResponse.json({ product: updated });
  } catch (error) {
    console.error("Error updating digital product:", error);
    return NextResponse.json({ error: "Dijital ürün kaydedilirken bir sorun oluştu." }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) return NextResponse.json({ error: "Oturum bulunamadı. Sayfayı yenileyip tekrar dene." }, { status: 401 });

    const [user] = await db.select().from(users).where(eq(users.clerkId, clerkId));
    if (!user) return NextResponse.json({ error: "Hesap bulunamadı." }, { status: 404 });

    const { id } = await params;

    const [deleted] = await db
      .delete(digitalProducts)
      .where(and(eq(digitalProducts.id, id), eq(digitalProducts.userId, user.id)))
      .returning();

    if (!deleted) return NextResponse.json({ error: "Ürün bulunamadı." }, { status: 404 });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting digital product:", error);
    return NextResponse.json({ error: "Dijital ürün kaydedilirken bir sorun oluştu." }, { status: 500 });
  }
}
