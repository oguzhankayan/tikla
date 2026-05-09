import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

// R2 public URL origin for CSP — e.g. "https://pub-xxx.r2.dev"
const R2_CSP_ORIGIN = process.env.R2_PUBLIC_URL
  ? process.env.R2_PUBLIC_URL.replace(/\/+$/, "")
  : null;

const isProtectedRoute = createRouteMatcher([
  "/dashboard(.*)",
  "/onboarding(.*)",
  "/tpanel(.*)",
]);

// Routes that should never get UTM redirects
const skipUtmPaths = /^\/(api|_next|dashboard|onboarding|tpanel|sign-in|sign-up|go\/)/;

// Detect social media source from user-agent or referer header
function detectSocialSource(ua: string, referer: string): { source: string; medium: string } | null {
  // User-agent based detection (in-app browsers)
  const uaRules: [RegExp, string][] = [
    [/Instagram/i, "instagram"],
    [/FBAN|FBAV|FB_IAB/i, "facebook"],
    [/musical_ly|TikTok|BytedanceWebview|ByteLocale|trill_/i, "tiktok"],
    [/Twitter/i, "twitter"],
    [/LinkedInApp/i, "linkedin"],
    [/Snapchat/i, "snapchat"],
    [/\bLine\//i, "line"],
  ];

  for (const [regex, source] of uaRules) {
    if (regex.test(ua)) {
      return { source, medium: "social" };
    }
  }

  // Referer based detection
  const refRules: [RegExp, string][] = [
    [/instagram\.com/i, "instagram"],
    [/facebook\.com|fb\.com/i, "facebook"],
    [/tiktok\.com/i, "tiktok"],
    [/twitter\.com|x\.com|t\.co/i, "twitter"],
    [/linkedin\.com/i, "linkedin"],
    [/snapchat\.com/i, "snapchat"],
  ];

  for (const [regex, source] of refRules) {
    if (regex.test(referer)) {
      return { source, medium: "social" };
    }
  }

  return null;
}

export default clerkMiddleware(
  async (auth, req) => {
    // Auto-append UTM params for social media traffic on profile pages
    const { pathname, searchParams } = req.nextUrl;
    if (
      !skipUtmPaths.test(pathname) &&
      !searchParams.has("utm_source")
    ) {
      const ua = req.headers.get("user-agent") || "";
      const referer = req.headers.get("referer") || "";
      const social = detectSocialSource(ua, referer);

      if (social) {
        const url = req.nextUrl.clone();
        url.searchParams.set("utm_source", social.source);
        url.searchParams.set("utm_medium", social.medium);
        url.searchParams.set("utm_campaign", "bio_link");
        return NextResponse.rewrite(url);
      }
    }

    if (isProtectedRoute(req)) {
      await auth.protect();
    }
  },
  {
    contentSecurityPolicy: {
      directives: {
        "script-src": [
          "https://www.googletagmanager.com",
          "https://connect.facebook.net",
          "https://*.iyzipay.com",
        ],
        "style-src": [
          "'unsafe-inline'",
          "https://fonts.googleapis.com",
        ],
        "img-src": [
          "data:",
          "blob:",
          "https://cdn.simpleicons.org",
          "https://res.cloudinary.com",
          "https://*.r2.dev",
          ...(R2_CSP_ORIGIN ? [R2_CSP_ORIGIN] : []),
          // YouTube thumbnails
          "https://img.youtube.com",
          "https://i.ytimg.com",
          // Spotify thumbnails
          "https://*.scdn.co",
          "https://*.spotifycdn.com",
          // Apple Music thumbnails
          "https://*.mzstatic.com",
          // Deezer thumbnails
          "https://*.dzcdn.net",
          // SoundCloud thumbnails
          "https://*.sndcdn.com",
          // Tidal thumbnails
          "https://resources.tidal.com",
          // Amazon Music thumbnails
          "https://m.media-amazon.com",
          "https://www.facebook.com",
          "https://maps.googleapis.com",
          "https://maps.gstatic.com",
          "https://*.ggpht.com",
          "https://*.google.com",
          // iyzico
          "https://*.iyzipay.com",
          "https://*.iyzico.com",
          // Unsplash
          "https://images.unsplash.com",
          // Trendyol
          "https://*.trendyol.com",
          "https://cdn.dsmcdn.com",
          // Hepsiburada
          "https://*.hepsiburada.com",
          "https://productimages.hepsiburada.net",
          // N11
          "https://*.n11.com",
          "https://n11scdn.akamaized.net",
        ],
        "font-src": [
          "https://fonts.gstatic.com",
          "https://*.iyzipay.com",
        ],
        "connect-src": [
          "https://res.cloudinary.com",
          "https://api.cloudinary.com",
          "https://upload.cloudinary.com",
          "https://*.r2.dev",
          ...(R2_CSP_ORIGIN ? [R2_CSP_ORIGIN] : []),
          "https://api.us-east.tinybird.co",
          "https://www.google-analytics.com",
          "https://www.facebook.com",
          "https://maps.googleapis.com",
          "https://*.iyzipay.com",
          "https://*.iyzico.com",
        ],
        "frame-src": [
          "https://www.google.com",
          "https://maps.google.com",
          "https://*.iyzipay.com",
          "blob:",
        ],
        "worker-src": ["blob:"],
        "media-src": ["https://res.cloudinary.com", "https://*.r2.dev", ...(R2_CSP_ORIGIN ? [R2_CSP_ORIGIN] : [])],
      },
    },
  },
);

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
