import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { users, pages } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { checkRateLimit, strictRatelimit } from "@/lib/rate-limit";
import { validateUsername } from "@/lib/reserved-usernames";

export async function GET(request: NextRequest) {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) return NextResponse.json({ available: false, error: "Oturumun sona ermiş. Sayfayı yenile." }, { status: 401 });

    // Rate limit username checks
    const limited = await checkRateLimit(strictRatelimit, `username-check:${clerkId}`);
    if (limited) return limited;

    const username = request.nextUrl.searchParams.get("username")?.toLowerCase().trim();
    if (!username) {
      return NextResponse.json({ available: false, error: "Kullanıcı adı gerekli" });
    }

    const validation = validateUsername(username);
    if (!validation.valid) {
      return NextResponse.json({ available: false, error: validation.error });
    }

    // Check current user — their own username is always "available"
    const [currentUser] = await db.select().from(users).where(eq(users.clerkId, clerkId));
    if (currentUser?.username === username) {
      return NextResponse.json({ available: true });
    }

    const [existing] = await db.select({ id: users.id }).from(users).where(eq(users.username, username));

    // Also check if a page slug already uses this name
    const [existingPage] = await db.select({ id: pages.id }).from(pages).where(eq(pages.slug, username));

    // Constant-time delay to prevent timing-based username enumeration
    await new Promise((r) => setTimeout(r, 100));

    return NextResponse.json({ available: !existing && !existingPage });
  } catch (error) {
    console.error("Error checking username:", error);
    return NextResponse.json({ available: false, error: "Kontrol edilemedi, tekrar dene." }, { status: 500 });
  }
}
