import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { users, deeplinks } from "@/lib/db/schema";
import { eq, desc } from "drizzle-orm";
import { z } from "zod";
import { nanoid } from "@/lib/utils/nanoid";
import { PLAN_LIMITS, getEffectivePlan, type PlanType } from "@/lib/plan-limits";

const createDeeplinkSchema = z.object({
  originalUrl: z.string().url("Geçerli bir URL girin"),
  title: z.string().max(200).optional(),
});

// GET - List user's deep links
export async function GET() {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) {
      return NextResponse.json({ error: "Oturum bulunamadı. Sayfayı yenileyip tekrar dene." }, { status: 401 });
    }

    const [user] = await db.select().from(users).where(eq(users.clerkId, clerkId));
    if (!user) {
      return NextResponse.json({ error: "Hesap bulunamadı." }, { status: 404 });
    }

    const userDeeplinks = await db
      .select()
      .from(deeplinks)
      .where(eq(deeplinks.userId, user.id))
      .orderBy(desc(deeplinks.createdAt));

    return NextResponse.json({ deeplinks: userDeeplinks });
  } catch (error) {
    console.error("[deeplinks] GET error:", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "Deep link kaydedilirken bir sorun oluştu." }, { status: 500 });
  }
}

// POST - Create a new standalone deep link
export async function POST(req: NextRequest) {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) {
      return NextResponse.json({ error: "Oturum bulunamadı. Sayfayı yenileyip tekrar dene." }, { status: 401 });
    }

    const [user] = await db.select().from(users).where(eq(users.clerkId, clerkId));
    if (!user) {
      return NextResponse.json({ error: "Hesap bulunamadı." }, { status: 404 });
    }

    // Check if user has deep link access
    const effectivePlan = getEffectivePlan((user.plan as PlanType) ?? "free", user.trialEndsAt);
    if (!PLAN_LIMITS[effectivePlan].deepLinks) {
      return NextResponse.json(
        { error: "Deep link özelliği planınızda mevcut değil" },
        { status: 403 }
      );
    }

    const body = await req.json();
    const parsed = createDeeplinkSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { originalUrl, title } = parsed.data;

    // Detect platform from URL
    const { detectPlatform } = await import("@/lib/deep-link/app-registry");
    const platform = detectPlatform(originalUrl);

    // Generate unique short code
    const code = nanoid(8);

    const [deeplink] = await db
      .insert(deeplinks)
      .values({
        userId: user.id,
        code,
        originalUrl,
        platform,
        title: title || null,
      })
      .returning();

    return NextResponse.json({ deeplink }, { status: 201 });
  } catch (error) {
    console.error("[deeplinks] POST error:", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "Deep link kaydedilirken bir sorun oluştu." }, { status: 500 });
  }
}
