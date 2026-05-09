import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Mesafeli Satış Sözleşmesi",
  description:
    "Tıkla mesafeli satış sözleşmesi. 6502 sayılı kanun kapsamında tüketici haklarınızı ve sözleşme koşullarını inceleyin.",
  robots: { index: true, follow: true },
};

export default function DistanceSalesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
