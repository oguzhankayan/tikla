import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { pages, pageLinks, links } from "@/lib/db/schema";
import { eq, and, asc, inArray } from "drizzle-orm";

interface Ctx {
  params: Promise<{ id: string }>;
}

// GET: list links assigned to a page
export async function GET(_req: NextRequest, ctx: Ctx) {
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

  const rows = await db
    .select({ link: links, position: pageLinks.position })
    .from(pageLinks)
    .innerJoin(links, eq(pageLinks.linkId, links.id))
    .where(eq(pageLinks.pageId, id))
    .orderBy(asc(pageLinks.position));

  return NextResponse.json(rows.map((r) => ({ ...r.link, position: r.position })));
}

// PUT: replace all links for a page
export async function PUT(req: NextRequest, ctx: Ctx) {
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

  const body = await req.json();
  const { linkIds } = body as { linkIds: string[] };

  if (!Array.isArray(linkIds)) {
    return NextResponse.json({ error: "linkIds dizisi gerekli" }, { status: 400 });
  }

  // Verify all linkIds belong to this user
  if (linkIds.length > 0) {
    const userLinks = await db
      .select({ id: links.id })
      .from(links)
      .where(and(eq(links.userId, user.id), inArray(links.id, linkIds)));

    const validIds = new Set(userLinks.map((l) => l.id));
    const invalidIds = linkIds.filter((lid) => !validIds.has(lid));
    if (invalidIds.length > 0) {
      return NextResponse.json({ error: "Geçersiz bağlantı ID'leri" }, { status: 400 });
    }
  }

  // Delete existing page links
  await db.delete(pageLinks).where(eq(pageLinks.pageId, id));

  // Insert new page links
  if (linkIds.length > 0) {
    await db.insert(pageLinks).values(
      linkIds.map((linkId, index) => ({
        pageId: id,
        linkId,
        position: index,
      }))
    );
  }

  return NextResponse.json({ success: true });
}
