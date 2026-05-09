import { NextResponse } from "next/server";

// Early access feature has been retired.
export async function POST() {
  return NextResponse.json(
    { success: false, error: "Early access is no longer available." },
    { status: 410 }
  );
}
