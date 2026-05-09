import type { Metadata } from "next";

const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://tikla.to";

export const metadata: Metadata = {
  title: "Ajanslar İçin Bio Link Yönetimi — Tıkla | tikla.to",
  description:
    "Müşterilerinizin bio sayfalarını tek panelden yönetin. Deep link, e-ticaret entegrasyonu, TL fiyatlandırma. İşletme planı ₺199/ay.",
  alternates: {
    canonical: `${appUrl}/ajanslar-icin`,
  },
  openGraph: {
    title: "Ajanslar İçin Bio Link Yönetimi — Tıkla",
    description:
      "Birden fazla marka, tek dashboard. Deep link desteği ve e-ticaret entegrasyonu dahil.",
    url: `${appUrl}/ajanslar-icin`,
    siteName: "Tıkla",
    locale: "tr_TR",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Ajanslar İçin Bio Link Yönetimi — Tıkla",
    description:
      "Birden fazla marka, tek dashboard. Deep link desteği ve e-ticaret entegrasyonu dahil.",
  },
};

export default function AgencyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
