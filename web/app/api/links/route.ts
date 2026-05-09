import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { users, links, pages, pageLinks } from "@/lib/db/schema";
import { eq, and, asc, sql, inArray } from "drizzle-orm";
import { z } from "zod";
import { PLAN_LIMITS, getEffectivePlan, type PlanType } from "@/lib/plan-limits";

const BLOCKED_SCHEMES = ["javascript:", "data:", "vbscript:", "file:"];

/** Ensure URL has a protocol prefix so it doesn't become a relative path on redirect */
function ensureProtocol(url: string): string {
  const trimmed = url.trim();
  if (!trimmed || trimmed === "#") return trimmed;
  if (/^[a-z][a-z0-9+.-]*:/i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

const createLinkSchema = z.object({
  title: z.string().max(200).optional().default(""),
  url: z.string().optional().default("#").refine(
    (val) => !BLOCKED_SCHEMES.some((s) => val.trim().toLowerCase().startsWith(s)),
    { message: "Geçersiz URL formatı" }
  ),
  type: z.enum(["link", "header", "social", "contact-form", "event", "music-link", "map", "email-collect", "shop-product", "youtube", "exclusive-content"]).optional().default("link"),
  thumbnailUrl: z.string().url().optional().nullable(),
  isActive: z.boolean().optional().default(true),
  deepLinkConfig: z
    .object({
      appScheme: z.string().max(200).regex(/^[a-z][a-z0-9+.-]*$/, "Invalid app scheme").optional(),
      androidIntent: z.string().max(500).optional(),
      androidPackage: z.string().max(200).regex(/^[a-z][a-z0-9_.]*$/i, "Invalid package name").optional(),
      universalLink: z.string().url().max(500).optional(),
      iosAppStoreUrl: z.string().url().max(500).optional(),
      platform: z.enum(["ios", "android", "both"]).optional(),
    })
    .optional()
    .nullable(),
  scheduledStart: z.string().nullable().optional(),
  scheduledEnd: z.string().nullable().optional(),
  metadata: z.record(z.string(), z.any()).optional().nullable(),
  pageId: z.string().uuid().optional().nullable(),
});

export async function GET(request: NextRequest) {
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

    // If pageId is provided, return only links for that page
    const { searchParams } = new URL(request.url);
    const pageId = searchParams.get("pageId");

    if (pageId) {
      // Verify page belongs to this user
      const [page] = await db
        .select()
        .from(pages)
        .where(and(eq(pages.id, pageId), eq(pages.userId, user.id)));

      if (!page) {
        return NextResponse.json({ error: "Sayfa bulunamadı." }, { status: 404 });
      }

      const rows = await db
        .select({ link: links, position: pageLinks.position })
        .from(pageLinks)
        .innerJoin(links, eq(pageLinks.linkId, links.id))
        .where(eq(pageLinks.pageId, pageId))
        .orderBy(asc(pageLinks.position));

      return NextResponse.json({ links: rows.map((r) => ({ ...r.link, position: r.position })) });
    }

    // No pageId: return all user links (backward compat)
    const userLinks = await db
      .select()
      .from(links)
      .where(eq(links.userId, user.id))
      .orderBy(asc(links.position));

    return NextResponse.json({ links: userLinks });
  } catch (error) {
    console.error("Error fetching links:", error);
    return NextResponse.json(
      { error: "Link kaydedilirken bir sorun oluştu. Lütfen tekrar dene." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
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
    const parsed = createLinkSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    // Plan-gate scheduled links
    const userPlan = getEffectivePlan((user.plan as PlanType) ?? "free", user.trialEndsAt);
    if ((parsed.data.scheduledStart || parsed.data.scheduledEnd) && !PLAN_LIMITS[userPlan].scheduledLinks) {
      return NextResponse.json(
        { error: "Zamanlı linkler için planınızı yükseltmeniz gerekiyor." },
        { status: 403 }
      );
    }

    // Plan-gate shop products (requires Pro or Business)
    if (parsed.data.type === "shop-product" && userPlan !== "pro" && userPlan !== "business") {
      return NextResponse.json(
        { error: "Ürün ekleme özelliği için Pro plana yükseltmeniz gerekiyor." },
        { status: 403 }
      );
    }

    // Plan-gate exclusive content (requires Pro or Business)
    if (parsed.data.type === "exclusive-content" && userPlan !== "pro" && userPlan !== "business") {
      return NextResponse.json(
        { error: "Özel içerik özelliği için Pro plana yükseltmeniz gerekiyor." },
        { status: 403 }
      );
    }

    // Determine target page first
    let targetPageId = parsed.data.pageId;
    if (targetPageId) {
      // Verify the page belongs to this user
      const [page] = await db
        .select()
        .from(pages)
        .where(and(eq(pages.id, targetPageId), eq(pages.userId, user.id)));

      if (!page) targetPageId = null;
    }

    if (!targetPageId) {
      // Fall back to user's main page
      const [mainPage] = await db
        .select()
        .from(pages)
        .where(and(eq(pages.userId, user.id), eq(pages.isMain, true)));

      if (mainPage) targetPageId = mainPage.id;
    }

    // Shift only the target page's existing pageLinks positions down by 1
    if (targetPageId) {
      await db
        .update(pageLinks)
        .set({ position: sql`${pageLinks.position} + 1` })
        .where(eq(pageLinks.pageId, targetPageId));
    }

    const [newLink] = await db
      .insert(links)
      .values({
        userId: user.id,
        title: parsed.data.title,
        url: ensureProtocol(parsed.data.url ?? "#"),
        type: parsed.data.type,
        thumbnailUrl: parsed.data.thumbnailUrl ?? null,
        isActive: parsed.data.isActive,
        position: 0,
        deepLinkConfig: parsed.data.deepLinkConfig ?? null,
        scheduledStart: parsed.data.scheduledStart ? new Date(parsed.data.scheduledStart) : null,
        scheduledEnd: parsed.data.scheduledEnd ? new Date(parsed.data.scheduledEnd) : null,
        metadata: parsed.data.metadata ?? null,
      })
      .returning();

    // Associate the link with the target page via pageLinks
    if (targetPageId) {
      await db.insert(pageLinks).values({
        pageId: targetPageId,
        linkId: newLink.id,
        position: 0,
      });
    }

    revalidatePath("/dashboard");
    revalidatePath("/dashboard/preview");
    revalidatePath(`/${user.username}`);
    return NextResponse.json({ link: newLink }, { status: 201 });
  } catch (error) {
    console.error("Error creating link:", error);
    return NextResponse.json(
      { error: "Link kaydedilirken bir sorun oluştu. Lütfen tekrar dene." },
      { status: 500 }
    );
  }
}
