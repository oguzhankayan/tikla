import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Çerez Politikası",
  description:
    "Tıkla çerez politikası. Web sitemizde kullanılan çerezler ve tercihlerinizi nasıl yönetebileceğinizi öğrenin.",
  robots: { index: true, follow: true },
};

export default function CookiesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
