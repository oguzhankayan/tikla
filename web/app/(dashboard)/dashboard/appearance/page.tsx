import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { pages } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";

/**
 * /dashboard/appearance now redirects to the main page editor.
 * All appearance customization is per-page via /dashboard/[slug].
 */
export default async function AppearancePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in");

  // Find the user's main page
  const [mainPage] = await db
    .select()
    .from(pages)
    .where(and(eq(pages.userId, user.id), eq(pages.isMain, true)));

  if (mainPage) {
    redirect(`/dashboard/${mainPage.slug}`);
  }

  // Fallback: redirect to my-tiklam to create a page
  redirect("/dashboard/my-tiklam");
}
