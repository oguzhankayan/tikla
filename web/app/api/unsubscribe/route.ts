import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { parseUnsubscribeToken } from "@/lib/digest/digestTemplate";

export async function POST(request: NextRequest) {
  try {
    const { token, type } = await request.json();
    if (!token || typeof token !== "string") {
      return NextResponse.json({ error: "Token gerekli" }, { status: 400 });
    }

    const parsed = parseUnsubscribeToken(token);
    if (!parsed) {
      return NextResponse.json({ error: "Ge\u00e7ersiz token" }, { status: 400 });
    }

    const [user] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.id, parsed.userId));

    if (!user) {
      return NextResponse.json(
        { error: "Kullan\u0131c\u0131 bulunamad\u0131" },
        { status: 404 },
      );
    }

    const updateData: Record<string, unknown> = { updatedAt: new Date() };

    if (type === "all") {
      updateData.allEmailsUnsubscribed = true;
      updateData.digestUnsubscribed = true;
    } else {
      // Default: digest only
      updateData.digestUnsubscribed = true;
    }

    await db
      .update(users)
      .set(updateData)
      .where(eq(users.id, user.id));

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Unsubscribe error:", error);
    return NextResponse.json(
      { error: "Bir hata olu\u015ftu" },
      { status: 500 },
    );
  }
}
