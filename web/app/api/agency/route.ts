import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { users, agencies, agencyMembers } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getEffectivePlan } from "@/lib/plan-limits";

const createAgencySchema = z.object({
  name: z.string().min(1).max(100),
});

// GET - List agencies the user belongs to
export async function GET() {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId)
      return NextResponse.json({ error: "Oturum bulunamadı. Sayfayı yenileyip tekrar dene." }, { status: 401 });

    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.clerkId, clerkId));
    if (!user)
      return NextResponse.json({ error: "Hesap bulunamadı." }, { status: 404 });

    // Get all agencies the user is a member of
    const memberships = await db
      .select({
        agency: agencies,
        role: agencyMembers.role,
        joinedAt: agencyMembers.joinedAt,
      })
      .from(agencyMembers)
      .innerJoin(agencies, eq(agencyMembers.agencyId, agencies.id))
      .where(eq(agencyMembers.userId, user.id));

    // For each agency, get member count
    const result = await Promise.all(
      memberships.map(async (m) => {
        const members = await db
          .select({
            id: agencyMembers.id,
            userId: agencyMembers.userId,
            role: agencyMembers.role,
            joinedAt: agencyMembers.joinedAt,
            email: users.email,
            username: users.username,
            displayName: users.displayName,
            avatarUrl: users.avatarUrl,
          })
          .from(agencyMembers)
          .innerJoin(users, eq(agencyMembers.userId, users.id))
          .where(eq(agencyMembers.agencyId, m.agency.id));

        return {
          ...m.agency,
          role: m.role,
          joinedAt: m.joinedAt,
          members,
          memberCount: members.length,
        };
      })
    );

    return NextResponse.json({ agencies: result });
  } catch (error) {
    console.error("Error fetching agencies:", error);
    return NextResponse.json(
      { error: "Ajans işlemi sırasında bir sorun oluştu. Lütfen tekrar dene." },
      { status: 500 }
    );
  }
}

// POST - Create a new agency
export async function POST(request: NextRequest) {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId)
      return NextResponse.json({ error: "Oturum bulunamadı. Sayfayı yenileyip tekrar dene." }, { status: 401 });

    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.clerkId, clerkId));
    if (!user)
      return NextResponse.json({ error: "Hesap bulunamadı." }, { status: 404 });

    // Only Business plan users can create agencies (Pro can join, not create)
    if (getEffectivePlan(user.plan, user.trialEndsAt) !== "business") {
      return NextResponse.json(
        { error: "Ajans oluşturma İşletme planı gerektirir. Pro kullanıcılar ajansa davet ile katılabilir." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const parsed = createAgencySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    // Create agency
    const [agency] = await db
      .insert(agencies)
      .values({
        name: parsed.data.name,
        ownerId: user.id,
      })
      .returning();

    // Add creator as owner member
    await db.insert(agencyMembers).values({
      agencyId: agency.id,
      userId: user.id,
      role: "owner",
    });

    return NextResponse.json({ agency }, { status: 201 });
  } catch (error) {
    console.error("Error creating agency:", error);
    return NextResponse.json(
      { error: "Ajans işlemi sırasında bir sorun oluştu. Lütfen tekrar dene." },
      { status: 500 }
    );
  }
}
