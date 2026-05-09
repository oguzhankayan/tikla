import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { or, ilike, sql, and, ne } from "drizzle-orm";
import { checkRateLimit, apiRatelimit } from "@/lib/rate-limit";

export async function GET(req: NextRequest) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Oturum bulunamadı. Sayfayı yenileyip tekrar dene." }, { status: 401 });
  }

  const limited = await checkRateLimit(apiRatelimit, `search:${userId}`);
  if (limited) return limited;

  const q = req.nextUrl.searchParams.get("q")?.trim();
  if (!q || q.length < 2) {
    return NextResponse.json({ results: [] });
  }

  const pattern = `%${q}%`;

  const results = await db
    .select({
      id: users.id,
      username: users.username,
      displayName: users.displayName,
      bio: users.bio,
      avatarUrl: users.avatarUrl,
      linkCount: sql<number>`(SELECT count(*) FROM links WHERE links.user_id = ${users.id} AND links.is_active = true)`.as("link_count"),
    })
    .from(users)
    .where(
      and(
        ne(users.clerkId, userId),
        or(
          ilike(users.username, pattern),
          ilike(users.displayName, pattern),
          ilike(users.bio, pattern)
        )
      )
    )
    .limit(20);

  return NextResponse.json({ results });
}
