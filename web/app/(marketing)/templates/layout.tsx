import type { Metadata } from "next";
import { BreadcrumbSchema } from "@/components/structured-data";

const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://tikla.to";

export const metadata: Metadata = {
  title: "Bio Link Şablonları — Hazır Temalar ve Tasarımlar",
  description:
    "Influencer, işletme ve yaratıcılara özel hazır bio link şablonları. Temayı seç, 30 saniyede yayına al.",
  alternates: {
    canonical: `${appUrl}/templates`,
  },
  openGraph: {
    title: "Bio Link Şablonları — Hazır Temalar ve Tasarımlar | Tıkla",
    description:
      "Influencer, işletme ve yaratıcılara özel hazır bio link şablonları. Temayı seç, 30 saniyede yayına al.",
    url: `${appUrl}/templates`,
    siteName: "Tıkla",
    locale: "tr_TR",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Şablonlar",
    description:
      "Bio link için 12'den fazla hazır şablon.",
  },
};

export default function TemplatesLayout({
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
          { name: "Şablonlar", url: `${appUrl}/templates` },
        ]}
      />
    </>
  );
}
