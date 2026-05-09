import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { blogPosts } from "@/lib/db/schema";
import { seedBlogPosts } from "@/lib/db/seed-blog-posts";

export async function POST(request: Request) {
  // Simple secret check to prevent public abuse
  const { searchParams } = new URL(request.url);
  const secret = searchParams.get("secret");
  if (secret !== process.env.SEED_SECRET) {
    return NextResponse.json({ error: "Yetkisiz erişim." }, { status: 401 });
  }

  try {
    const results = [];
    for (const post of seedBlogPosts) {
      const [inserted] = await db
        .insert(blogPosts)
        .values(post)
        .onConflictDoNothing()
        .returning({ id: blogPosts.id, slug: blogPosts.slug });
      results.push(inserted ?? { slug: post.slug, skipped: true });
    }
    return NextResponse.json({ ok: true, results });
  } catch (error) {
    return NextResponse.json(
      { error: String(error) },
      { status: 500 }
    );
  }
}
