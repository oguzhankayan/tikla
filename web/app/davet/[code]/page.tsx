import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { referralCodes, users } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { DavetPageClient } from "./davet-page-client";
import { InAppBanner } from "@/components/deep-link/in-app-banner";

export const metadata: Metadata = {
  title: "Davet Kodu",
  description: "Tıkla davet koduyla özel avantajlardan yararlan. Hemen ücretsiz hesabını oluştur.",
  robots: { index: false, follow: false },
};

interface Props {
  params: Promise<{ code: string }>;
}

export default async function DavetPage({ params }: Props) {
  const { code } = await params;

  const [refCode] = await db
    .select()
    .from(referralCodes)
    .where(eq(referralCodes.code, code));

  if (!refCode || !refCode.userId) {
    redirect("/");
  }

  const [user] = await db
    .select({ displayName: users.displayName, avatarUrl: users.avatarUrl, username: users.username })
    .from(users)
    .where(eq(users.id, refCode.userId));

  if (!user) {
    redirect("/");
  }

  return (
    <>
      <InAppBanner />
      <DavetPageClient
        displayName={user.displayName || user.username}
        avatarUrl={user.avatarUrl}
        code={code}
      />
    </>
  );
}
