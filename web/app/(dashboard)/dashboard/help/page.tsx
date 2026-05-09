import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { Header } from "@/components/dashboard/header";
import { HelpClient } from "./help-client";

export default async function HelpPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in");

  return (
    <div>
      <Header title="Yardım Merkezi" subtitle="Sıkça sorulan sorular ve destek" />
      <HelpClient userEmail={user.email} userId={user.id} />
    </div>
  );
}
