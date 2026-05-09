import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { users, digitalProducts } from "@/lib/db/schema";
import { eq, asc } from "drizzle-orm";
import { z } from "zod";

const createProductSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().optional().nullable(),
  type: z.enum(["downloadable", "pay_to_unlock"]),
  price: z.number().min(0).optional().default(0),
  currency: z.string().optional().default("USD"),
  fileUrl: z.string().optional().nullable(),
  previewUrl: z.string().optional().nullable(),
  thumbnailUrl: z.string().optional().nullable(),
});

export async function GET() {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) return NextResponse.json({ error: "Oturum bulunamadı. Sayfayı yenileyip tekrar dene." }, { status: 401 });

    const [user] = await db.select().from(users).where(eq(users.clerkId, clerkId));
    if (!user) return NextResponse.json({ error: "Hesap bulunamadı." }, { status: 404 });

    const products = await db
      .select()
      .from(digitalProducts)
      .where(eq(digitalProducts.userId, user.id))
      .orderBy(asc(digitalProducts.position));

    return NextResponse.json({ products });
  } catch (error) {
    console.error("Error fetching digital products:", error);
    return NextResponse.json({ error: "Dijital ürün kaydedilirken bir sorun oluştu." }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) return NextResponse.json({ error: "Oturum bulunamadı. Sayfayı yenileyip tekrar dene." }, { status: 401 });

    const [user] = await db.select().from(users).where(eq(users.clerkId, clerkId));
    if (!user) return NextResponse.json({ error: "Hesap bulunamadı." }, { status: 404 });

    const body = await request.json();
    const parsed = createProductSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const existing = await db
      .select({ position: digitalProducts.position })
      .from(digitalProducts)
      .where(eq(digitalProducts.userId, user.id))
      .orderBy(asc(digitalProducts.position));

    const nextPosition = existing.length > 0
      ? existing[existing.length - 1].position + 1
      : 0;

    const [product] = await db
      .insert(digitalProducts)
      .values({
        userId: user.id,
        title: parsed.data.title,
        description: parsed.data.description ?? null,
        type: parsed.data.type,
        price: parsed.data.price ?? 0,
        currency: parsed.data.currency ?? "USD",
        fileUrl: parsed.data.fileUrl ?? null,
        previewUrl: parsed.data.previewUrl ?? null,
        thumbnailUrl: parsed.data.thumbnailUrl ?? null,
        position: nextPosition,
      })
      .returning();

    return NextResponse.json({ product }, { status: 201 });
  } catch (error) {
    console.error("Error creating digital product:", error);
    return NextResponse.json({ error: "Dijital ürün kaydedilirken bir sorun oluştu." }, { status: 500 });
  }
}
