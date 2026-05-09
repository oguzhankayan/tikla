import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { emailContacts, users } from "@/lib/db/schema";
import { eq, and, desc } from "drizzle-orm";

/**
 * Export subscribers as CSV.
 * Only exports confirmed, non-unsubscribed contacts.
 */
export async function GET() {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) {
      return NextResponse.json({ error: "Oturum bulunamadı." }, { status: 401 });
    }

    const [user] = await db.select().from(users).where(eq(users.clerkId, clerkId));
    if (!user) {
      return NextResponse.json({ error: "Hesap bulunamadı." }, { status: 404 });
    }

    const subscribers = await db
      .select()
      .from(emailContacts)
      .where(
        and(
          eq(emailContacts.userId, user.id),
          eq(emailContacts.confirmed, true),
          eq(emailContacts.unsubscribed, false),
        ),
      )
      .orderBy(desc(emailContacts.createdAt));

    // Build CSV
    const header = "E-posta,İsim,Kaynak,Kayıt Tarihi";
    const rows = subscribers.map((s) => {
      const date = new Date(s.createdAt).toLocaleDateString("tr-TR");
      const name = (s.name || "").replace(/,/g, " ");
      return `${s.email},${name},${s.source || "bio_link"},${date}`;
    });

    const csv = [header, ...rows].join("\n");
    const bom = "\uFEFF"; // UTF-8 BOM for Excel Turkish character support

    return new NextResponse(bom + csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="tikla-aboneler-${new Date().toISOString().slice(0, 10)}.csv"`,
      },
    });
  } catch (error) {
    console.error("[subscribers/export] Error:", error);
    return NextResponse.json({ error: "Dışa aktarma sırasında bir sorun oluştu." }, { status: 500 });
  }
}
