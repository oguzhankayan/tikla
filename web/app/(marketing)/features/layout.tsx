import type { Metadata } from "next";
import { FeaturesPageSchema, BreadcrumbSchema } from "@/components/structured-data";

const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://tikla.to";

export const metadata: Metadata = {
  title: "Özellikler — Deep Link, QR Kod, Analitik ve Daha Fazlası",
  description:
    "Deep link teknolojisi, akıllı yönlendirme, QR kod, detaylı analitik ve çoklu sayfa desteği. Tüm bio link ihtiyaçların tek platformda.",
  alternates: {
    canonical: `${appUrl}/features`,
  },
  openGraph: {
    title: "Özellikler — Deep Link, QR Kod, Analitik ve Daha Fazlası | Tıkla",
    description:
      "Deep link teknolojisi, akıllı yönlendirme, QR kod, detaylı analitik ve çoklu sayfa desteği. Tüm bio link ihtiyaçların tek platformda.",
    url: `${appUrl}/features`,
    siteName: "Tıkla",
    locale: "tr_TR",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Özellikler",
    description:
      "Deep link, bio link, QR kod ve analitik. Tek platformda her şey.",
  },
};

export default function FeaturesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      {children}
      <FeaturesPageSchema />
      <BreadcrumbSchema
        items={[
          { name: "Ana Sayfa", url: appUrl },
          { name: "Özellikler", url: `${appUrl}/features` },
        ]}
      />
    </>
  );
}
