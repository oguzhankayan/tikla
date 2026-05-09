import type { Metadata } from "next";
import { ClerkProviderLight } from "@/components/clerk-provider-light";

export const metadata: Metadata = {
  title: "Giriş Yap",
  description: "Tıkla hesabına giriş yap veya yeni hesap oluştur.",
  robots: { index: false, follow: false },
};

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <ClerkProviderLight>{children}</ClerkProviderLight>;
}
