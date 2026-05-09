import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { emailContacts } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://tikla.to";

/**
 * Public unsubscribe endpoint — subscriber clicks unsubscribe link.
 */
export async function GET(request: NextRequest) {
  const email = request.nextUrl.searchParams.get("email");
  const userId = request.nextUrl.searchParams.get("uid");

  if (!email || !userId) {
    return NextResponse.redirect(`${APP_URL}?error=invalid_unsubscribe`);
  }

  const [contact] = await db
    .select()
    .from(emailContacts)
    .where(and(eq(emailContacts.userId, userId), eq(emailContacts.email, email.toLowerCase())));

  if (contact) {
    await db
      .update(emailContacts)
      .set({ unsubscribed: true })
      .where(eq(emailContacts.id, contact.id));
  }

  return NextResponse.redirect(`${APP_URL}?unsubscribed=success`);
}
