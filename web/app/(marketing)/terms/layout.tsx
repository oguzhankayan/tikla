import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Kullanım Koşulları",
  description:
    "Tıkla kullanım koşulları. Platformumuzu kullanırken geçerli olan şartları ve kuralları inceleyin.",
  robots: { index: true, follow: true },
};

export default function TermsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
