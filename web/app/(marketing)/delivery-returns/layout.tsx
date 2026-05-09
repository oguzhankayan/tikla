import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Teslimat ve İade Şartları",
  description:
    "Tıkla teslimat ve iade şartları. Dijital hizmetlerimizin teslimat süreçleri ve iade koşullarını inceleyin.",
  robots: { index: true, follow: true },
};

export default function DeliveryReturnsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
