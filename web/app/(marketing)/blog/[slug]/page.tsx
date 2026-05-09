import { db } from "@/lib/db";
import { blogPosts } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { auth } from "@clerk/nextjs/server";
import { BreadcrumbSchema } from "@/components/structured-data";
import { sanitizeBlogHtml } from "@/lib/utils/sanitize-html";

const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://tikla.to";

const BLOG_AUTHOR = {
  name: "Deniz Akmehmet",
  title: "İçerik Stratejisti",
  bio: "Sosyal medya ve dijital pazarlama alanında 6 yıllık deneyime sahip içerik stratejisti. İçerik üreticileri için büyüme stratejileri ve bio link optimizasyonu üzerine yazıyor.",
  url: `${appUrl}/about`,
};

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;

  let post: (typeof blogPosts.$inferSelect) | undefined;
  try {
    [post] = await db
      .select()
      .from(blogPosts)
      .where(eq(blogPosts.slug, slug));
  } catch {
    return {};
  }

  if (!post) return {};

  const title = post.metaTitle || post.title;
  const description = post.metaDescription || post.excerpt || "";

  return {
    title,
    description,
    authors: [{ name: BLOG_AUTHOR.name, url: BLOG_AUTHOR.url }],
    openGraph: {
      title,
      description,
      url: `${appUrl}/blog/${post.slug}`,
      type: "article",
      publishedTime: post.publishedAt?.toISOString(),
      authors: [BLOG_AUTHOR.name],
      ...(post.coverImage ? { images: [{ url: post.coverImage }] } : {}),
    },
    alternates: {
      canonical: `${appUrl}/blog/${post.slug}`,
    },
  };
}

export const revalidate = 60;

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const { userId } = await auth();
  const isSignedIn = !!userId;

  let post: (typeof blogPosts.$inferSelect) | undefined;
  try {
    [post] = await db
      .select()
      .from(blogPosts)
      .where(eq(blogPosts.slug, slug));
  } catch {
    notFound();
  }

  if (!post || post.status !== "published") {
    notFound();
  }

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt || "",
    datePublished: post.publishedAt?.toISOString(),
    dateModified: post.updatedAt.toISOString(),
    url: `${appUrl}/blog/${post.slug}`,
    author: {
      "@type": "Person",
      name: BLOG_AUTHOR.name,
      jobTitle: BLOG_AUTHOR.title,
      url: BLOG_AUTHOR.url,
    },
    publisher: {
      "@type": "Organization",
      name: "Tıkla",
      url: appUrl,
    },
    ...(post.coverImage
      ? { image: { "@type": "ImageObject", url: post.coverImage } }
      : {}),
  };

  return (
    <article className="mx-auto max-w-3xl px-4 pt-32 pb-20 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <BreadcrumbSchema
        items={[
          { name: "Ana Sayfa", url: appUrl },
          { name: "Blog", url: `${appUrl}/blog` },
          { name: post.title, url: `${appUrl}/blog/${post.slug}` },
        ]}
      />

      {/* Breadcrumb */}
      <nav className="mb-8 text-sm text-zinc-400">
        <Link href="/" className="hover:text-zinc-600">
          Ana Sayfa
        </Link>
        <span className="mx-2">/</span>
        <Link href="/blog" className="hover:text-zinc-600">
          Blog
        </Link>
        <span className="mx-2">/</span>
        <span className="text-zinc-600">{post.title}</span>
      </nav>

      {/* Tags */}
      {post.tags && post.tags.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-4">
          {post.tags.map((tag) => (
            <span
              key={tag}
              className="text-xs font-medium text-brand-600 bg-brand-50 px-3 py-1 rounded-full"
            >
              {tag}
            </span>
          ))}
        </div>
      )}

      {/* Title */}
      <h1 className="text-3xl font-extrabold tracking-tight text-zinc-900 sm:text-4xl lg:text-5xl leading-tight">
        {post.title}
      </h1>

      {/* Author + Date */}
      <div className="mt-6 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-100 text-brand-600 font-bold text-sm">
          {BLOG_AUTHOR.name.split(" ").map(n => n[0]).join("")}
        </div>
        <div>
          <p className="text-sm font-medium text-zinc-800">{BLOG_AUTHOR.name}</p>
          <p className="text-xs text-zinc-400">
            {BLOG_AUTHOR.title}
            {post.publishedAt && (
              <>
                {" · "}
                {new Date(post.publishedAt).toLocaleDateString("tr-TR", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </>
            )}
            {post.content && (
              <span>
                {" · "}{Math.max(1, Math.ceil(post.content.replace(/<[^>]*>/g, "").split(/\s+/).length / 200))} dk okuma
              </span>
            )}
          </p>
        </div>
      </div>

      {/* Cover */}
      {post.coverImage && (
        <div className="mt-8 overflow-hidden rounded-2xl">
          <img
            src={post.coverImage}
            alt={post.title}
            className="w-full aspect-[2/1] object-cover"
          />
        </div>
      )}

      {/* Content */}
      <div
        className="blog-content mt-10 prose prose-zinc prose-lg max-w-none
          prose-headings:font-bold prose-headings:tracking-tight
          prose-h2:text-2xl prose-h2:mt-12 prose-h2:mb-4
          prose-h3:text-xl prose-h3:mt-8 prose-h3:mb-3
          prose-p:leading-relaxed prose-p:text-zinc-600
          prose-a:text-brand-600 prose-a:underline prose-a:underline-offset-2
          prose-strong:text-zinc-900
          prose-ul:text-zinc-600 prose-ol:text-zinc-600
          prose-li:leading-relaxed
          prose-blockquote:border-brand-300 prose-blockquote:text-zinc-500"
        dangerouslySetInnerHTML={{ __html: sanitizeBlogHtml(post.content) }}
      />

      {/* Author box */}
      <div className="mt-12 flex items-start gap-4 rounded-xl border border-zinc-100 bg-zinc-50 p-5">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-100 text-brand-600 font-bold text-base">
          {BLOG_AUTHOR.name.split(" ").map(n => n[0]).join("")}
        </div>
        <div>
          <p className="text-sm font-semibold text-zinc-900">{BLOG_AUTHOR.name}</p>
          <p className="text-xs text-brand-600 mb-1">{BLOG_AUTHOR.title}</p>
          <p className="text-sm text-zinc-500 leading-relaxed">{BLOG_AUTHOR.bio}</p>
        </div>
      </div>

      {/* CTA */}
      <div className="mt-16 rounded-2xl bg-brand-50 border border-brand-100 p-8 text-center">
        <h3 className="text-xl font-bold text-zinc-900 mb-2">
          Kendi bio link sayfanı oluştur
        </h3>
        <p className="text-sm text-zinc-500 mb-6">
          Tıkla ile tüm bağlantılarını tek bir sayfada topla. Hemen başla.
        </p>
        {isSignedIn ? (
          <Link
            href="/dashboard/my-tiklam"
            className="inline-block rounded-xl bg-brand-600 px-8 py-3 text-sm font-semibold text-white hover:bg-brand-700 transition-colors"
          >
            Panele Git
          </Link>
        ) : (
          <Link
            href="/sign-up"
            className="inline-block rounded-xl bg-brand-600 px-8 py-3 text-sm font-semibold text-white hover:bg-brand-700 transition-colors"
          >
            Hemen Başla
          </Link>
        )}
      </div>

      {/* Back */}
      <div className="mt-12">
        <Link
          href="/blog"
          className="text-sm text-brand-600 hover:text-brand-700 font-medium"
        >
          &larr; Tüm yazılara dön
        </Link>
      </div>
    </article>
  );
}
