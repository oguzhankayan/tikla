import { NextRequest, NextResponse } from "next/server";
import { auth, clerkClient } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { users, profiles, links, clickAggregates, subscriptions, emailContacts, digitalProducts, deeplinks, pages, supportTickets, referralCodes, digestEmails } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { PLAN_LIMITS, getEffectivePlan, type PlanType } from "@/lib/plan-limits";
import { validateUsername } from "@/lib/reserved-usernames";

export async function PATCH(request: NextRequest) {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) return NextResponse.json({ error: "Oturum bulunamadı. Sayfayı yenileyip tekrar dene." }, { status: 401 });

    const [user] = await db.select().from(users).where(eq(users.clerkId, clerkId));
    if (!user) return NextResponse.json({ error: "Hesap bulunamadı." }, { status: 404 });

    const body = await request.json();

    const updateData: Record<string, unknown> = { updatedAt: new Date() };
    if (body.username !== undefined) {
      const validation = validateUsername(body.username);
      if (!validation.valid) {
        return NextResponse.json({ error: validation.error }, { status: 400 });
      }
      updateData.username = body.username.toLowerCase().trim();
    }
    if (body.displayName !== undefined) updateData.displayName = String(body.displayName).replace(/@/g, "");
    if (body.bio !== undefined) updateData.bio = body.bio;
    if (body.locale !== undefined) updateData.locale = body.locale;
    if (body.digestUnsubscribed !== undefined) updateData.digestUnsubscribed = !!body.digestUnsubscribed;
    if (body.allEmailsUnsubscribed !== undefined) updateData.allEmailsUnsubscribed = !!body.allEmailsUnsubscribed;
    if (body.avatarUrl !== undefined) updateData.avatarUrl = body.avatarUrl;

    // Check username uniqueness before update
    if (updateData.username) {
      const [existing] = await db.select({ id: users.id }).from(users).where(eq(users.username, updateData.username as string));
      if (existing && existing.id !== user.id) {
        return NextResponse.json({ error: "Bu kullanıcı adı zaten kullanılıyor" }, { status: 409 });
      }
    }

    let updated;
    try {
      [updated] = await db
        .update(users)
        .set(updateData)
        .where(eq(users.id, user.id))
        .returning();
    } catch (err: unknown) {
      // Handle unique constraint violation (PostgreSQL error code 23505)
      if (err && typeof err === "object" && "code" in err && (err as { code: string }).code === "23505") {
        return NextResponse.json({ error: "Bu kullanıcı adı zaten kullanılıyor" }, { status: 409 });
      }
      throw err;
    }

    // Update showBranding on profile AND all pages (main + secondary)
    if (body.showBranding !== undefined) {
      const canRemove = PLAN_LIMITS[getEffectivePlan(user.plan as PlanType, user.trialEndsAt)].removeBranding;
      const brandingValue = canRemove ? body.showBranding : true;
      await Promise.all([
        db
          .update(profiles)
          .set({ showBranding: brandingValue })
          .where(eq(profiles.userId, user.id)),
        db
          .update(pages)
          .set({ showBranding: brandingValue })
          .where(eq(pages.userId, user.id)),
      ]);
    }

    // Revalidate profile page so changes are visible immediately
    revalidatePath(`/${updated?.username || user.username}`);
    revalidatePath("/dashboard");
    revalidatePath("/dashboard/settings");

    // If branding changed, also revalidate all secondary page paths
    if (body.showBranding !== undefined) {
      const userPages = await db
        .select({ slug: pages.slug })
        .from(pages)
        .where(eq(pages.userId, user.id));
      for (const p of userPages) {
        revalidatePath(`/${p.slug}`);
      }
    }

    return NextResponse.json({ user: updated });
  } catch (error) {
    console.error("Error updating settings:", error);
    return NextResponse.json({ error: "Ayarlar kaydedilirken bir sorun oluştu. Lütfen tekrar dene." }, { status: 500 });
  }
}

export async function DELETE() {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) return NextResponse.json({ error: "Oturum bulunamadı. Sayfayı yenileyip tekrar dene." }, { status: 401 });

    const [user] = await db.select().from(users).where(eq(users.clerkId, clerkId));
    if (!user) return NextResponse.json({ error: "Hesap bulunamadı." }, { status: 404 });

    // Delete all user data
    await db.delete(deeplinks).where(eq(deeplinks.userId, user.id));
    await db.delete(pages).where(eq(pages.userId, user.id));
    await db.delete(supportTickets).where(eq(supportTickets.userId, user.id));
    await db.delete(referralCodes).where(eq(referralCodes.userId, user.id));
    await db.delete(digestEmails).where(eq(digestEmails.userId, user.id));
    await db.delete(emailContacts).where(eq(emailContacts.userId, user.id));
    await db.delete(digitalProducts).where(eq(digitalProducts.userId, user.id));
    await db.delete(subscriptions).where(eq(subscriptions.userId, user.id));
    await db.delete(clickAggregates).where(eq(clickAggregates.userId, user.id));
    await db.delete(links).where(eq(links.userId, user.id));
    await db.delete(profiles).where(eq(profiles.userId, user.id));
    await db.delete(users).where(eq(users.id, user.id));

    // Delete user from Clerk
    try {
      const clerk = await clerkClient();
      await clerk.users.deleteUser(clerkId);
    } catch (e) {
      console.error("Failed to delete Clerk user:", e);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting account:", error);
    return NextResponse.json({ error: "Ayarlar kaydedilirken bir sorun oluştu. Lütfen tekrar dene." }, { status: 500 });
  }
}
