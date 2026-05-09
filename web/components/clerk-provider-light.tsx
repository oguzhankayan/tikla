"use client";

import { ClerkProvider } from "@clerk/nextjs";
import { trTR } from "@clerk/localizations";

export function ClerkProviderLight({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider
      dynamic
      localization={trTR}
      appearance={{
        variables: {
          colorPrimary: "#7c3aed",
          colorBackground: "#ffffff",
          colorInputBackground: "#ffffff",
          colorInputText: "#18181b",
          colorText: "#18181b",
          colorTextOnPrimaryBackground: "#ffffff",
          colorTextSecondary: "#71717a",
          colorNeutral: "#18181b",
          colorAlphaShade: "#000000",
          colorDanger: "#ef4444",
          borderRadius: "0.75rem",
        },
        elements: {
          footer: { display: "none" },
          footerAction: { display: "none" },
        },
      }}
    >
      {children}
    </ClerkProvider>
  );
}
