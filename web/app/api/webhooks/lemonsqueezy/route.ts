import { NextResponse } from "next/server";

// LemonSqueezy integration disabled - using iyzico only
export async function POST() {
  return NextResponse.json({ received: true, status: "disabled" });
}
