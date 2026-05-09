import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { emailContacts } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://tikla.to";

/**
 * Double opt-in confirmation — visitor clicks link in email.
 * No auth required.
 */
export async function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get("token");

  if (!token) {
    return NextResponse.redirect(`${APP_URL}?error=invalid_token`);
  }

  const [contact] = await db
    .select()
    .from(emailContacts)
    .where(eq(emailContacts.confirmToken, token));

  if (!contact) {
    return NextResponse.redirect(`${APP_URL}?error=invalid_token`);
  }

  if (contact.confirmed) {
    return NextResponse.redirect(`${APP_URL}?subscribed=already`);
  }

  await db
    .update(emailContacts)
    .set({ confirmed: true, confirmToken: null })
    .where(eq(emailContacts.id, contact.id));

  return NextResponse.redirect(`${APP_URL}?subscribed=success`);
}
