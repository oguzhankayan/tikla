import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { users, referrals, referralCodes, pages, links, pageLinks } from "@/lib/db/schema";
import { eq, desc, and, sql } from "drizzle-orm";
import { validateUsername } from "@/lib/reserved-usernames";
import { sendEmail, referralSuccessEmail } from "@/lib/emails";

export async function POST(request: NextRequest) {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) return NextResponse.json({ error: "Oturum bulunamadı. Sayfayı yenileyip tekrar dene." }, { status: 401 });

    const [user] = await db.select().from(users).where(eq(users.clerkId, clerkId));
    if (!user) return NextResponse.json({ error: "Hesap bulunamadı. Sayfayı yenileyip tekrar dene." }, { status: 404 });

    const body = await request.json();

    const updateData: Record<string, unknown> = {
      onboardingCompleted: true,
      updatedAt: new Date(),
    };

    if (body.username) {
      const username = body.username.toLowerCase().trim();
      const validation = validateUsername(username);
      if (!validation.valid) {
        return NextResponse.json({ error: validation.error }, { status: 400 });
      }
      updateData.username = username;

      // Check username uniqueness before update
      const [existing] = await db.select({ id: users.id }).from(users).where(eq(users.username, username));
      if (existing && existing.id !== user.id) {
        return NextResponse.json({ error: "Bu kullanıcı adı zaten kullanılıyor" }, { status: 409 });
      }

      // Check username doesn't conflict with an existing page slug
      const [existingPage] = await db.select({ id: pages.id }).from(pages).where(eq(pages.slug, username));
      if (existingPage) {
        return NextResponse.json({ error: "Bu kullanıcı adı zaten kullanılıyor" }, { status: 409 });
      }
    }
    if (body.displayName !== undefined) updateData.displayName = body.displayName;
    if (body.bio !== undefined) updateData.bio = body.bio;
    if (body.avatarUrl !== undefined) updateData.avatarUrl = body.avatarUrl;

    let updated;
    try {
      [updated] = await db
        .update(users)
        .set(updateData)
        .where(eq(users.id, user.id))
        .returning();
    } catch (err: unknown) {
      if (err && typeof err === "object" && "code" in err && (err as { code: string }).code === "23505") {
        return NextResponse.json({ error: "Bu kullanıcı adı zaten kullanılıyor" }, { status: 409 });
      }
      throw err;
    }

    // Handle ref conversion (watermark referral)
    if (body.ref) {
      const refSlug = String(body.ref);
      // Prevent self-referral
      if (refSlug === user.username) {
        // silently skip - don't error, just don't process
      } else {
        const [latestReferral] = await db
          .select()
          .from(referrals)
          .where(and(eq(referrals.referrerSlug, refSlug), eq(referrals.converted, false)))
          .orderBy(desc(referrals.createdAt))
          .limit(1);

        if (latestReferral) {
          await db
            .update(referrals)
            .set({
              converted: true,
              convertedUserId: user.id,
              convertedAt: new Date(),
            })
            .where(eq(referrals.id, latestReferral.id))
            .catch(() => {});
        }
      }
    }

    // Handle invite conversion (referral code) - store referrer info on user
    if (body.invite) {
      const inviteCode = String(body.invite);
      const [refCode] = await db
        .select()
        .from(referralCodes)
        .where(eq(referralCodes.code, inviteCode));

      if (refCode && user.plan === "free") {
        // Track sign-up via referral (reward granted when user starts paid trial)
        await db
          .update(referralCodes)
          .set({
            uses: sql`${referralCodes.uses} + 1`,
          })
          .where(eq(referralCodes.id, refCode.id))
          .catch(() => {});

        // Store referrer info on user for later reward (when they start trial)
        await db
          .update(users)
          .set({ referredByCode: refCode.code })
          .where(eq(users.id, user.id))
          .catch(() => {});

        // Send referral sign-up notification to referrer (fire-and-forget)
        if (refCode.userId) {
          const [referrer] = await db
            .select()
            .from(users)
            .where(eq(users.id, refCode.userId));
          if (referrer) {
            const referredName = user.displayName || user.username;
            sendEmail({
              to: referrer.email,
              subject: `${referredName} senin linkinle kat\u0131ld\u0131 \u{1F389}`,
              html: referralSuccessEmail({
                firstName: referrer.displayName || referrer.username,
                referredName,
                totalReferrals: (refCode.uses || 0) + 1,
                referralCode: refCode.code,
              }),
              userId: referrer.id,
            }).catch(console.error);
          }
        }
      }
    }

    // Generate referral code for new user
    if (!user.onboardingCompleted) {
      // Create default main page for the user
      if (body.username) {
        const username = body.username.toLowerCase().trim();
        const pageValues: Record<string, unknown> = {
          userId: user.id,
          title: body.displayName || username,
          slug: username,
          displayName: body.displayName || null,
          bio: body.bio || null,
          avatarUrl: body.avatarUrl || null,
          isMain: true,
          isActive: true,
        };

        // Apply AI theme if provided
        if (body.aiTheme?.themeId) {
          pageValues.themeId = body.aiTheme.themeId;
          if (body.aiTheme.fontFamily) pageValues.fontFamily = body.aiTheme.fontFamily;
        }

        // Apply AI social icons if provided
        if (body.aiSocialIcons && Array.isArray(body.aiSocialIcons) && body.aiSocialIcons.length > 0) {
          pageValues.socialIcons = body.aiSocialIcons;
        }

        const [createdPage] = await db
          .insert(pages)
          .values(pageValues as typeof pages.$inferInsert)
          .onConflictDoNothing()
          .returning();

        // Create AI-generated links if provided
        if (createdPage && body.aiLinks && Array.isArray(body.aiLinks) && body.aiLinks.length > 0) {
          for (let i = 0; i < body.aiLinks.length; i++) {
            const aiLink = body.aiLinks[i];
            if (!aiLink.title || !aiLink.url) continue;
            try {
              const [createdLink] = await db
                .insert(links)
                .values({
                  userId: user.id,
                  title: aiLink.title,
                  url: aiLink.url,
                  position: i,
                  type: "link",
                  metadata: aiLink.size ? { size: aiLink.size } : undefined,
                })
                .returning();
              if (createdLink) {
                await db
                  .insert(pageLinks)
                  .values({
                    pageId: createdPage.id,
                    linkId: createdLink.id,
                    position: i,
                  })
                  .onConflictDoNothing();
              }
            } catch {
              // Skip individual link creation failures
            }
          }
        }
      }

      const existingCode = await db
        .select()
        .from(referralCodes)
        .where(eq(referralCodes.userId, user.id));

      if (existingCode.length === 0) {
        let retries = 3;
        while (retries > 0) {
          const code = `tikla-${generateRandomCode(6)}`;
          const [inserted] = await db
            .insert(referralCodes)
            .values({ userId: user.id, code })
            .onConflictDoNothing()
            .returning();
          if (inserted) break;
          retries--;
        }
      }
    }

    return NextResponse.json({ user: updated });
  } catch (error) {
    console.error("Error completing onboarding:", error);
    return NextResponse.json({ error: "Bir sorun oluştu. Lütfen tekrar dene." }, { status: 500 });
  }
}

function generateRandomCode(length: number): string {
  const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
  const bytes = crypto.getRandomValues(new Uint8Array(length));
  return Array.from(bytes, (b) => chars[b % chars.length]).join("");
}
