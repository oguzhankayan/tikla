"use client";

import { useState } from "react";
import Link from "next/link";
import FAQ from "@/components/FAQ";
import type { FAQ as FAQType } from "@/lib/faq/data";

const categories: { label: string; value: FAQType["category"] | "all" }[] = [
  { label: "Tümü", value: "all" },
  { label: "Fiyatlandırma", value: "pricing" },
  { label: "Özellikler", value: "features" },
  { label: "Genel", value: "general" },
];

export default function FAQPageClient() {
  const [activeCategory, setActiveCategory] = useState<
    FAQType["category"] | "all"
  >("all");

  return (
    <section className="py-24 sm:py-32">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center">
          <h1 className="font-display text-4xl font-extrabold tracking-tight text-zinc-900 sm:text-5xl">
            Sık Sorulan Sorular
          </h1>
          <p className="mt-4 text-lg text-zinc-600">
            Aklındaki soruyu burada bulamazsan destek ekibimize ulaşabilirsin.
          </p>
        </div>

        {/* Category Filters */}
        <div className="mt-10 flex flex-wrap justify-center gap-2">
          {categories.map((cat) => (
            <button
              key={cat.value}
              onClick={() => setActiveCategory(cat.value)}
              className={`rounded-full px-5 py-2 text-sm font-medium transition-colors ${
                activeCategory === cat.value
                  ? "bg-zinc-900 text-white"
                  : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* FAQ List */}
        <div className="mt-10">
          <FAQ page="faq" category={activeCategory} />
        </div>

        {/* Support CTA */}
        <div className="mt-16 text-center">
          <p className="text-zinc-600">Hâlâ sorun mu var?</p>
          <Link
            href="/contact"
            className="mt-2 inline-flex items-center gap-1 text-base font-semibold text-zinc-900 underline underline-offset-4 hover:text-zinc-700 transition-colors"
          >
            Destek ile İletişime Geç <span aria-hidden="true">&rarr;</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
