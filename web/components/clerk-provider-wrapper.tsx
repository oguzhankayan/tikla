"use client";

import { ClerkProvider } from "@clerk/nextjs";
import { trTR } from "@clerk/localizations";
import { dark } from "@clerk/themes";

export function ClerkProviderWrapper({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider
      dynamic
      localization={trTR}
      appearance={{
        baseTheme: dark,
        layout: {
          unsafe_disableDevelopmentModeWarnings: true,
        },
        variables: {
          colorPrimary: "#7c3aed",
          colorBackground: "#1c1c1e",
          colorInputBackground: "#2c2c2e",
          colorInputText: "#ffffff",
          colorText: "#f5f5f5",
          colorTextOnPrimaryBackground: "#ffffff",
          colorTextSecondary: "#a1a1a1",
          colorDanger: "#ef4444",
          colorNeutral: "#f5f5f5",
          colorAlphaShade: "#ffffff",
          borderRadius: "0.75rem",
        },
        elements: {
          footer: { display: "none" },
          footerAction: { display: "none" },
          userButtonPopoverFooter: { display: "none" },
          // Hide API keys nav item
          navbar__memberships: { display: "none" },
          // Popover
          userButtonPopoverCard: {
            backgroundColor: "#1c1c1e",
            border: "1px solid #3a3a3c",
            boxShadow: "0 25px 50px -12px rgba(0,0,0,0.6)",
          },
          userButtonPopoverActionButton: { color: "#e5e5e5" },
          userButtonPopoverActionButtonText: { color: "#e5e5e5" },
          userButtonPopoverActionButtonIcon: { color: "#a1a1a1" },
          userPreviewMainIdentifier: { color: "#ffffff" },
          userPreviewSecondaryIdentifier: { color: "#a1a1a1" },
          // Modal & card
          card: {
            backgroundColor: "#1c1c1e",
            border: "1px solid #3a3a3c",
            boxShadow: "0 25px 50px -12px rgba(0,0,0,0.6)",
          },
          modalContent: {
            backgroundColor: "#1c1c1e",
            border: "1px solid #3a3a3c",
          },
          modalCloseButton: { color: "#a1a1a1" },
          // Navbar
          navbar: {
            backgroundColor: "#1c1c1e",
            borderRight: "1px solid #3a3a3c",
          },
          navbarButton: { color: "#e5e5e5" },
          navbarButtonIcon: { color: "#a1a1a1" },
          // Headers
          headerTitle: { color: "#ffffff" },
          headerSubtitle: { color: "#a1a1a1" },
          // Profile page sections
          profileSectionTitle: { color: "#e5e5e5" },
          profileSectionTitleText: { color: "#e5e5e5" },
          profileSectionContent: { color: "#d4d4d4" },
          profileSectionPrimaryButton: { color: "#7c3aed" },
          // Form elements
          formFieldLabel: { color: "#e5e5e5" },
          formFieldInput: {
            backgroundColor: "#2c2c2e",
            borderColor: "#3a3a3c",
            color: "#ffffff",
          },
          formButtonPrimary: {
            backgroundColor: "#7c3aed",
            color: "#ffffff",
          },
          // Misc
          badge: {
            backgroundColor: "#3a3a3c",
            color: "#e5e5e5",
          },
          dividerLine: { backgroundColor: "#3a3a3c" },
          // Connected accounts, email rows — catch-all for body text
          accordionTriggerButton: { color: "#e5e5e5" },
          accordionContent: { color: "#d4d4d4" },
          tableHead: { color: "#a1a1a1" },
          tagPillContainer: { color: "#d4d4d4", backgroundColor: "#2c2c2e" },
          menuButton: { color: "#a1a1a1" },
          menuList: { backgroundColor: "#2c2c2e", borderColor: "#3a3a3c" },
          menuItem: { color: "#e5e5e5" },
          // Override any remaining low-contrast text globally
          rootBox: { "--cl-internal-text-secondary-color": "#a1a1a1" } as React.CSSProperties,
        },
      }}
    >
      {children}
    </ClerkProvider>
  );
}
