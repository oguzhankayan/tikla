import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { blogPosts } from "@/lib/db/schema";
import { eq, desc } from "drizzle-orm";

const ADMIN_CLERK_IDS = new Set(
  (process.env.ADMIN_CLERK_IDS || "").split(",").filter(Boolean)
);

async function assertAdmin() {
  const { userId } = await auth();
  if (!userId || !ADMIN_CLERK_IDS.has(userId)) {
    return null;
  }
  return userId;
}

// GET — list all blog posts (admin)
export async function GET() {
  try {
    if (!(await assertAdmin())) {
      return NextResponse.json({ error: "Yetkisiz erişim." }, { status: 401 });
    }

    const posts = await db
      .select()
      .from(blogPosts)
      .orderBy(desc(blogPosts.createdAt));

    return NextResponse.json({ posts });
  } catch (error) {
    console.error("Error listing blog posts:", error);
    return NextResponse.json({ error: "İşlem sırasında bir sorun oluştu." }, { status: 500 });
  }
}

// POST — create new blog post
export async function POST(req: NextRequest) {
  try {
    if (!(await assertAdmin())) {
      return NextResponse.json({ error: "Yetkisiz erişim." }, { status: 401 });
    }

    const body = await req.json();
    const { title, slug, excerpt, content, coverImage, status, tags, metaTitle, metaDescription } = body;

    if (!title || typeof title !== "string" || !slug || typeof slug !== "string" || !content || typeof content !== "string") {
      return NextResponse.json({ error: "title, slug, content zorunlu" }, { status: 400 });
    }

    const [post] = await db
      .insert(blogPosts)
      .values({
        title: title.trim(),
        slug: slug.toLowerCase().replace(/[^a-z0-9-]/g, ""),
        excerpt: excerpt || null,
        content,
        coverImage: coverImage || null,
        status: status === "published" ? "published" : "draft",
        tags: Array.isArray(tags) ? tags : [],
        metaTitle: metaTitle || null,
        metaDescription: metaDescription || null,
        publishedAt: status === "published" ? new Date() : null,
      })
      .returning();

    return NextResponse.json({ post }, { status: 201 });
  } catch (error) {
    console.error("Error creating blog post:", error);
    return NextResponse.json({ error: "İşlem sırasında bir sorun oluştu." }, { status: 500 });
  }
}

// PUT — update blog post
export async function PUT(req: NextRequest) {
  try {
    if (!(await assertAdmin())) {
      return NextResponse.json({ error: "Yetkisiz erişim." }, { status: 401 });
    }

    const body = await req.json();
    const { id, title, slug, excerpt, content, coverImage, status, tags, metaTitle, metaDescription } = body;

    if (!id || typeof id !== "string") {
      return NextResponse.json({ error: "id zorunlu" }, { status: 400 });
    }

    const updates: Record<string, unknown> = { updatedAt: new Date() };
    if (title !== undefined) updates.title = String(title).trim();
    if (slug !== undefined) updates.slug = String(slug).toLowerCase().replace(/[^a-z0-9-]/g, "");
    if (excerpt !== undefined) updates.excerpt = excerpt;
    if (content !== undefined) updates.content = content;
    if (coverImage !== undefined) updates.coverImage = coverImage;
    if (tags !== undefined) updates.tags = Array.isArray(tags) ? tags : [];
    if (metaTitle !== undefined) updates.metaTitle = metaTitle;
    if (metaDescription !== undefined) updates.metaDescription = metaDescription;
    if (status !== undefined) {
      updates.status = status === "published" ? "published" : "draft";
      if (status === "published") updates.publishedAt = new Date();
    }

    const [post] = await db
      .update(blogPosts)
      .set(updates)
      .where(eq(blogPosts.id, id))
      .returning();

    return NextResponse.json({ post });
  } catch (error) {
    console.error("Error updating blog post:", error);
    return NextResponse.json({ error: "İşlem sırasında bir sorun oluştu." }, { status: 500 });
  }
}

// DELETE — delete blog post
export async function DELETE(req: NextRequest) {
  try {
    if (!(await assertAdmin())) {
      return NextResponse.json({ error: "Yetkisiz erişim." }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "id zorunlu" }, { status: 400 });
    }

    await db.delete(blogPosts).where(eq(blogPosts.id, id));
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Error deleting blog post:", error);
    return NextResponse.json({ error: "İşlem sırasında bir sorun oluştu." }, { status: 500 });
  }
}
