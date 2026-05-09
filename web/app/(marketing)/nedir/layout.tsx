import type { Metadata } from "next";

const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://tikla.to";

export const metadata: Metadata = {
  title: "Tıkla Nedir? — Türkiye'nin Bio Link Aracı | tikla.to",
  description:
    "Sosyal medya linklerini, ürünlerini ve içeriklerini tek sayfada topla. Türkiye için tasarlandı. Ücretsiz başla.",
  alternates: {
    canonical: `${appUrl}/nedir`,
  },
  openGraph: {
    title: "Tıkla Nedir? — Türkiye'nin Bio Link Aracı",
    description:
      "Tüm linklerin, tek sayfa, sana özel. Türkçe, TL fiyat, deep link desteği.",
    url: `${appUrl}/nedir`,
    siteName: "Tıkla",
    locale: "tr_TR",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Tıkla Nedir? — Türkiye'nin Bio Link Aracı",
    description:
      "Tüm linklerin, tek sayfa, sana özel. Türkçe, TL fiyat, deep link desteği.",
  },
};

export default function NedirLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
