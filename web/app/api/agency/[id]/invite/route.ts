import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import {
  users,
  agencies,
  agencyMembers,
  agencyInvites,
} from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
import { z } from "zod";
import crypto from "crypto";
import { getEffectivePlan } from "@/lib/plan-limits";
import {
  sendEmail,
  agencyInviteEmail,
  agencyInviteNewUserEmail,
} from "@/lib/emails";

const inviteSchema = z.object({
  email: z.string().email(),
  role: z.enum(["admin", "member"]).default("member"),
});

// POST - Send invite to join agency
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

    // Check user is owner or admin of this agency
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
    const parsed = inviteSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    // Check if user is already a member
    const [existingUser] = await db
      .select()
      .from(users)
      .where(eq(users.email, parsed.data.email));

    if (existingUser) {
      const [existingMember] = await db
        .select()
        .from(agencyMembers)
        .where(
          and(
            eq(agencyMembers.agencyId, agencyId),
            eq(agencyMembers.userId, existingUser.id)
          )
        );

      if (existingMember) {
        return NextResponse.json(
          { error: "Bu kullanıcı zaten ajansın üyesi." },
          { status: 409 }
        );
      }

      // Check if existing user has at least Pro plan to join an agency
      const inviteePlan = getEffectivePlan(existingUser.plan, existingUser.trialEndsAt);
      if (inviteePlan === "free" || inviteePlan === "starter") {
        return NextResponse.json(
          { error: "Kullanıcının ajansa davet edilebilmesi için minimum Pro veya İşletme planına sahip olması gerekmektedir." },
          { status: 403 }
        );
      }
    }

    // Fetch agency name for the email
    const [agency] = await db
      .select({ name: agencies.name })
      .from(agencies)
      .where(eq(agencies.id, agencyId));

    // Generate invite token
    const token = crypto.randomBytes(32).toString("hex");
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // 7 day expiry

    const [invite] = await db
      .insert(agencyInvites)
      .values({
        agencyId,
        email: parsed.data.email,
        role: parsed.data.role,
        token,
        expiresAt,
      })
      .returning();

    // Send invitation email (fire-and-forget)
    const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://tikla.to";
    const inviterName = user.displayName || user.username || "Bir kullanıcı";

    if (existingUser) {
      // User is registered — send "you've been invited" email
      sendEmail({
        to: parsed.data.email,
        subject: `${agency?.name ?? "Bir ajans"} seni davet etti!`,
        html: agencyInviteEmail({
          firstName: existingUser.displayName || existingUser.username || "",
          agencyName: agency?.name ?? "Ajans",
          inviterName,
          role: parsed.data.role,
          dashboardUrl: `${APP_URL}/dashboard/agency`,
        }),
        userId: existingUser.id,
      }).catch(console.error);
    } else {
      // User is NOT registered — send sign-up invitation email
      sendEmail({
        to: parsed.data.email,
        subject: `${inviterName} seni Tıkla'ya davet etti!`,
        html: agencyInviteNewUserEmail({
          agencyName: agency?.name ?? "Ajans",
          inviterName,
          role: parsed.data.role,
          signUpUrl: `${APP_URL}/sign-up`,
        }),
      }).catch(console.error);
    }

    return NextResponse.json({ invite }, { status: 201 });
  } catch (error) {
    console.error("Error creating invite:", error);
    return NextResponse.json(
      { error: "Ajans işlemi sırasında bir sorun oluştu. Lütfen tekrar dene." },
      { status: 500 }
    );
  }
}

// DELETE - Cancel/revoke a sent invite
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: agencyId } = await params;
    const { userId: clerkId } = await auth();
    if (!clerkId)
      return NextResponse.json({ error: "Oturum bulunamadı." }, { status: 401 });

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

    const { inviteId } = await request.json();
    if (!inviteId) {
      return NextResponse.json({ error: "inviteId gerekli." }, { status: 400 });
    }

    // Delete the invite (must belong to this agency)
    const deleted = await db
      .delete(agencyInvites)
      .where(
        and(
          eq(agencyInvites.id, inviteId),
          eq(agencyInvites.agencyId, agencyId)
        )
      )
      .returning();

    if (deleted.length === 0) {
      return NextResponse.json({ error: "Davet bulunamadı." }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting invite:", error);
    return NextResponse.json(
      { error: "Davet silinirken bir hata oluştu." },
      { status: 500 }
    );
  }
}

// GET - List pending invites for agency
export async function GET(
  _request: NextRequest,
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

    const invites = await db
      .select()
      .from(agencyInvites)
      .where(eq(agencyInvites.agencyId, agencyId));

    // Filter out expired invites
    const now = new Date();
    const activeInvites = invites.filter(
      (inv) => new Date(inv.expiresAt) > now
    );

    return NextResponse.json({ invites: activeInvites });
  } catch (error) {
    console.error("Error fetching invites:", error);
    return NextResponse.json(
      { error: "Ajans işlemi sırasında bir sorun oluştu. Lütfen tekrar dene." },
      { status: 500 }
    );
  }
}
