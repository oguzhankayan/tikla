import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { users, agencyInvites, agencies } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

// GET - List pending invites for the current user (by email)
export async function GET() {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId)
      return NextResponse.json({ error: "Oturum bulunamadı." }, { status: 401 });

    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.clerkId, clerkId));
    if (!user)
      return NextResponse.json({ error: "Hesap bulunamadı." }, { status: 404 });

    // Find all invites sent to this user's email
    const allInvites = await db
      .select({
        id: agencyInvites.id,
        agencyId: agencyInvites.agencyId,
        role: agencyInvites.role,
        expiresAt: agencyInvites.expiresAt,
        createdAt: agencyInvites.createdAt,
        agencyName: agencies.name,
        agencyLogo: agencies.logoUrl,
      })
      .from(agencyInvites)
      .innerJoin(agencies, eq(agencies.id, agencyInvites.agencyId))
      .where(eq(agencyInvites.email, user.email));

    // Filter out expired
    const now = new Date();
    const pending = allInvites.filter(
      (inv) => new Date(inv.expiresAt) > now
    );

    return NextResponse.json({ invites: pending });
  } catch (error) {
    console.error("Error fetching pending invites:", error);
    return NextResponse.json(
      { error: "Bir sorun oluştu. Lütfen tekrar dene." },
      { status: 500 }
    );
  }
}
