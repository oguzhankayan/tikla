import { auth } from "@clerk/nextjs/server";
import { MarketingShell } from "./marketing-shell";
import { TrackingScripts } from "@/components/tracking-scripts";
import { ClerkProviderWrapper } from "@/components/clerk-provider-wrapper";

const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://tikla.to";

export default async function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { userId } = await auth();
  const isSignedIn = !!userId;

  return (
    <ClerkProviderWrapper>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "Organization",
                "@id": `${appUrl}/#organization`,
                name: "Tıkla",
                url: appUrl,
                logo: {
                  "@type": "ImageObject",
                  url: `${appUrl}/icon.svg`,
                },
                description:
                  "İçerik üreticileri için premium link-in-bio platformu. Deep link desteği, şık temalar, güçlü analitik.",
                foundingDate: "2024",
                sameAs: [
                  "https://x.com/tiklato",
                  "https://www.instagram.com/tikla.to",
                  "https://www.tiktok.com/@tikla.to",
                ],
              },
              {
                "@type": "WebSite",
                "@id": `${appUrl}/#website`,
                url: appUrl,
                name: "Tıkla",
                publisher: { "@id": `${appUrl}/#organization` },
                inLanguage: "tr-TR",
                potentialAction: {
                  "@type": "SearchAction",
                  target: `${appUrl}/search?q={search_term_string}`,
                  "query-input": "required name=search_term_string",
                },
              },
              {
                "@type": "SoftwareApplication",
                name: "Tıkla",
                url: appUrl,
                applicationCategory: "BusinessApplication",
                operatingSystem: "Web",
                description:
                  "İçerik üreticileri için premium link-in-bio platformu. Deep link desteği, şık temalar, güçlü analitik.",
                offers: {
                  "@type": "AggregateOffer",
                  priceCurrency: "TRY",
                  lowPrice: "0",
                  highPrice: "199",
                  offerCount: "3",
                },
              },
            ],
          }),
        }}
      />
      <MarketingShell isSignedIn={isSignedIn}>{children}</MarketingShell>
      <TrackingScripts />
    </ClerkProviderWrapper>
  );
}
