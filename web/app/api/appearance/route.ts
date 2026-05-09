import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { users, profiles } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { sanitizeCss } from "@/lib/utils/sanitize-css";

export async function PATCH(request: NextRequest) {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) return NextResponse.json({ error: "Oturum bulunamadı. Sayfayı yenileyip tekrar dene." }, { status: 401 });

    const [user] = await db.select().from(users).where(eq(users.clerkId, clerkId));
    if (!user) return NextResponse.json({ error: "Hesap bulunamadı." }, { status: 404 });

    const body = await request.json();

    const updateData: Record<string, unknown> = { updatedAt: new Date() };
    if (body.themeId !== undefined) updateData.themeId = body.themeId;
    if (body.buttonStyle !== undefined) updateData.buttonStyle = body.buttonStyle;
    if (body.fontFamily !== undefined) updateData.fontFamily = body.fontFamily;
    if (body.backgroundColor !== undefined) updateData.backgroundColor = body.backgroundColor;
    if (body.buttonColor !== undefined) updateData.buttonColor = body.buttonColor;
    if (body.buttonTextColor !== undefined) updateData.buttonTextColor = body.buttonTextColor;
    if (body.textColor !== undefined) updateData.textColor = body.textColor;
    if (body.titleColor !== undefined) updateData.titleColor = body.titleColor;
    if (body.socialIcons !== undefined) updateData.socialIcons = body.socialIcons;
    if (body.customCss !== undefined) updateData.customCss = sanitizeCss(body.customCss);
    if (body.bioEnabled !== undefined) updateData.bioEnabled = body.bioEnabled;
    if (body.emailContactEnabled !== undefined) updateData.emailContactEnabled = body.emailContactEnabled;
    if (body.deeplinkBannerEnabled !== undefined) updateData.deeplinkBannerEnabled = body.deeplinkBannerEnabled;
    if (body.profileVideoUrl !== undefined) updateData.profileVideoUrl = body.profileVideoUrl;
    if (body.sectionOrder !== undefined) updateData.sectionOrder = body.sectionOrder;
    if (body.wallpaperStyle !== undefined) updateData.wallpaperStyle = body.wallpaperStyle;
    if (body.gradientStartColor !== undefined) updateData.gradientStartColor = body.gradientStartColor;
    if (body.gradientEndColor !== undefined) updateData.gradientEndColor = body.gradientEndColor;
    if (body.gradientDirection !== undefined) updateData.gradientDirection = body.gradientDirection;
    if (body.headerLayout !== undefined) updateData.headerLayout = body.headerLayout;
    if (body.titleSize !== undefined) updateData.titleSize = body.titleSize;
    if (body.buttonShape !== undefined) updateData.buttonShape = body.buttonShape;
    if (body.backgroundGradient !== undefined) updateData.backgroundGradient = body.backgroundGradient;
    if (body.backgroundImage !== undefined) updateData.backgroundImage = body.backgroundImage;

    const [updated] = await db
      .update(profiles)
      .set(updateData)
      .where(eq(profiles.userId, user.id))
      .returning();

    if (!updated) {
      // Profile doesn't exist yet, create one
      const [created] = await db
        .insert(profiles)
        .values({
          userId: user.id,
          ...updateData,
        })
        .returning();
      return NextResponse.json({ profile: created });
    }

    // Revalidate the public profile page so changes appear instantly
    try { revalidatePath(`/${user.username}`); } catch {}

    return NextResponse.json({ profile: updated });
  } catch (error) {
    console.error("Error updating appearance:", error instanceof Error ? error.message : error);
    return NextResponse.json(
      { error: "Görünüm ayarları kaydedilirken bir sorun oluştu." },
      { status: 500 }
    );
  }
}
