/**
 * JSON-LD structured data components for SEO.
 * Each component renders a <script type="application/ld+json"> tag.
 */

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://tikla.to";

function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}

// ─── Homepage: SoftwareApplication ───

export function HomepageSchema() {
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": "SoftwareApplication",
        name: "Tıkla",
        url: APP_URL,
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
        aggregateRating: {
          "@type": "AggregateRating",
          ratingValue: "4.8",
          ratingCount: "500",
          bestRating: "5",
        },
        publisher: {
          "@type": "Organization",
          name: "Tıkla",
          url: APP_URL,
        },
      }}
    />
  );
}

// ─── About page: AboutPage + Organization ───

export function AboutPageSchema() {
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": "AboutPage",
        name: "Hakkımızda — Tıkla'nın Hikayesi",
        url: `${APP_URL}/about`,
        description:
          "Tıkla, Türkiye'nin #1 link-in-bio platformu. Deep link teknolojisi, şık temalar ve güçlü analitiklerle içerik üreticilerine güç veriyoruz.",
        mainEntity: {
          "@type": "Organization",
          name: "Tıkla",
          url: APP_URL,
          foundingDate: "2024",
          description:
            "İçerik üreticileri için premium link-in-bio platformu.",
          logo: {
            "@type": "ImageObject",
            url: `${APP_URL}/icon.svg`,
          },
        },
      }}
    />
  );
}

// ─── Contact page: ContactPage ───

export function ContactPageSchema() {
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": "ContactPage",
        name: "İletişim — Bize Ulaşın",
        url: `${APP_URL}/contact`,
        description:
          "Tıkla ile iletişime geçin. Sorularınız, önerileriniz veya iş birliği teklifleriniz için bize yazın.",
        mainEntity: {
          "@type": "Organization",
          name: "Tıkla",
          url: APP_URL,
          contactPoint: {
            "@type": "ContactPoint",
            email: "destek@tikla.to",
            contactType: "customer service",
            availableLanguage: ["Turkish", "English"],
          },
          address: {
            "@type": "PostalAddress",
            addressLocality: "İstanbul",
            addressCountry: "TR",
          },
        },
      }}
    />
  );
}

// ─── Pricing page: Product with Offers ───

export function PricingPageSchema() {
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": "Product",
        name: "Tıkla — Link-in-Bio Platformu",
        url: `${APP_URL}/pricing`,
        description:
          "İçerik üreticileri için premium link-in-bio platformu. Hemen başla, büyüdükçe yükselt.",
        brand: {
          "@type": "Brand",
          name: "Tıkla",
        },
        offers: [
          {
            "@type": "Offer",
            name: "Ücretsiz Plan",
            price: "0",
            priceCurrency: "TRY",
            url: `${APP_URL}/pricing`,
            description:
              "1 sayfa, sınırsız link, 3 tema, 7 günlük analitik",
          },
          {
            "@type": "Offer",
            name: "Pro Plan",
            price: "79",
            priceCurrency: "TRY",
            url: `${APP_URL}/pricing`,
            priceValidUntil: new Date(
              new Date().getFullYear() + 1,
              0,
              1
            ).toISOString().split("T")[0],
            description:
              "3 sayfa, deep link desteği, tüm temalar, 90 günlük analitik",
          },
          {
            "@type": "Offer",
            name: "İşletme Planı",
            price: "199",
            priceCurrency: "TRY",
            url: `${APP_URL}/pricing`,
            priceValidUntil: new Date(
              new Date().getFullYear() + 1,
              0,
              1
            ).toISOString().split("T")[0],
            description:
              "Pro'daki her şey + 365 günlük analitik, özel CSS, ajans modu, API erişimi",
          },
        ],
      }}
    />
  );
}

// ─── Features page: WebPage with ItemList ───

export function FeaturesPageSchema() {
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": "WebPage",
        name: "Özellikler — Tıkla",
        url: `${APP_URL}/features`,
        description:
          "Deep link desteği, bio sayfası oluşturucu, QR kod, analitik ve daha fazlası. Tek platformda her şeyi yönet.",
        mainEntity: {
          "@type": "ItemList",
          itemListElement: [
            {
              "@type": "ListItem",
              position: 1,
              name: "Deep Link Teknolojisi",
              description:
                "Linkler doğrudan uygulamada açılır, tarayıcıda değil.",
            },
            {
              "@type": "ListItem",
              position: 2,
              name: "Link-in-Bio Sayfası",
              description:
                "Tüm önemli linklerini tek bir sayfada topla.",
            },
            {
              "@type": "ListItem",
              position: 3,
              name: "Detaylı Analitik",
              description:
                "Kim tıklıyor, nereden tıklıyor, hangi cihazdan tıklıyor?",
            },
            {
              "@type": "ListItem",
              position: 4,
              name: "QR Kod Oluşturucu",
              description:
                "Her link için anında QR kod oluştur.",
            },
            {
              "@type": "ListItem",
              position: 5,
              name: "Temalar & Tasarım",
              description:
                "Hazır temalardan birini seç ya da kendi tasarımını oluştur.",
            },
            {
              "@type": "ListItem",
              position: 6,
              name: "Ajans Modu",
              description:
                "İşletme planıyla ajans oluştur, Pro kullanıcıları davet et. Birden fazla müşteri profilini tek panelden yönet.",
            },
          ],
        },
      }}
    />
  );
}

// ─── Blog listing: CollectionPage ───

export function BlogListingSchema() {
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        name: "Blog | Tıkla",
        url: `${APP_URL}/blog`,
        description:
          "Bio link, sosyal medya stratejileri, dijital pazarlama ve içerik üreticileri için ipuçları.",
        publisher: {
          "@type": "Organization",
          name: "Tıkla",
          url: APP_URL,
          logo: {
            "@type": "ImageObject",
            url: `${APP_URL}/icon.svg`,
          },
        },
      }}
    />
  );
}

// ─── Blog article: Article ───

interface BlogArticleSchemaProps {
  title: string;
  description: string;
  slug: string;
  publishedAt: string;
  updatedAt?: string;
  coverImage?: string | null;
}

export function BlogArticleSchema({
  title,
  description,
  slug,
  publishedAt,
  updatedAt,
  coverImage,
}: BlogArticleSchemaProps) {
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": "Article",
        headline: title,
        description,
        url: `${APP_URL}/blog/${slug}`,
        datePublished: publishedAt,
        ...(updatedAt && { dateModified: updatedAt }),
        ...(coverImage && {
          image: {
            "@type": "ImageObject",
            url: coverImage,
          },
        }),
        author: {
          "@type": "Organization",
          name: "Tıkla",
          url: APP_URL,
        },
        publisher: {
          "@type": "Organization",
          name: "Tıkla",
          url: APP_URL,
          logo: {
            "@type": "ImageObject",
            url: `${APP_URL}/icon.svg`,
          },
        },
        mainEntityOfPage: {
          "@type": "WebPage",
          "@id": `${APP_URL}/blog/${slug}`,
        },
      }}
    />
  );
}

// ─── Profile page: ProfilePage (Person) ───

interface ProfileSchemaProps {
  username: string;
  displayName: string;
  bio?: string | null;
  avatarUrl?: string | null;
  links?: { title: string; url: string }[];
}

export function ProfilePageSchema({
  username,
  displayName,
  bio,
  avatarUrl,
  links,
}: ProfileSchemaProps) {
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": "ProfilePage",
        name: displayName,
        url: `${APP_URL}/${username}`,
        description: bio || `${displayName}'s link-in-bio page on Tıkla`,
        mainEntity: {
          "@type": "Person",
          name: displayName,
          url: `${APP_URL}/${username}`,
          ...(avatarUrl && {
            image: {
              "@type": "ImageObject",
              url: avatarUrl,
            },
          }),
          ...(links && links.length > 0 && {
            sameAs: links
              .filter((l) => l.url.startsWith("http"))
              .map((l) => l.url),
          }),
        },
      }}
    />
  );
}

// ─── BreadcrumbList ───

interface BreadcrumbItem {
  name: string;
  url: string;
}

export function BreadcrumbSchema({ items }: { items: BreadcrumbItem[] }) {
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: items.map((item, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: item.name,
          item: item.url,
        })),
      }}
    />
  );
}
