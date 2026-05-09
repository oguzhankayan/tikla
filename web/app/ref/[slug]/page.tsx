import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { db } from "@/lib/db";
import { users, referrals } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { RefPageClient } from "./ref-page-client";
import { InAppBanner } from "@/components/deep-link/in-app-banner";

export const metadata: Metadata = {
  title: "Davet",
  description: "Tıkla'ya davet edildin! Hemen ücretsiz hesabını oluştur ve bio linkini kur.",
  robots: { index: false, follow: false },
};

interface Props {
  params: Promise<{ slug: string }>;
}

export default async function RefPage({ params }: Props) {
  const { slug } = await params;

  const [user] = await db
    .select({ id: users.id, displayName: users.displayName, avatarUrl: users.avatarUrl, username: users.username })
    .from(users)
    .where(eq(users.username, slug));

  if (!user) {
    redirect("/");
  }

  // Record referral visit
  const headersList = await headers();
  const visitorIp = headersList.get("x-forwarded-for")?.split(",")[0] || null;
  const visitorUa = headersList.get("user-agent") || null;

  await db.insert(referrals).values({
    referrerUserId: user.id,
    referrerSlug: slug,
    visitorIp,
    visitorUa,
  }).catch(() => {});

  return (
    <>
      <InAppBanner />
      <RefPageClient
        displayName={user.displayName || user.username}
        avatarUrl={user.avatarUrl}
        slug={slug}
      />
    </>
  );
}
