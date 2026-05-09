import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Abonelik İptali",
  description: "E-posta bildirim tercihlerinizi yönetin.",
  robots: { index: false, follow: false },
};

export default function UnsubscribeLayout({ children }: { children: React.ReactNode }) {
  return children;
}
