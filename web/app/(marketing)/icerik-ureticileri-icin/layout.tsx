import type { Metadata } from "next";

const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://tikla.to";

export const metadata: Metadata = {
  title: "İçerik Üreticileri İçin Bio Link Aracı — Tıkla | tikla.to",
  description:
    "Linklerini, ürünlerini ve içeriklerini tek sayfada topla. Deep link desteği, TL fiyat, Türkçe arayüz. Ücretsiz başla.",
  alternates: {
    canonical: `${appUrl}/icerik-ureticileri-icin`,
  },
  openGraph: {
    title: "İçerik Üreticileri İçin Bio Link — Tıkla",
    description:
      "Bio sayfan sana benzesin. Deep link desteği, ürün kartları, TL fiyat. 30 saniyede kur.",
    url: `${appUrl}/icerik-ureticileri-icin`,
    siteName: "Tıkla",
    locale: "tr_TR",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "İçerik Üreticileri İçin Bio Link — Tıkla",
    description:
      "Bio sayfan sana benzesin. Deep link desteği, ürün kartları, TL fiyat. 30 saniyede kur.",
  },
};

export default function CreatorsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
