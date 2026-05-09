import { db } from "@/lib/db";
import { blogPosts } from "@/lib/db/schema";
import { eq, desc } from "drizzle-orm";
import type { Metadata } from "next";
import Link from "next/link";
import { BlogClient } from "./blog-client";
import { BlogListingSchema, BreadcrumbSchema } from "@/components/structured-data";

export const metadata: Metadata = {
  title: "Blog — İçerik Üreticileri için Rehberler",
  description:
    "Bio link, deep link, sosyal medya stratejileri ve dijital dünyada öne çıkmanın yolları hakkında rehberler.",
  openGraph: {
    title: "Blog — İçerik Üreticileri için Rehberler",
    description:
      "Bio link, deep link, sosyal medya stratejileri ve dijital dünyada öne çıkmanın yolları hakkında rehberler.",
    url: "https://tikla.to/blog",
    siteName: "Tıkla",
    locale: "tr_TR",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "Blog",
    description:
      "İçerik üreticileri için rehberler ve ipuçları.",
  },
  alternates: {
    canonical: "https://tikla.to/blog",
  },
};

export const revalidate = 60;

export default async function BlogPage() {
  let posts: (typeof blogPosts.$inferSelect)[] = [];
  try {
    posts = await db
      .select()
      .from(blogPosts)
      .where(eq(blogPosts.status, "published"))
      .orderBy(desc(blogPosts.publishedAt));
  } catch {
    // DB not available during build
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://tikla.to";

  return (
    <>
      <div className="mx-auto max-w-4xl px-4 pt-32 pb-20 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-16">
          <span className="inline-block rounded-full bg-brand-100 px-4 py-1.5 text-xs font-semibold text-brand-700 mb-4">
            Blog
          </span>
          <h1 className="text-4xl font-extrabold tracking-tight text-zinc-900 sm:text-5xl">
            Güncel Yazılar
          </h1>
          <p className="mt-4 text-lg text-zinc-500 max-w-xl mx-auto">
            Bio link, sosyal medya stratejileri ve dijital dünyada öne çıkmanın
            yolları hakkında içerikler.
          </p>
        </div>

        {posts.length === 0 ? (
          <div className="py-20 text-center">
            <p className="text-zinc-500 text-lg font-medium">Yazılar hazırlanıyor.</p>
            <p className="mt-2 text-sm text-zinc-400">Çok yakında burada içerikler olacak.</p>
            <Link
              href="/features"
              className="mt-5 inline-block text-sm font-medium text-brand-600 hover:text-brand-700 transition-colors"
            >
              Özellikleri keşfet
            </Link>
          </div>
        ) : (
          <BlogClient posts={posts} />
        )}
      </div>
      <BlogListingSchema />
      <BreadcrumbSchema
        items={[
          { name: "Ana Sayfa", url: appUrl },
          { name: "Blog", url: `${appUrl}/blog` },
        ]}
      />
    </>
  );
}
