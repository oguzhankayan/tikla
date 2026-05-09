import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { users, agencyMembers, links, clickAggregates } from "@/lib/db/schema";
import { eq, and, desc, sql, inArray } from "drizzle-orm";

// GET - Combined analytics for all agency members
export async function GET(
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

    // Check membership
    const [membership] = await db
      .select()
      .from(agencyMembers)
      .where(
        and(
          eq(agencyMembers.agencyId, agencyId),
          eq(agencyMembers.userId, user.id)
        )
      );

    if (!membership) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Get all members
    const members = await db
      .select({
        userId: agencyMembers.userId,
        role: agencyMembers.role,
        username: users.username,
        displayName: users.displayName,
        avatarUrl: users.avatarUrl,
        email: users.email,
      })
      .from(agencyMembers)
      .innerJoin(users, eq(agencyMembers.userId, users.id))
      .where(eq(agencyMembers.agencyId, agencyId));

    const memberIds = members.map((m) => m.userId);

    // Parse days param
    const { searchParams } = new URL(request.url);
    const days = Math.min(
      Math.max(parseInt(searchParams.get("days") || "7", 10) || 7, 1),
      365
    );

    const sinceDate = new Date();
    sinceDate.setDate(sinceDate.getDate() - days);

    // Get all links for all members
    const allLinks = memberIds.length > 0
      ? await db
          .select({
            id: links.id,
            title: links.title,
            url: links.url,
            clickCount: links.clickCount,
            userId: links.userId,
          })
          .from(links)
          .where(inArray(links.userId, memberIds))
      : [];

    // Get aggregated analytics for all members
    const aggregates = memberIds.length > 0
      ? await db
          .select({
            userId: clickAggregates.userId,
            date: clickAggregates.date,
            clicks: clickAggregates.clicks,
            uniqueClicks: clickAggregates.uniqueClicks,
          })
          .from(clickAggregates)
          .where(
            and(
              inArray(clickAggregates.userId, memberIds),
              sql`${clickAggregates.date} >= ${sinceDate}`
            )
          )
          .orderBy(desc(clickAggregates.date))
      : [];

    // Per-member stats
    const memberStats = members.map((member) => {
      const memberLinks = allLinks.filter((l) => l.userId === member.userId);
      const memberAggregates = aggregates.filter(
        (a) => a.userId === member.userId
      );
      const totalClicks = memberAggregates.reduce(
        (sum, a) => sum + (a.clicks || 0),
        0
      );
      const totalLinksCount = memberLinks.length;
      const allTimeClicks = memberLinks.reduce(
        (sum, l) => sum + (l.clickCount || 0),
        0
      );

      return {
        userId: member.userId,
        username: member.username,
        displayName: member.displayName,
        avatarUrl: member.avatarUrl,
        role: member.role,
        linkCount: totalLinksCount,
        clicksInPeriod: totalClicks,
        allTimeClicks,
      };
    });

    // Combined totals
    const totalClicks = aggregates.reduce(
      (sum, a) => sum + (a.clicks || 0),
      0
    );
    const totalLinks = allLinks.length;
    const totalAllTimeClicks = allLinks.reduce(
      (sum, l) => sum + (l.clickCount || 0),
      0
    );

    return NextResponse.json({
      days,
      totalClicks,
      totalLinks,
      totalAllTimeClicks,
      memberCount: members.length,
      members: memberStats,
      daily: aggregates,
    });
  } catch (error) {
    console.error("Error fetching agency analytics:", error);
    return NextResponse.json(
      { error: "Ajans işlemi sırasında bir sorun oluştu. Lütfen tekrar dene." },
      { status: 500 }
    );
  }
}
