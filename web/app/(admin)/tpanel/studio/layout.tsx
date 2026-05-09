import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin Panel",
  robots: "noindex, nofollow",
};

const ADMIN_CLERK_IDS = new Set(
  (process.env.ADMIN_CLERK_IDS || "").split(",").filter(Boolean)
);

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { userId } = await auth();

  if (!userId || !ADMIN_CLERK_IDS.has(userId)) {
    redirect("/");
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      {children}
    </div>
  );
}
