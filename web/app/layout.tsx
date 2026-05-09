import type { Metadata } from "next";
import "@/styles/globals.css";

const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://tikla.to";

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: {
    default: "Tıkla — Türkiye'nin Deep Link Destekli Bio Link Aracı",
    template: "%s | Tıkla",
  },
  description:
    "Bio linkini 30 saniyede oluştur. Deep link desteğiyle tıklamalar artık kaybolmuyor. Türkçe arayüz, TL fiyat, Türk e-ticaret entegrasyonları.",
  keywords: [
    "bio link",
    "link in bio",
    "deep link",
    "instagram bio link",
    "tiktok bio link",
    "linktree alternatifi",
    "türkçe bio link",
    "tıkla",
  ],
  authors: [{ name: "Tıkla", url: "https://tikla.to" }],
  creator: "Tıkla",
  publisher: "Tıkla",
  alternates: {
    canonical: appUrl,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
    },
  },
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/icon-96x96.png", sizes: "96x96", type: "image/png" },
      { url: "/icon-192x192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512x512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  manifest: "/manifest.webmanifest",
  openGraph: {
    type: "website",
    locale: "tr_TR",
    url: appUrl,
    siteName: "Tıkla",
    title: "Tıkla — Türkiye'nin Deep Link Destekli Bio Link Aracı",
    description:
      "Bio linkini 30 saniyede oluştur. Deep link desteğiyle tıklamalar artık kaybolmuyor. Türkçe arayüz, TL fiyat, Türk e-ticaret entegrasyonları.",
    images: [{ url: `${appUrl}/og-image.png`, width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    site: "@tikla_to",
    creator: "@tikla_to",
    images: [`${appUrl}/og-image.png`],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
      <html lang="tr" suppressHydrationWarning>
        <head>
          <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
          {/* Font preconnect */}
          <link rel="preconnect" href="https://fonts.googleapis.com" />
          <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
          {/* Third-party DNS prefetch — resolve DNS early for deferred scripts */}
          <link rel="dns-prefetch" href="https://connect.facebook.net" />
          <link rel="dns-prefetch" href="https://www.googletagmanager.com" />
          {/* Non-blocking font loading */}
          <link
            rel="preload"
            as="style"
            href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,200..800&family=Sora:wght@100..800&display=swap"
          />
          <script
            dangerouslySetInnerHTML={{
              __html: `(function(){var l=document.createElement('link');l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,200..800&family=Sora:wght@100..800&display=swap';document.head.appendChild(l)})()`,
            }}
          />
          <noscript>
            <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,200..800&family=Sora:wght@100..800&display=swap" />
          </noscript>
        </head>
        <body className="min-h-[100dvh] font-sans antialiased">
          {children}
        </body>
      </html>
  );
}
