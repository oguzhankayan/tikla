import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { detectPlatform, APP_REGISTRY, buildAndroidIntent } from "@/lib/deep-link/app-registry";
import { cookies } from "next/headers";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const url = String(body.url || "").trim();

    if (!url || !/^https?:\/\/.+/.test(url)) {
      return NextResponse.json({ error: "Gecerli bir URL girin" }, { status: 400 });
    }

    // Check auth - logged in users have unlimited access
    const { userId } = await auth();

    if (!userId) {
      // Anonymous limit check via cookies
      const cookieStore = await cookies();
      const countCookie = cookieStore.get("anon_dl_count");
      const count = parseInt(countCookie?.value || "0", 10);

      if (count >= 3) {
        return NextResponse.json(
          { error: "limit_reached", cta: "/sign-up" },
          { status: 402 }
        );
      }

      // Increment count
      const response = buildDeepLinkResponse(url);
      const res = NextResponse.json(response);
      res.cookies.set("anon_dl_count", String(count + 1), {
        maxAge: 60 * 60 * 24 * 30, // 30 days
        path: "/",
        httpOnly: true,
        sameSite: "lax",
      });
      return res;
    }

    // Authenticated user - no limits
    return NextResponse.json(buildDeepLinkResponse(url));
  } catch (error) {
    console.error("Deep link test error:", error);
    return NextResponse.json({ error: "Deep link kaydedilirken bir sorun oluştu." }, { status: 500 });
  }
}

function buildDeepLinkResponse(url: string) {
  const platform = detectPlatform(url) || "unknown";
  let deeplink = url;

  if (platform !== "unknown") {
    const config = APP_REGISTRY[platform];
    if (config) {
      // Build an Android intent URL as the deep link representation
      deeplink = buildAndroidIntent(url, config.androidPackage);
    }
  }

  return {
    original: url,
    deeplink,
    platform,
  };
}
