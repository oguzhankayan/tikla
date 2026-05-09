import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { eq, sql } from "drizzle-orm";

export async function POST(request: NextRequest) {
  const { userId: clerkId } = await auth();
  if (!clerkId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { hint } = await request.json();
  if (!hint || typeof hint !== "string") {
    return NextResponse.json({ error: "hint required" }, { status: 400 });
  }

  await db
    .update(users)
    .set({
      dismissedHints: sql`COALESCE(${users.dismissedHints}, '{}'::jsonb) || jsonb_build_object(${hint}, true)`,
    })
    .where(eq(users.clerkId, clerkId));

  return NextResponse.json({ ok: true });
}
