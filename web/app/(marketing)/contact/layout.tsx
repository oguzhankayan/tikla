import type { Metadata } from "next";
import { ContactPageSchema, BreadcrumbSchema } from "@/components/structured-data";

const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://tikla.to";

export const metadata: Metadata = {
  title: "İletişim",
  description:
    "Tıkla ekibiyle iletişime geç. Destek, iş birliği ve kurumsal sorular için buradayız.",
  alternates: {
    canonical: `${appUrl}/contact`,
  },
  openGraph: {
    title: "İletişim",
    description:
      "Tıkla ekibiyle iletişime geç.",
    url: `${appUrl}/contact`,
    siteName: "Tıkla",
    locale: "tr_TR",
    type: "website",
  },
};

export default function ContactLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      {children}
      <ContactPageSchema />
      <BreadcrumbSchema
        items={[
          { name: "Ana Sayfa", url: appUrl },
          { name: "İletişim", url: `${appUrl}/contact` },
        ]}
      />
    </>
  );
}
