import type { Metadata } from "next";

export const metadata: Metadata = {
  title: {
    default: "Tıkla",
    template: "%s | Tıkla",
  },
};

export default function ProfileLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <main className="min-h-screen" lang="tr">
      {children}
    </main>
  );
}
