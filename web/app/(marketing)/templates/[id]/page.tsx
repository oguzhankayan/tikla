import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { TEMPLATES } from "@/lib/templates-data";

/* Keep metadata for SEO — existing indexed pages still get proper titles */

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const template = TEMPLATES.find((t) => t.id === id);
  if (!template) return {};

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://tikla.to";

  return {
    title: `${template.name} Şablonu — tikla.to`,
    description: `${template.description}. tikla.to ile bio linkini 30 saniyede oluştur.`,
    alternates: {
      canonical: `${appUrl}/templates`,
    },
    openGraph: {
      title: `${template.name} Şablonu — tikla.to`,
      description: `${template.description}. tikla.to ile bio linkini 30 saniyede oluştur.`,
      url: `${appUrl}/templates`,
    },
  };
}

export function generateStaticParams() {
  return TEMPLATES.map((t) => ({ id: t.id }));
}

export default async function TemplatePreviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await params;
  redirect("/templates");
}
