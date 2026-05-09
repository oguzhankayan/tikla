import { NextRequest, NextResponse } from "next/server";
import { verifyCronAuth } from "@/lib/cron-auth";
import { runPaymentRetry } from "./handler";

export async function GET(request: NextRequest) {
  if (!verifyCronAuth(request)) {
    return NextResponse.json({ error: "Yetkisiz erişim." }, { status: 401 });
  }

  try {
    const results = await runPaymentRetry();
    return NextResponse.json({ success: true, ...results });
  } catch (error) {
    console.error("[cron/payment-retry] Error:", error);
    return NextResponse.json({ error: "İşlem sırasında bir sorun oluştu." }, { status: 500 });
  }
}
