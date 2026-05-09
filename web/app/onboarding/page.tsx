import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { OnboardingClient } from "./onboarding-client";

export const metadata: Metadata = {
  title: "Hesabını Kur",
  description: "Tıkla profilini oluştur ve bio linkini kurma adımlarını tamamla.",
  robots: { index: false, follow: false },
};

export default async function OnboardingPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in");
  if (user.onboardingCompleted) redirect("/dashboard/my-tiklam");

  return (
    <OnboardingClient
      currentUsername={user.username}
      currentDisplayName={user.displayName}
      currentAvatarUrl={user.avatarUrl}
      currentBio={user.bio}
    />
  );
}
