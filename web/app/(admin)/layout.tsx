import { ClerkProviderWrapper } from "@/components/clerk-provider-wrapper";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <ClerkProviderWrapper>{children}</ClerkProviderWrapper>;
}
