import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { users, agencyMembers, links, pages, pageLinks } from "@/lib/db/schema";
import { eq, and, sql, inArray } from "drizzle-orm";
import { z } from "zod";
import { revalidatePath } from "next/cache";

const BLOCKED_SCHEMES = ["javascript:", "data:", "vbscript:", "file:"];

/** Ensure URL has a protocol prefix so it doesn't become a relative path on redirect */
function ensureProtocol(url: string): string {
  const trimmed = url.trim();
  if (!trimmed || trimmed === "#") return trimmed;
  if (/^[a-z][a-z0-9+.-]*:/i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

const bulkLinkSchema = z.object({
  title: z.string().min(1).max(200),
  url: z.string().min(1).refine(
    (val) => !BLOCKED_SCHEMES.some((s) => val.trim().toLowerCase().startsWith(s)),
    { message: "Geçersiz URL formatı" }
  ),
  thumbnailUrl: z.string().url().nullable().optional(),
  isActive: z.boolean().optional().default(true),
  metadata: z.record(z.string(), z.any()).nullable().optional(),
  memberIds: z.array(z.string().uuid()).optional(), // if empty, all members
});

// POST - Add a link to all (or selected) agency members' profiles
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: agencyId } = await params;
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
          eq(agencyMembers.agencyId, agencyId),
          eq(agencyMembers.userId, user.id)
        )
      );

    if (!membership || membership.role === "member") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await request.json();
    const parsed = bulkLinkSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    // Get target members
    let targetMembers;
    if (parsed.data.memberIds && parsed.data.memberIds.length > 0) {
      targetMembers = await db
        .select({ userId: agencyMembers.userId })
        .from(agencyMembers)
        .where(eq(agencyMembers.agencyId, agencyId));

      // Filter to only requested member IDs
      const requestedIds = new Set(parsed.data.memberIds);
      targetMembers = targetMembers.filter((m) => requestedIds.has(m.userId));
    } else {
      // All members
      targetMembers = await db
        .select({ userId: agencyMembers.userId })
        .from(agencyMembers)
        .where(eq(agencyMembers.agencyId, agencyId));
    }

    if (targetMembers.length === 0) {
      return NextResponse.json(
        { error: "Hedef üye bulunamadı." },
        { status: 400 }
      );
    }

    // Add link to each member's profile (main page, top position)
    const results = await Promise.all(
      targetMembers.map(async (member) => {
        try {
          // Find the member's main page
          const [mainPage] = await db
            .select({ id: pages.id })
            .from(pages)
            .where(and(eq(pages.userId, member.userId), eq(pages.isMain, true)));

          // Create the link at position 0 (top) with isPinned = true
          const [created] = await db
            .insert(links)
            .values({
              userId: member.userId,
              title: parsed.data.title,
              url: ensureProtocol(parsed.data.url),
              thumbnailUrl: parsed.data.thumbnailUrl ?? null,
              isActive: parsed.data.isActive,
              isPinned: true,
              position: 0,
              type: "link",
              metadata: (parsed.data.metadata ?? null) as Record<string, unknown> | null,
            })
            .returning();

          // Associate link with the member's main page at position 0
          if (mainPage) {
            // Shift existing pageLinks positions down
            await db
              .update(pageLinks)
              .set({ position: sql`${pageLinks.position} + 1` })
              .where(eq(pageLinks.pageId, mainPage.id));

            await db.insert(pageLinks).values({
              pageId: mainPage.id,
              linkId: created.id,
              position: 0,
            });
          }

          // Revalidate member's profile
          const [memberUser] = await db
            .select({ username: users.username })
            .from(users)
            .where(eq(users.id, member.userId));

          if (memberUser) {
            revalidatePath(`/${memberUser.username}`);
            revalidatePath(`/dashboard/${memberUser.username}`);
            revalidatePath(`/dashboard`);
          }

          return { userId: member.userId, success: true, linkId: created.id };
        } catch (err) {
          console.error(`Failed to add link for user ${member.userId}:`, err);
          return { userId: member.userId, success: false, error: "Failed" };
        }
      })
    );

    const successCount = results.filter((r) => r.success).length;
    const failCount = results.filter((r) => !r.success).length;

    return NextResponse.json(
      {
        message: `${successCount} üyeye link eklendi${failCount > 0 ? `, ${failCount} başarısız` : ""}`,
        successCount,
        failCount,
        results,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error adding bulk link:", error);
    return NextResponse.json(
      { error: "Ajans işlemi sırasında bir sorun oluştu. Lütfen tekrar dene." },
      { status: 500 }
    );
  }
}

// GET - List agency-pinned links across all members
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: agencyId } = await params;
    const { userId: clerkId } = await auth();
    if (!clerkId)
      return NextResponse.json({ error: "Oturum bulunamadı." }, { status: 401 });

    const [user] = await db.select().from(users).where(eq(users.clerkId, clerkId));
    if (!user)
      return NextResponse.json({ error: "Hesap bulunamadı." }, { status: 404 });

    // Check membership
    const [membership] = await db
      .select()
      .from(agencyMembers)
      .where(and(eq(agencyMembers.agencyId, agencyId), eq(agencyMembers.userId, user.id)));

    if (!membership || membership.role === "member") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Get all agency member user IDs
    const members = await db
      .select({ userId: agencyMembers.userId })
      .from(agencyMembers)
      .where(eq(agencyMembers.agencyId, agencyId));

    const memberIds = members.map((m) => m.userId);
    if (memberIds.length === 0) {
      return NextResponse.json({ links: [] });
    }

    // Get all pinned links for these members (agency-created links)
    const pinnedLinks = await db
      .select({
        id: links.id,
        title: links.title,
        url: links.url,
        isActive: links.isActive,
        isPinned: links.isPinned,
        userId: links.userId,
        createdAt: links.createdAt,
        scheduledStart: links.scheduledStart,
        scheduledEnd: links.scheduledEnd,
      })
      .from(links)
      .where(and(
        inArray(links.userId, memberIds),
        eq(links.isPinned, true)
      ));

    // Group by title+url to show as "campaigns"
    const campaignMap = new Map<string, {
      title: string;
      url: string;
      isActive: boolean;
      scheduledStart: Date | null;
      scheduledEnd: Date | null;
      createdAt: Date;
      linkIds: string[];
      memberCount: number;
    }>();

    for (const link of pinnedLinks) {
      const key = `${link.title}|||${link.url}`;
      const existing = campaignMap.get(key);
      if (existing) {
        existing.linkIds.push(link.id);
        existing.memberCount++;
      } else {
        campaignMap.set(key, {
          title: link.title,
          url: link.url,
          isActive: link.isActive ?? true,
          scheduledStart: link.scheduledStart,
          scheduledEnd: link.scheduledEnd,
          createdAt: link.createdAt,
          linkIds: [link.id],
          memberCount: 1,
        });
      }
    }

    const campaigns = Array.from(campaignMap.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    return NextResponse.json({ campaigns });
  } catch (error) {
    console.error("Error fetching bulk links:", error);
    return NextResponse.json(
      { error: "Bir sorun oluştu." },
      { status: 500 }
    );
  }
}

// PATCH - Update a bulk link campaign (all matching pinned links)
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: agencyId } = await params;
    const { userId: clerkId } = await auth();
    if (!clerkId)
      return NextResponse.json({ error: "Oturum bulunamadı." }, { status: 401 });

    const [user] = await db.select().from(users).where(eq(users.clerkId, clerkId));
    if (!user)
      return NextResponse.json({ error: "Hesap bulunamadı." }, { status: 404 });

    const [membership] = await db
      .select()
      .from(agencyMembers)
      .where(and(eq(agencyMembers.agencyId, agencyId), eq(agencyMembers.userId, user.id)));

    if (!membership || membership.role === "member") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await request.json();
    const linkIds: string[] = body.linkIds;
    if (!linkIds || linkIds.length === 0) {
      return NextResponse.json({ error: "linkIds gerekli." }, { status: 400 });
    }

    // Verify these links belong to agency members and are pinned
    const members = await db
      .select({ userId: agencyMembers.userId })
      .from(agencyMembers)
      .where(eq(agencyMembers.agencyId, agencyId));
    const memberIdSet = new Set(members.map((m) => m.userId));

    const targetLinks = await db
      .select()
      .from(links)
      .where(and(
        inArray(links.id, linkIds),
        eq(links.isPinned, true)
      ));

    const validLinkIds = targetLinks
      .filter((l) => memberIdSet.has(l.userId))
      .map((l) => l.id);

    if (validLinkIds.length === 0) {
      return NextResponse.json({ error: "Güncellenecek link bulunamadı." }, { status: 404 });
    }

    // Build update object from allowed fields
    const updateData: Record<string, unknown> = {};
    if (body.title !== undefined) updateData.title = body.title;
    if (body.url !== undefined) updateData.url = ensureProtocol(body.url);
    if (body.isActive !== undefined) updateData.isActive = body.isActive;
    if (body.scheduledStart !== undefined)
      updateData.scheduledStart = body.scheduledStart ? new Date(body.scheduledStart) : null;
    if (body.scheduledEnd !== undefined)
      updateData.scheduledEnd = body.scheduledEnd ? new Date(body.scheduledEnd) : null;

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json({ error: "Güncellenecek alan bulunamadı." }, { status: 400 });
    }

    await db.update(links).set(updateData).where(inArray(links.id, validLinkIds));

    // Revalidate affected members
    const affectedUserIds = [...new Set(targetLinks.filter((l) => memberIdSet.has(l.userId)).map((l) => l.userId))];
    for (const uid of affectedUserIds) {
      const [memberUser] = await db.select({ username: users.username }).from(users).where(eq(users.id, uid));
      if (memberUser) {
        revalidatePath(`/${memberUser.username}`);
        revalidatePath(`/dashboard/${memberUser.username}`);
      }
    }

    return NextResponse.json({
      success: true,
      updatedCount: validLinkIds.length,
    });
  } catch (error) {
    console.error("Error updating bulk links:", error);
    return NextResponse.json(
      { error: "Bir sorun oluştu." },
      { status: 500 }
    );
  }
}

// DELETE - Remove a bulk link campaign (all matching pinned links)
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: agencyId } = await params;
    const { userId: clerkId } = await auth();
    if (!clerkId)
      return NextResponse.json({ error: "Oturum bulunamadı." }, { status: 401 });

    const [user] = await db.select().from(users).where(eq(users.clerkId, clerkId));
    if (!user)
      return NextResponse.json({ error: "Hesap bulunamadı." }, { status: 404 });

    const [membership] = await db
      .select()
      .from(agencyMembers)
      .where(and(eq(agencyMembers.agencyId, agencyId), eq(agencyMembers.userId, user.id)));

    if (!membership || membership.role === "member") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await request.json();
    const linkIds: string[] = body.linkIds;
    if (!linkIds || linkIds.length === 0) {
      return NextResponse.json({ error: "linkIds gerekli." }, { status: 400 });
    }

    // Verify these links belong to agency members and are pinned
    const members = await db
      .select({ userId: agencyMembers.userId })
      .from(agencyMembers)
      .where(eq(agencyMembers.agencyId, agencyId));
    const memberIdSet = new Set(members.map((m) => m.userId));

    const targetLinks = await db
      .select()
      .from(links)
      .where(and(
        inArray(links.id, linkIds),
        eq(links.isPinned, true)
      ));

    const validLinkIds = targetLinks
      .filter((l) => memberIdSet.has(l.userId))
      .map((l) => l.id);

    if (validLinkIds.length === 0) {
      return NextResponse.json({ error: "Silinecek link bulunamadı." }, { status: 404 });
    }

    // Delete from pageLinks first, then links
    await db.delete(pageLinks).where(inArray(pageLinks.linkId, validLinkIds));
    await db.delete(links).where(inArray(links.id, validLinkIds));

    // Revalidate affected members
    const affectedUserIds = [...new Set(targetLinks.filter((l) => memberIdSet.has(l.userId)).map((l) => l.userId))];
    for (const uid of affectedUserIds) {
      const [memberUser] = await db.select({ username: users.username }).from(users).where(eq(users.id, uid));
      if (memberUser) {
        revalidatePath(`/${memberUser.username}`);
        revalidatePath(`/dashboard/${memberUser.username}`);
      }
    }

    return NextResponse.json({
      success: true,
      deletedCount: validLinkIds.length,
    });
  } catch (error) {
    console.error("Error deleting bulk links:", error);
    return NextResponse.json(
      { error: "Bir sorun oluştu." },
      { status: 500 }
    );
  }
}
