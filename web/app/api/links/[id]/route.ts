import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { users, links } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
import { PLAN_LIMITS, getEffectivePlan, type PlanType } from "@/lib/plan-limits";

/** Ensure URL has a protocol prefix so it doesn't become a relative path on redirect */
function ensureProtocol(url: string): string {
  const trimmed = url.trim();
  if (!trimmed || trimmed === "#") return trimmed;
  if (/^[a-z][a-z0-9+.-]*:/i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

async function getUser(clerkId: string) {
  const [user] = await db.select().from(users).where(eq(users.clerkId, clerkId));
  return user ?? null;
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) return NextResponse.json({ error: "Oturum bulunamadı. Sayfayı yenileyip tekrar dene." }, { status: 401 });

    const user = await getUser(clerkId);
    if (!user) return NextResponse.json({ error: "Hesap bulunamadı." }, { status: 404 });

    const { id } = await params;
    const body = await request.json();

    // Plan-gate scheduled links
    const userPlan = getEffectivePlan((user.plan as PlanType) ?? "free", user.trialEndsAt);
    if ((body.scheduledStart || body.scheduledEnd) && !PLAN_LIMITS[userPlan].scheduledLinks) {
      return NextResponse.json(
        { error: "Zamanlı linkler için planınızı yükseltmeniz gerekiyor." },
        { status: 403 }
      );
    }

    const updateData: Record<string, unknown> = { updatedAt: new Date() };
    if (body.title !== undefined) updateData.title = body.title;
    if (body.url !== undefined) updateData.url = ensureProtocol(body.url);
    if (body.type !== undefined) updateData.type = body.type;
    if (body.isActive !== undefined) updateData.isActive = body.isActive;
    if (body.position !== undefined) updateData.position = body.position;
    if (body.thumbnailUrl !== undefined) updateData.thumbnailUrl = body.thumbnailUrl;
    if (body.scheduledStart !== undefined) updateData.scheduledStart = body.scheduledStart ? new Date(body.scheduledStart) : null;
    if (body.scheduledEnd !== undefined) updateData.scheduledEnd = body.scheduledEnd ? new Date(body.scheduledEnd) : null;
    if (body.metadata !== undefined) updateData.metadata = body.metadata;

    const [updated] = await db
      .update(links)
      .set(updateData)
      .where(and(eq(links.id, id), eq(links.userId, user.id)))
      .returning();

    if (!updated) return NextResponse.json({ error: "Link bulunamadı." }, { status: 404 });

    revalidatePath("/dashboard");
    revalidatePath("/dashboard/preview");
    revalidatePath(`/${user.username}`);
    return NextResponse.json({ link: updated });
  } catch (error) {
    console.error("Error updating link:", error);
    return NextResponse.json({ error: "Link kaydedilirken bir sorun oluştu. Lütfen tekrar dene." }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) return NextResponse.json({ error: "Oturum bulunamadı. Sayfayı yenileyip tekrar dene." }, { status: 401 });

    const user = await getUser(clerkId);
    if (!user) return NextResponse.json({ error: "Hesap bulunamadı." }, { status: 404 });

    const { id } = await params;

    const [deleted] = await db
      .delete(links)
      .where(and(eq(links.id, id), eq(links.userId, user.id)))
      .returning();

    if (!deleted) return NextResponse.json({ error: "Link bulunamadı." }, { status: 404 });

    revalidatePath("/dashboard");
    revalidatePath("/dashboard/preview");
    revalidatePath(`/${user.username}`);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting link:", error);
    return NextResponse.json({ error: "Link silinirken bir sorun oluştu." }, { status: 500 });
  }
}
