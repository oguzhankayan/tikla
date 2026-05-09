import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { pages, pageLinks, links, users } from "@/lib/db/schema";
import { eq, and, inArray } from "drizzle-orm";
import { isUsernameReserved } from "@/lib/reserved-usernames";
import { sanitizeCss } from "@/lib/utils/sanitize-css";

interface Ctx {
  params: Promise<{ id: string }>;
}

export async function PATCH(req: NextRequest, ctx: Ctx) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "Oturum bulunamadı. Sayfayı yenileyip tekrar dene." }, { status: 401 });

    const { id } = await ctx.params;
    const body = await req.json();

    const [page] = await db
      .select()
      .from(pages)
      .where(and(eq(pages.id, id), eq(pages.userId, user.id)));

    if (!page) {
      return NextResponse.json({ error: "Sayfa bulunamadı" }, { status: 404 });
    }

    const updates: Record<string, unknown> = { updatedAt: new Date() };

    if (body.title !== undefined) updates.title = String(body.title).replace(/@/g, "");
    if (body.description !== undefined) updates.description = body.description;
    if (body.displayName !== undefined) updates.displayName = String(body.displayName).replace(/@/g, "");
    if (body.bio !== undefined) updates.bio = body.bio;
    if (body.avatarUrl !== undefined) updates.avatarUrl = body.avatarUrl;
    if (body.profileVideoUrl !== undefined) updates.profileVideoUrl = body.profileVideoUrl;
    if (body.isActive !== undefined) updates.isActive = body.isActive;
    if (body.themeId !== undefined) updates.themeId = body.themeId;
    if (body.backgroundColor !== undefined) updates.backgroundColor = body.backgroundColor;
    if (body.buttonColor !== undefined) updates.buttonColor = body.buttonColor;
    if (body.buttonTextColor !== undefined) updates.buttonTextColor = body.buttonTextColor;
    if (body.textColor !== undefined) updates.textColor = body.textColor;
    if (body.fontFamily !== undefined) updates.fontFamily = body.fontFamily;
    if (body.socialIcons !== undefined) updates.socialIcons = body.socialIcons;
    if (body.backgroundImage !== undefined) updates.backgroundImage = body.backgroundImage;
    if (body.backgroundGradient !== undefined) updates.backgroundGradient = body.backgroundGradient;
    if (body.wallpaperStyle !== undefined) updates.wallpaperStyle = body.wallpaperStyle;
    if (body.gradientStartColor !== undefined) updates.gradientStartColor = body.gradientStartColor;
    if (body.gradientEndColor !== undefined) updates.gradientEndColor = body.gradientEndColor;
    if (body.gradientDirection !== undefined) updates.gradientDirection = body.gradientDirection;
    if (body.headerLayout !== undefined) updates.headerLayout = body.headerLayout;
    if (body.titleSize !== undefined) updates.titleSize = body.titleSize;
    if (body.buttonStyle !== undefined) updates.buttonStyle = body.buttonStyle;
    if (body.buttonShape !== undefined) updates.buttonShape = body.buttonShape;
    if (body.titleColor !== undefined) updates.titleColor = body.titleColor;
    if (body.seoTitle !== undefined) updates.seoTitle = body.seoTitle;
    if (body.seoDescription !== undefined) updates.seoDescription = body.seoDescription;
    if (body.ogImage !== undefined) updates.ogImage = body.ogImage;
    if (body.customCss !== undefined) updates.customCss = sanitizeCss(body.customCss);
    if (body.showBranding !== undefined) updates.showBranding = body.showBranding;
    if (body.bioEnabled !== undefined) updates.bioEnabled = body.bioEnabled;
    if (body.emailContactEnabled !== undefined) updates.emailContactEnabled = body.emailContactEnabled;
    if (body.deeplinkBannerEnabled !== undefined) updates.deeplinkBannerEnabled = body.deeplinkBannerEnabled;
    if (body.sectionOrder !== undefined) updates.sectionOrder = body.sectionOrder;

    if (body.slug !== undefined && body.slug !== page.slug) {
      const slugRegex = /^[a-z0-9]([a-z0-9-]*[a-z0-9])?$/;
      if (!slugRegex.test(body.slug)) {
        return NextResponse.json(
          { error: "URL sadece küçük harf, rakam ve tire içerebilir" },
          { status: 400 }
        );
      }
      if (isUsernameReserved(body.slug)) {
        return NextResponse.json(
          { error: "Bu URL kullanılamaz" },
          { status: 400 }
        );
      }
      // Check conflicts with existing pages and other users' usernames
      const [existingPage] = await db
        .select()
        .from(pages)
        .where(eq(pages.slug, body.slug));
      if (existingPage) {
        return NextResponse.json({ error: "Bu URL zaten kullanımda" }, { status: 409 });
      }
      const [existingUser] = await db
        .select({ id: users.id })
        .from(users)
        .where(eq(users.username, body.slug));
      if (existingUser && existingUser.id !== user.id) {
        return NextResponse.json({ error: "Bu URL zaten kullanımda" }, { status: 409 });
      }
      updates.slug = body.slug;
    }

    const [updated] = await db
      .update(pages)
      .set(updates)
      .where(and(eq(pages.id, id), eq(pages.userId, user.id)))
      .returning();

    // If the main page slug changed, sync the user's username to match
    if (page.isMain && updates.slug && updates.slug !== user.username) {
      await db
        .update(users)
        .set({ username: updates.slug as string, updatedAt: new Date() })
        .where(eq(users.id, user.id));
    }

    // Revalidate both old and new paths so changes appear instantly
    try {
      revalidatePath(`/${user.username}`);
      if (updated.slug && updated.slug !== user.username) {
        revalidatePath(`/${updated.slug}`);
      }
      // Also revalidate old slug path if it changed
      if (page.slug !== updated.slug) {
        revalidatePath(`/${page.slug}`);
      }
    } catch {}

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Error updating page:", error);
    return NextResponse.json({ error: "Sayfa kaydedilirken bir sorun oluştu. Lütfen tekrar dene." }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, ctx: Ctx) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "Oturum bulunamadı. Sayfayı yenileyip tekrar dene." }, { status: 401 });

    const { id } = await ctx.params;

    const [page] = await db
      .select()
      .from(pages)
      .where(and(eq(pages.id, id), eq(pages.userId, user.id)));

    if (!page) {
      return NextResponse.json({ error: "Sayfa bulunamadı" }, { status: 404 });
    }

    if (page.isMain) {
      return NextResponse.json({ error: "Ana sayfa silinemez" }, { status: 400 });
    }

    // Delete the links that belong to this page before deleting the page itself.
    // pageLinks cascade-deletes when the page is removed, but the links themselves
    // would become orphans — so we explicitly delete them.
    const pageLinkRows = await db
      .select({ linkId: pageLinks.linkId })
      .from(pageLinks)
      .where(eq(pageLinks.pageId, id));

    const linkIds = pageLinkRows.map((r) => r.linkId);
    if (linkIds.length > 0) {
      await db.delete(links).where(inArray(links.id, linkIds));
    }

    await db.delete(pages).where(and(eq(pages.id, id), eq(pages.userId, user.id)));

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting page:", error);
    return NextResponse.json({ error: "Sayfa kaydedilirken bir sorun oluştu. Lütfen tekrar dene." }, { status: 500 });
  }
}
