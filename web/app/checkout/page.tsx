import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { CheckoutClient } from "./checkout-client";

export default async function CheckoutPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in");

  return <CheckoutClient />;
}
