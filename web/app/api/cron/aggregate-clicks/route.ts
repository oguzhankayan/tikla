import { NextRequest, NextResponse } from "next/server";
import { verifyCronAuth } from "@/lib/cron-auth";
import { runAggregateClicks } from "./handler";

export async function GET(request: NextRequest) {
  if (!verifyCronAuth(request)) {
    return NextResponse.json({ error: "Yetkisiz erişim." }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const days = Math.min(
    parseInt(searchParams.get("days") || "1", 10) || 1,
    30
  );

  try {
    const results = await runAggregateClicks(days);
    return NextResponse.json({ success: true, ...results });
  } catch (error) {
    console.error("Error in click aggregation cron:", error);
    return NextResponse.json(
      { error: "Aggregation failed" },
      { status: 500 }
    );
  }
}
