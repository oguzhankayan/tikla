import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { pages } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { QrClient } from "./qr-client";

export default async function QrPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in");

  const userPages = await db
    .select({ id: pages.id, title: pages.title, slug: pages.slug, isMain: pages.isMain })
    .from(pages)
    .where(eq(pages.userId, user.id));

  return <QrClient username={user.username} pages={userPages} />;
}
