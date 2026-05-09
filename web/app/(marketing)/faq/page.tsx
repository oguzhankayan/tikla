import type { Metadata } from "next";
import FAQSchema from "@/components/FAQSchema";
import FAQPageClient from "./faq-client";

export const metadata: Metadata = {
  title: "Sık Sorulan Sorular",
  description:
    "Tıkla hakkında merak ettiklerinin cevapları. Deep link, fiyatlandırma, güvenlik ve daha fazlası.",
  alternates: {
    canonical: "https://tikla.to/faq",
  },
  openGraph: {
    title: "Sık Sorulan Sorular | Tıkla",
    description:
      "Deep link nedir, deneme bitince ne olur, verilerim güvende mi? Tüm sorularının cevabı burada.",
    url: "https://tikla.to/faq",
    siteName: "Tıkla",
    locale: "tr_TR",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "Sık Sorulan Sorular",
    description:
      "Tıkla hakkında merak ettiklerinin cevapları.",
  },
};

export default function FAQPage() {
  return (
    <>
      <FAQPageClient />
      <FAQSchema page="faq" />
    </>
  );
}
