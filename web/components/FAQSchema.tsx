import { faqs } from "@/lib/faq/data";

interface FAQSchemaProps {
  page: "pricing" | "features" | "faq";
}

export default function FAQSchema({ page }: FAQSchemaProps) {
  const filtered = faqs.filter((faq) => faq.showOn.includes(page));

  const schema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: filtered.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}
