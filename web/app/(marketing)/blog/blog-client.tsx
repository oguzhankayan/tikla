"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";

interface Post {
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  coverImage: string | null;
  tags: string[] | null;
  publishedAt: Date | null;
}

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  visible: (i: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, delay: i * 0.06, ease: "easeOut" as const },
  }),
};

const stagger = {
  visible: { transition: { staggerChildren: 0.06 } },
};

export function BlogClient({ posts }: { posts: Post[] }) {
  const [activeTag, setActiveTag] = useState<string | null>(null);

  // Collect all unique tags
  const allTags = Array.from(
    new Set(posts.flatMap((p) => p.tags ?? []))
  ).sort();

  const filtered = activeTag
    ? posts.filter((p) => p.tags?.includes(activeTag))
    : posts;

  return (
    <>
      {/* Tag filter */}
      {allTags.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="flex flex-wrap items-center gap-2 mb-10"
        >
          <button
            onClick={() => setActiveTag(null)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
              activeTag === null
                ? "bg-brand-600 text-white"
                : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200"
            }`}
          >
            Tümü
          </button>
          {allTags.map((tag) => (
            <button
              key={tag}
              onClick={() => setActiveTag(tag === activeTag ? null : tag)}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                activeTag === tag
                  ? "bg-brand-600 text-white"
                  : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200"
              }`}
            >
              {tag}
            </button>
          ))}
        </motion.div>
      )}

      {/* Posts grid */}
      {filtered.length === 0 ? (
        <div className="py-20 text-center">
          <p className="text-zinc-500">Bu etikette yazı bulunamadı.</p>
          <button
            onClick={() => setActiveTag(null)}
            className="mt-3 text-sm font-medium text-brand-600 hover:text-brand-700 transition-colors"
          >
            Tüm yazıları gör
          </button>
        </div>
      ) : (
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTag ?? "all"}
            initial="hidden"
            animate="visible"
            variants={stagger}
            className="grid gap-8 md:grid-cols-2"
          >
            {filtered.map((post, i) => (
              <motion.div
                key={post.id}
                variants={fadeUp}
                custom={i}
                className={i === 0 && !activeTag ? "md:col-span-2" : ""}
              >
                <Link
                  href={`/blog/${post.slug}`}
                  className="group block rounded-2xl border border-zinc-200 bg-white overflow-hidden hover:border-brand-300 hover:shadow-lg transition-all h-full"
                >
                  {post.coverImage && (
                    <div
                      className={`overflow-hidden ${
                        i === 0 && !activeTag ? "aspect-[2.4/1]" : "aspect-[16/9]"
                      }`}
                    >
                      <img
                        src={post.coverImage}
                        alt={post.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                  )}
                  <div className="p-6">
                    {post.tags && post.tags.length > 0 && (
                      <div className="flex flex-wrap gap-2 mb-3">
                        {post.tags.slice(0, 3).map((tag) => (
                          <span
                            key={tag}
                            className="text-xs font-medium text-brand-600 bg-brand-50 px-2.5 py-1 rounded-full"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                    <h2
                      className={`font-bold text-zinc-900 group-hover:text-brand-700 transition-colors ${
                        i === 0 && !activeTag ? "text-2xl" : "text-lg"
                      }`}
                    >
                      {post.title}
                    </h2>
                    {post.excerpt && (
                      <p className="mt-2 text-sm text-zinc-500 line-clamp-2">{post.excerpt}</p>
                    )}
                    <p className="mt-4 text-xs text-zinc-400">
                      {post.publishedAt
                        ? new Date(post.publishedAt).toLocaleDateString("tr-TR", {
                            year: "numeric",
                            month: "long",
                            day: "numeric",
                          })
                        : ""}
                    </p>
                  </div>
                </Link>
              </motion.div>
            ))}
          </motion.div>
        </AnimatePresence>
      )}
    </>
  );
}
