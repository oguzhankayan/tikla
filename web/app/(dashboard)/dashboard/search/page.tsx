import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { Header } from "@/components/dashboard/header";
import { SearchClient } from "./search-client";

export default async function SearchPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in");

  return (
    <div>
      <Header title="Ara" />
      <SearchClient />
    </div>
  );
}
