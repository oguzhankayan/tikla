import type { Metadata } from "next";
import { AboutPageSchema, BreadcrumbSchema } from "@/components/structured-data";

const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://tikla.to";

export const metadata: Metadata = {
  title: "Hakkımızda — Tıkla'nın Hikayesi",
  description:
    "Türkiye'nin içerik üreticileri için deep link destekli bio link aracını nasıl inşa ettiğimizin hikayesi.",
  alternates: {
    canonical: `${appUrl}/about`,
  },
  openGraph: {
    title: "Hakkımızda — Tıkla'nın Hikayesi",
    description:
      "İçerik üreticilerine en iyi bio link deneyimini sunmak için yola çıktık.",
    url: `${appUrl}/about`,
    siteName: "Tıkla",
    locale: "tr_TR",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "Hakkımızda",
    description:
      "Tıkla'nın hikayesi ve misyonu.",
  },
};

export default function AboutLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      {children}
      <AboutPageSchema />
      <BreadcrumbSchema
        items={[
          { name: "Ana Sayfa", url: appUrl },
          { name: "Hakkımızda", url: `${appUrl}/about` },
        ]}
      />
    </>
  );
}
