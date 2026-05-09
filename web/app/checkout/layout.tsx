import { ClerkProviderWrapper } from "@/components/clerk-provider-wrapper";

export const metadata = {
  title: "Ödeme",
  robots: { index: false, follow: false },
};

export default function CheckoutLayout({ children }: { children: React.ReactNode }) {
  return <ClerkProviderWrapper>{children}</ClerkProviderWrapper>;
}
