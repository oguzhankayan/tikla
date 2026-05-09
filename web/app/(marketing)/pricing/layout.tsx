import type { Metadata } from "next";
import { PricingPageSchema, BreadcrumbSchema } from "@/components/structured-data";

const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://tikla.to";

export const metadata: Metadata = {
  title: "Fiyatlar — Büyüdükçe Yükselt",
  description:
    "TL bazlı planlarla başla. Pro ₺79/ay, İşletme ₺199/ay. 14 gün ücretsiz dene, istediğin zaman iptal et.",
  alternates: {
    canonical: `${appUrl}/pricing`,
  },
  openGraph: {
    title: "Fiyatlar — Büyüdükçe Yükselt",
    description:
      "TL bazlı planlarla başla. Pro ₺79/ay, İşletme ₺199/ay. 14 gün ücretsiz dene, istediğin zaman iptal et.",
    url: `${appUrl}/pricing`,
    siteName: "Tıkla",
    locale: "tr_TR",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Fiyatlar",
    description:
      "TL bazlı planlar. İhtiyacına uygun planı seç, istediğinde iptal.",
  },
};

export default function PricingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      {children}
      <PricingPageSchema />
      <BreadcrumbSchema
        items={[
          { name: "Ana Sayfa", url: appUrl },
          { name: "Fiyatlandırma", url: `${appUrl}/pricing` },
        ]}
      />
    </>
  );
}
