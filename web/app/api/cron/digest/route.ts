import { NextRequest, NextResponse } from "next/server";
import { verifyCronAuth } from "@/lib/cron-auth";
import { runDigest } from "./handler";

export async function GET(request: NextRequest) {
  if (!verifyCronAuth(request)) {
    return NextResponse.json({ error: "Yetkisiz erişim." }, { status: 401 });
  }

  try {
    const results = await runDigest();
    if ("error" in results) {
      return NextResponse.json(results, { status: 500 });
    }
    return NextResponse.json({ success: true, ...results });
  } catch (error) {
    console.error("[cron/digest] Error:", error);
    return NextResponse.json(
      { error: "İşlem sırasında bir sorun oluştu." },
      { status: 500 }
    );
  }
}
