import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { users, links, pageLinks } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
import { z } from "zod";

const reorderSchema = z.object({
  pageId: z.string().uuid().optional(),
  items: z.array(
    z.object({
      id: z.string().uuid(),
      position: z.number().int().min(0),
    })
  ),
});

export async function PUT(request: NextRequest) {
  try {
    const { userId: clerkId } = await auth();

    if (!clerkId) {
      return NextResponse.json({ error: "Oturum bulunamadı. Sayfayı yenileyip tekrar dene." }, { status: 401 });
    }

    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.clerkId, clerkId));

    if (!user) {
      return NextResponse.json({ error: "Hesap bulunamadı." }, { status: 404 });
    }

    const body = await request.json();
    const parsed = reorderSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { pageId, items } = parsed.data;

    // Update each link's position, ensuring they belong to this user
    for (const item of items) {
      await db
        .update(links)
        .set({ position: item.position, updatedAt: new Date() })
        .where(and(eq(links.id, item.id), eq(links.userId, user.id)));

      // Also update pageLinks junction table if pageId provided
      if (pageId) {
        await db
          .update(pageLinks)
          .set({ position: item.position })
          .where(and(eq(pageLinks.pageId, pageId), eq(pageLinks.linkId, item.id)));
      }
    }

    revalidatePath("/dashboard");
    revalidatePath("/dashboard/preview");
    revalidatePath(`/${user.username}`);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error reordering links:", error);
    return NextResponse.json(
      { error: "Sıralama kaydedilirken bir sorun oluştu." },
      { status: 500 }
    );
  }
}
