import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { pages, users, profiles } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { PLAN_LIMITS, getEffectivePlan, type PlanType } from "@/lib/plan-limits";
import { isUsernameReserved } from "@/lib/reserved-usernames";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Oturum bulunamadı. Sayfayı yenileyip tekrar dene." }, { status: 401 });

  const userPages = await db
    .select()
    .from(pages)
    .where(eq(pages.userId, user.id));

  return NextResponse.json(userPages);
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Oturum bulunamadı. Sayfayı yenileyip tekrar dene." }, { status: 401 });

  const plan = getEffectivePlan((user.plan ?? "free") as PlanType, user.trialEndsAt);
  const limits = PLAN_LIMITS[plan];

  const existingPages = await db
    .select()
    .from(pages)
    .where(eq(pages.userId, user.id));

  if (existingPages.length >= limits.maxPages) {
    return NextResponse.json(
      { error: "Sayfa limitine ulaştınız. Planınızı yükseltin." },
      { status: 403 }
    );
  }

  const body = await req.json();
  const { title, slug, description } = body;

  if (!title || !slug) {
    return NextResponse.json({ error: "Başlık ve URL zorunludur" }, { status: 400 });
  }

  // Validate slug format
  const slugRegex = /^[a-z0-9]([a-z0-9-]*[a-z0-9])?$/;
  if (!slugRegex.test(slug)) {
    return NextResponse.json(
      { error: "URL sadece küçük harf, rakam ve tire içerebilir" },
      { status: 400 }
    );
  }

  // Check reserved/banned slugs
  if (isUsernameReserved(slug)) {
    return NextResponse.json(
      { error: "Bu URL kullanılamaz" },
      { status: 400 }
    );
  }

  // Check slug doesn't conflict with an existing username
  const [existingUser] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.username, slug));

  if (existingUser) {
    return NextResponse.json({ error: "Bu URL zaten kullanımda" }, { status: 409 });
  }

  // Check slug availability among other pages
  const [existingSlug] = await db
    .select()
    .from(pages)
    .where(eq(pages.slug, slug));

  if (existingSlug) {
    return NextResponse.json({ error: "Bu URL zaten kullanımda" }, { status: 409 });
  }

  // Inherit showBranding from profile so new pages respect the user's setting
  const [profile] = await db
    .select({ showBranding: profiles.showBranding })
    .from(profiles)
    .where(eq(profiles.userId, user.id));

  const [newPage] = await db
    .insert(pages)
    .values({
      userId: user.id,
      title,
      slug,
      description: description || null,
      isMain: false,
      showBranding: profile?.showBranding ?? true,
      themeId: "bloom",
      backgroundColor: "#0c0015",
      buttonColor: "#a855f7",
      buttonTextColor: "#ffffff",
      textColor: "#c4b5fd",
      titleColor: "#f5f3ff",
      fontFamily: "Outfit",
      wallpaperStyle: "gradient",
      gradientStartColor: "#0c0015",
      gradientEndColor: "#2e1065",
      buttonStyle: "pill",
      buttonShape: "pill",
    })
    .returning();

  return NextResponse.json(newPage, { status: 201 });
}
