import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { links } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { detectPlatform } from "@/lib/deep-link/app-registry";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const [link] = await db.select().from(links).where(eq(links.id, id));

    if (!link) {
      return NextResponse.json({ error: "Link bulunamadı." }, { status: 404 });
    }

    const platform = detectPlatform(link.url);
    const deepLinkConfig = link.deepLinkConfig;

    return NextResponse.json({
      id: link.id,
      url: link.url,
      platform,
      deepLinkConfig,
    });
  } catch (error) {
    console.error("[deeplink] Error:", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "Deep link kaydedilirken bir sorun oluştu." }, { status: 500 });
  }
}
