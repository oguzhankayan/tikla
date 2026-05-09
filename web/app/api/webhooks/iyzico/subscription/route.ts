import { NextRequest, NextResponse } from "next/server";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://tikla.to";

/**
 * Callback handler for iyzico subscription checkout form completion.
 * iyzico redirects here with a token after the user completes the checkout form.
 * We then redirect to activate-subscription with the token to process under auth context.
 */
export async function POST(req: NextRequest) {
  try {
    // iyzico sends token as form data in POST callback
    let token: string | null = null;

    const contentType = req.headers.get("content-type") || "";

    if (contentType.includes("application/x-www-form-urlencoded") || contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      token = formData.get("token") as string | null;
    } else {
      const body = await req.json().catch(() => ({}));
      token = (body as { token?: string }).token || null;
    }

    if (!token) {
      console.error("[iyzico/subscription] No token in callback");
      return NextResponse.redirect(`${APP_URL}/dashboard/billing?error=no_token`);
    }

    // Redirect to activate-subscription with the token
    // This endpoint runs under the user's auth context
    return NextResponse.redirect(
      `${APP_URL}/api/billing/activate-subscription?token=${encodeURIComponent(token)}`,
      { status: 302 }
    );
  } catch (error) {
    console.error("[iyzico/subscription] Callback error:", error);
    return NextResponse.redirect(`${APP_URL}/dashboard/billing?error=internal`);
  }
}

// Also handle GET in case iyzico redirects via GET
export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const token = url.searchParams.get("token");

  if (!token) {
    return NextResponse.redirect(`${APP_URL}/dashboard/billing?error=no_token`);
  }

  return NextResponse.redirect(
    `${APP_URL}/api/billing/activate-subscription?token=${encodeURIComponent(token)}`,
    { status: 302 }
  );
}
