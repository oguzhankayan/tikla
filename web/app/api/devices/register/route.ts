import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { deviceTokens, users } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";

/**
 * POST /api/devices/register
 * Register a push notification device token for the current user.
 */
export async function POST(request: NextRequest) {
  const { userId: clerkId } = await auth();
  if (!clerkId) {
    return NextResponse.json({ error: "Oturum bulunamadı." }, { status: 401 });
  }

  const [user] = await db.select().from(users).where(eq(users.clerkId, clerkId));
  if (!user) {
    return NextResponse.json({ error: "Hesap bulunamadı." }, { status: 404 });
  }

  const { token, platform = "ios", deviceId } = await request.json();

  if (!token || !deviceId) {
    return NextResponse.json({ error: "token ve deviceId gerekli." }, { status: 400 });
  }

  // Upsert — update token if deviceId already exists for this user
  const [existing] = await db
    .select()
    .from(deviceTokens)
    .where(and(eq(deviceTokens.userId, user.id), eq(deviceTokens.deviceId, deviceId)));

  if (existing) {
    await db
      .update(deviceTokens)
      .set({ token, platform, updatedAt: new Date() })
      .where(eq(deviceTokens.id, existing.id));
  } else {
    await db.insert(deviceTokens).values({
      userId: user.id,
      token,
      platform,
      deviceId,
    });
  }

  return NextResponse.json({ success: true });
}

/**
 * DELETE /api/devices/register
 * Unregister a device token.
 */
export async function DELETE(request: NextRequest) {
  const { userId: clerkId } = await auth();
  if (!clerkId) {
    return NextResponse.json({ error: "Oturum bulunamadı." }, { status: 401 });
  }

  const [user] = await db.select().from(users).where(eq(users.clerkId, clerkId));
  if (!user) {
    return NextResponse.json({ error: "Hesap bulunamadı." }, { status: 404 });
  }

  const { deviceId } = await request.json();

  if (!deviceId) {
    return NextResponse.json({ error: "deviceId gerekli." }, { status: 400 });
  }

  await db
    .delete(deviceTokens)
    .where(and(eq(deviceTokens.userId, user.id), eq(deviceTokens.deviceId, deviceId)));

  return NextResponse.json({ success: true });
}
