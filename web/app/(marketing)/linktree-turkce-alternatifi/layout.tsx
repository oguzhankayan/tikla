import type { Metadata } from "next";
import { BreadcrumbSchema } from "@/components/structured-data";

const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://tikla.to";

export const metadata: Metadata = {
  title: "Linktree Türkçe Alternatifi — Tıkla ile Tanış | tikla.to",
  description:
    "Linktree'nin Türkçe alternatifini arıyorsan doğru yerdesin. TL fiyatlandırma, e-ticaret affiliate entegrasyonu, deep link desteği. Ücretsiz başla.",
  alternates: {
    canonical: `${appUrl}/linktree-turkce-alternatifi`,
  },
  openGraph: {
    title: "Linktree Türkçe Alternatifi — Tıkla",
    description:
      "Türkiye'nin ilk deep link destekli bio link aracı. TL fiyat, e-ticaret affiliate entegrasyonu, %100 Türkçe.",
    url: `${appUrl}/linktree-turkce-alternatifi`,
    siteName: "Tıkla",
    locale: "tr_TR",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Linktree Türkçe Alternatifi — Tıkla",
    description:
      "Türkiye'nin ilk deep link destekli bio link aracı. TL fiyat, e-ticaret affiliate entegrasyonu, %100 Türkçe.",
  },
};

export default function LinktreeAlternativeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      {children}
      <BreadcrumbSchema
        items={[
          { name: "Ana Sayfa", url: appUrl },
          { name: "Linktree Türkçe Alternatifi", url: `${appUrl}/linktree-turkce-alternatifi` },
        ]}
      />
    </>
  );
}
