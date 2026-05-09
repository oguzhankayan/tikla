import { auth, currentUser } from "@clerk/nextjs/server";
import { db } from "./db";
import { users, profiles } from "./db/schema";
import { eq } from "drizzle-orm";

export async function getCurrentUser() {
  try {
    const { userId } = await auth();
    if (!userId) return null;

    const [existing] = await db.select().from(users).where(eq(users.clerkId, userId));
    if (existing) return existing;

    // User authenticated via Clerk but not yet in DB (webhook delay or env migration).
    // Auto-provision from Clerk profile.
    const clerkUser = await currentUser();
    if (!clerkUser) return null;

    const email =
      clerkUser.emailAddresses?.[0]?.emailAddress ?? `${userId}@placeholder.local`;
    const username =
      clerkUser.username ??
      email.split("@")[0].replace(/[^a-z0-9]/gi, "") ??
      userId.slice(0, 12);

    try {
      // Check if a user with the same email already exists (e.g. migrated from dev to prod).
      // If so, update their clerkId to the new one and return them.
      const [existingByEmail] = await db
        .select()
        .from(users)
        .where(eq(users.email, email));

      if (existingByEmail) {
        const [updated] = await db
          .update(users)
          .set({
            clerkId: userId,
            avatarUrl: clerkUser.imageUrl ?? existingByEmail.avatarUrl,
            updatedAt: new Date(),
          })
          .where(eq(users.id, existingByEmail.id))
          .returning();
        return updated ?? existingByEmail;
      }

      // Try inserting with the username, if conflict add random suffix
      let created;
      for (let attempt = 0; attempt < 3; attempt++) {
        const tryUsername = attempt === 0 ? username : `${username}${Math.random().toString(36).slice(2, 6)}`;
        const [result] = await db
          .insert(users)
          .values({
            clerkId: userId,
            email,
            username: tryUsername,
            displayName: [clerkUser.firstName, clerkUser.lastName]
              .filter(Boolean)
              .join(" ") || null,
            avatarUrl: clerkUser.imageUrl ?? null,
          })
          .onConflictDoNothing()
          .returning();
        if (result) {
          created = result;
          break;
        }
      }

      if (created) {
        // Also create a default profile with Rise theme
        await db
          .insert(profiles)
          .values({
            userId: created.id,
            themeId: "rise",
            backgroundColor: "#18032b",
            wallpaperStyle: "gradient",
            gradientStartColor: "#18032b",
            gradientEndColor: "#4a0e3a",
            buttonStyle: "rounded",
            buttonShape: "rounded",
            buttonColor: "#e11d6d",
            buttonTextColor: "#ffffff",
            textColor: "#f0abfc",
            titleColor: "#ffffff",
            fontFamily: "Montserrat",
          })
          .onConflictDoNothing()
          .catch(() => {});
        return created;
      }

      // Race condition: another request created it
      const [retry] = await db
        .select()
        .from(users)
        .where(eq(users.clerkId, userId));
      return retry ?? null;
    } catch {
      // Conflict or table issue — try re-fetch
      try {
        const [retry] = await db
          .select()
          .from(users)
          .where(eq(users.clerkId, userId));
        return retry ?? null;
      } catch {
        return null;
      }
    }
  } catch (e) {
    console.error("getCurrentUser error:", e);
    return null;
  }
}

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) throw new Error("Unauthorized");
  return user;
}

export async function getClerkUser() {
  return currentUser();
}
