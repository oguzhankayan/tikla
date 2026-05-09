import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, unauthorizedResponse } from "@/lib/admin";
import { db } from "@/lib/db";
import { users, profiles, links, subscriptions } from "@/lib/db/schema";
import { eq, count } from "drizzle-orm";

interface RouteContext {
  params: Promise<{ id: string }>;
}

// GET /api/admin/users/[id] — user detail
export async function GET(_req: NextRequest, ctx: RouteContext) {
  const admin = await requireAdmin();
  if (!admin) return unauthorizedResponse();

  const { id } = await ctx.params;

  const [user] = await db.select().from(users).where(eq(users.id, id));
  if (!user) {
    return NextResponse.json({ error: "Hesap bulunamadı." }, { status: 404 });
  }

  const [profile] = await db
    .select()
    .from(profiles)
    .where(eq(profiles.userId, id));

  const [linkCount] = await db
    .select({ value: count() })
    .from(links)
    .where(eq(links.userId, id));

  const [subscription] = await db
    .select()
    .from(subscriptions)
    .where(eq(subscriptions.userId, id));

  return NextResponse.json({
    user,
    profile: profile ?? null,
    linkCount: linkCount?.value ?? 0,
    subscription: subscription ?? null,
  });
}

// PATCH /api/admin/users/[id] — update plan or user fields
export async function PATCH(req: NextRequest, ctx: RouteContext) {
  const admin = await requireAdmin();
  if (!admin) return unauthorizedResponse();

  const { id } = await ctx.params;
  const body = await req.json();

  const allowedFields: Record<string, boolean> = {
    plan: true,
    displayName: true,
    bio: true,
    customDomain: true,
  };

  const updates: Record<string, unknown> = { updatedAt: new Date() };
  for (const [key, value] of Object.entries(body)) {
    if (allowedFields[key]) {
      updates[key] = value;
    }
  }

  const [updated] = await db
    .update(users)
    .set(updates)
    .where(eq(users.id, id))
    .returning();

  if (!updated) {
    return NextResponse.json({ error: "Hesap bulunamadı." }, { status: 404 });
  }

  return NextResponse.json({ user: updated });
}

// DELETE /api/admin/users/[id] — delete user
export async function DELETE(_req: NextRequest, ctx: RouteContext) {
  const admin = await requireAdmin();
  if (!admin) return unauthorizedResponse();

  const { id } = await ctx.params;

  const [deleted] = await db
    .delete(users)
    .where(eq(users.id, id))
    .returning({ id: users.id });

  if (!deleted) {
    return NextResponse.json({ error: "Hesap bulunamadı." }, { status: 404 });
  }

  return NextResponse.json({ success: true });
}
