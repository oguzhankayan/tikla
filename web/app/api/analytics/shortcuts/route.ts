import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const { event, result, source_app, timestamp, user_agent } = body;

    if (event !== "shortcuts_escape" || !["success", "failure"].includes(result)) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }

    // Log to Tinybird if configured
    const apiUrl = process.env.TINYBIRD_API_URL;
    const token = process.env.TINYBIRD_TRACKER_TOKEN;

    if (apiUrl && token) {
      fetch(`${apiUrl}/v0/events?name=shortcuts_events`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          timestamp: timestamp || new Date().toISOString(),
          result,
          source_app: source_app || "unknown",
          user_agent: user_agent || "",
          ip: req.headers.get("x-forwarded-for")?.split(",")[0] || "unknown",
        }),
      }).catch(() => {});
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
}
