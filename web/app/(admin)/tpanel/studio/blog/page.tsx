"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  IconArrowLeft,
  IconPlus,
  IconPencil,
  IconTrash,
  IconEye,
  IconDeviceFloppy,
  IconX,
  IconLoader2,
  IconSearch,
  IconPhoto as ImageIcon,
} from "@tabler/icons-react";

interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  content: string;
  coverImage: string | null;
  status: "draft" | "published";
  tags: string[];
  metaTitle: string | null;
  metaDescription: string | null;
  publishedAt: string | null;
  createdAt: string;
}

export default function AdminBlogPage() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<BlogPost | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [showUnsplash, setShowUnsplash] = useState(false);
  const [unsplashQuery, setUnsplashQuery] = useState("");
  const [unsplashResults, setUnsplashResults] = useState<
    { id: string; thumb: string; regular: string; alt: string; photographer: string; photographerUrl: string }[]
  >([]);
  const [unsplashLoading, setUnsplashLoading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState({
    title: "",
    slug: "",
    excerpt: "",
    content: "",
    coverImage: "",
    status: "draft" as "draft" | "published",
    tags: "",
    metaTitle: "",
    metaDescription: "",
  });

  useEffect(() => {
    loadPosts();
  }, []);

  async function loadPosts() {
    const res = await fetch("/api/admin/blog");
    const data = await res.json();
    setPosts(data.posts || []);
    setLoading(false);
  }

  function openNew() {
    setIsNew(true);
    setEditing(null);
    setForm({
      title: "",
      slug: "",
      excerpt: "",
      content: "",
      coverImage: "",
      status: "draft",
      tags: "",
      metaTitle: "",
      metaDescription: "",
    });
  }

  function openEdit(post: BlogPost) {
    setIsNew(false);
    setEditing(post);
    setForm({
      title: post.title,
      slug: post.slug,
      excerpt: post.excerpt || "",
      content: post.content,
      coverImage: post.coverImage || "",
      status: post.status,
      tags: (post.tags || []).join(", "),
      metaTitle: post.metaTitle || "",
      metaDescription: post.metaDescription || "",
    });
  }

  function closeEditor() {
    setEditing(null);
    setIsNew(false);
  }

  function autoSlug(title: string) {
    return title
      .toLowerCase()
      .replace(/ğ/g, "g")
      .replace(/ü/g, "u")
      .replace(/ş/g, "s")
      .replace(/ı/g, "i")
      .replace(/ö/g, "o")
      .replace(/ç/g, "c")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
  }

  async function handleUploadCover(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const fd = new FormData();
    fd.append("file", file);
    fd.append("type", "thumbnail");
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    if (res.ok) {
      const data = await res.json();
      setForm((f) => ({ ...f, coverImage: data.url }));
    }
    setUploading(false);
  }

  async function searchUnsplash(query?: string) {
    const q = (query ?? unsplashQuery).trim();
    if (!q) return;
    setUnsplashLoading(true);
    try {
      const res = await fetch(`/api/admin/unsplash?q=${encodeURIComponent(q)}`);
      if (res.ok) {
        const data = await res.json();
        setUnsplashResults(data.results || []);
      }
    } catch {
      // silently fail
    } finally {
      setUnsplashLoading(false);
    }
  }

  function selectUnsplashPhoto(photo: (typeof unsplashResults)[number]) {
    setForm((f) => ({ ...f, coverImage: photo.regular }));
    setShowUnsplash(false);
    setUnsplashResults([]);
    setUnsplashQuery("");
  }

  function openUnsplashWithTitle() {
    setShowUnsplash(true);
    // Auto-search with blog post title if available
    if (form.title.trim()) {
      setUnsplashQuery(form.title.trim());
      searchUnsplash(form.title.trim());
    }
  }

  async function handleSave() {
    setSaving(true);
    const payload = {
      ...form,
      tags: form.tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      ...(editing ? { id: editing.id } : {}),
    };

    const method = isNew ? "POST" : "PUT";
    await fetch("/api/admin/blog", {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    await loadPosts();
    closeEditor();
    setSaving(false);
  }

  async function handleDelete(id: string) {
    if (!confirm("Bu yazıyı silmek istediğine emin misin?")) return;
    await fetch(`/api/admin/blog?id=${id}`, { method: "DELETE" });
    await loadPosts();
  }

  const showEditor = isNew || editing;

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <Link
            href="/tpanel/studio"
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/5 hover:bg-white/10 transition-colors"
          >
            <IconArrowLeft className="h-4 w-4" />
          </Link>
          <h1 className="text-xl font-bold">Blog Yönetimi</h1>
        </div>
        {!showEditor && (
          <button
            onClick={openNew}
            className="flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2 text-sm font-medium hover:bg-brand-700 transition-colors"
          >
            <IconPlus className="h-4 w-4" /> Yeni Yazı
          </button>
        )}
      </div>

      {/* Editor */}
      {showEditor && (
        <div className="rounded-2xl border border-white/10 bg-zinc-900 p-6 mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold">
              {isNew ? "Yeni Blog Yazısı" : "Yazıyı Düzenle"}
            </h2>
            <button onClick={closeEditor} className="text-zinc-500 hover:text-white">
              <IconX className="h-5 w-5" />
            </button>
          </div>

          <div className="space-y-4">
            {/* Title */}
            <div>
              <label className="text-xs text-zinc-500 mb-1 block">Başlık</label>
              <input
                value={form.title}
                onChange={(e) => {
                  const title = e.target.value;
                  setForm((f) => ({
                    ...f,
                    title,
                    slug: isNew ? autoSlug(title) : f.slug,
                  }));
                }}
                className="w-full rounded-xl bg-zinc-800 border border-white/10 px-4 py-2.5 text-sm focus:outline-none focus:border-brand-500"
                placeholder="Blog yazısı başlığı"
              />
            </div>

            {/* Slug */}
            <div>
              <label className="text-xs text-zinc-500 mb-1 block">Slug</label>
              <input
                value={form.slug}
                onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
                className="w-full rounded-xl bg-zinc-800 border border-white/10 px-4 py-2.5 text-sm font-mono focus:outline-none focus:border-brand-500"
                placeholder="blog-yazisi-slug"
              />
            </div>

            {/* Cover Image */}
            <div>
              <label className="text-xs text-zinc-500 mb-1 block">Kapak Görseli</label>
              <div className="flex items-center gap-3 flex-wrap">
                {form.coverImage && (
                  <img
                    src={form.coverImage}
                    alt="Kapak"
                    className="h-20 w-32 rounded-lg object-cover"
                  />
                )}
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleUploadCover}
                />
                <button
                  onClick={() => fileRef.current?.click()}
                  disabled={uploading}
                  className="flex items-center gap-2 rounded-xl bg-zinc-800 border border-white/10 px-4 py-2.5 text-sm hover:bg-zinc-700 transition-colors disabled:opacity-50"
                >
                  {uploading ? (
                    <IconLoader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <ImageIcon className="h-4 w-4" />
                  )}
                  Yükle
                </button>
                <button
                  onClick={openUnsplashWithTitle}
                  className="flex items-center gap-2 rounded-xl bg-zinc-800 border border-white/10 px-4 py-2.5 text-sm hover:bg-zinc-700 transition-colors"
                >
                  <IconSearch className="h-4 w-4" />
                  Unsplash
                </button>
                {form.coverImage && (
                  <button
                    onClick={() => setForm((f) => ({ ...f, coverImage: "" }))}
                    className="text-xs text-red-400 hover:text-red-300"
                  >
                    Kaldır
                  </button>
                )}
              </div>

              {/* Unsplash IconSearch Panel */}
              {showUnsplash && (
                <div className="mt-3 rounded-xl border border-white/10 bg-zinc-800 p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <input
                      value={unsplashQuery}
                      onChange={(e) => setUnsplashQuery(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && searchUnsplash()}
                      placeholder="Görsel ara..."
                      className="flex-1 rounded-lg bg-zinc-900 border border-white/10 px-3 py-2 text-sm focus:outline-none focus:border-brand-500"
                    />
                    <button
                      onClick={() => searchUnsplash()}
                      disabled={unsplashLoading || !unsplashQuery.trim()}
                      className="flex items-center gap-1.5 rounded-lg bg-brand-600 px-3 py-2 text-sm font-medium hover:bg-brand-700 transition-colors disabled:opacity-50"
                    >
                      {unsplashLoading ? <IconLoader2 className="h-3.5 w-3.5 animate-spin" /> : <IconSearch className="h-3.5 w-3.5" />}
                      Ara
                    </button>
                    <button
                      onClick={() => { setShowUnsplash(false); setUnsplashResults([]); setUnsplashQuery(""); }}
                      className="text-zinc-500 hover:text-white p-1.5"
                    >
                      <IconX className="h-4 w-4" />
                    </button>
                  </div>

                  {unsplashResults.length > 0 && (
                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 max-h-64 overflow-y-auto">
                      {unsplashResults.map((photo) => (
                        <button
                          key={photo.id}
                          onClick={() => selectUnsplashPhoto(photo)}
                          className="group relative aspect-video rounded-lg overflow-hidden border border-transparent hover:border-brand-500 transition-colors"
                        >
                          <img
                            src={photo.thumb}
                            alt={photo.alt}
                            className="h-full w-full object-cover"
                          />
                          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors flex items-end justify-start p-1.5">
                            <span className="text-[9px] text-white/0 group-hover:text-white/80 truncate transition-colors">
                              {photo.photographer}
                            </span>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}

                  {unsplashResults.length === 0 && !unsplashLoading && unsplashQuery && (
                    <p className="text-xs text-zinc-500 text-center py-4">Sonuç bulunamadı.</p>
                  )}

                  <p className="text-[10px] text-zinc-600 mt-2">
                    Fotoğraflar{" "}
                    <a href="https://unsplash.com" target="_blank" rel="noopener noreferrer" className="underline hover:text-zinc-400">
                      Unsplash
                    </a>
                    &apos;ten sağlanmaktadır.
                  </p>
                </div>
              )}
            </div>

            {/* Excerpt */}
            <div>
              <label className="text-xs text-zinc-500 mb-1 block">Özet</label>
              <textarea
                value={form.excerpt}
                onChange={(e) => setForm((f) => ({ ...f, excerpt: e.target.value }))}
                rows={2}
                className="w-full rounded-xl bg-zinc-800 border border-white/10 px-4 py-2.5 text-sm focus:outline-none focus:border-brand-500 resize-none"
                placeholder="Kısa açıklama (SEO description olarak da kullanılır)"
              />
            </div>

            {/* Content */}
            <div>
              <label className="text-xs text-zinc-500 mb-1 block">
                İçerik (HTML destekli)
              </label>
              <textarea
                value={form.content}
                onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))}
                rows={16}
                className="w-full rounded-xl bg-zinc-800 border border-white/10 px-4 py-3 text-sm font-mono leading-relaxed focus:outline-none focus:border-brand-500 resize-y"
                placeholder="<h2>Alt başlık</h2><p>Paragraf...</p>"
              />
            </div>

            {/* Tags */}
            <div>
              <label className="text-xs text-zinc-500 mb-1 block">
                Etiketler (virgülle ayır)
              </label>
              <input
                value={form.tags}
                onChange={(e) => setForm((f) => ({ ...f, tags: e.target.value }))}
                className="w-full rounded-xl bg-zinc-800 border border-white/10 px-4 py-2.5 text-sm focus:outline-none focus:border-brand-500"
                placeholder="seo, bio-link, sosyal-medya"
              />
            </div>

            {/* SEO Fields */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-xs text-zinc-500 mb-1 block">
                  Meta Başlık (opsiyonel)
                </label>
                <input
                  value={form.metaTitle}
                  onChange={(e) => setForm((f) => ({ ...f, metaTitle: e.target.value }))}
                  className="w-full rounded-xl bg-zinc-800 border border-white/10 px-4 py-2.5 text-sm focus:outline-none focus:border-brand-500"
                  placeholder="Özel meta title (boşsa başlık kullanılır)"
                />
              </div>
              <div>
                <label className="text-xs text-zinc-500 mb-1 block">
                  Meta Açıklama (opsiyonel)
                </label>
                <input
                  value={form.metaDescription}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, metaDescription: e.target.value }))
                  }
                  className="w-full rounded-xl bg-zinc-800 border border-white/10 px-4 py-2.5 text-sm focus:outline-none focus:border-brand-500"
                  placeholder="Özel meta description (boşsa özet kullanılır)"
                />
              </div>
            </div>

            {/* Status + IconDeviceFloppy */}
            <div className="flex items-center justify-between pt-4 border-t border-white/5">
              <select
                value={form.status}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    status: e.target.value as "draft" | "published",
                  }))
                }
                className="rounded-xl bg-zinc-800 border border-white/10 px-4 py-2.5 text-sm focus:outline-none focus:border-brand-500"
              >
                <option value="draft">Taslak</option>
                <option value="published">Yayında</option>
              </select>

              <button
                onClick={handleSave}
                disabled={saving || !form.title || !form.content}
                className="flex items-center gap-2 rounded-xl bg-brand-600 px-6 py-2.5 text-sm font-medium hover:bg-brand-700 transition-colors disabled:opacity-50"
              >
                {saving ? (
                  <IconLoader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <IconDeviceFloppy className="h-4 w-4" />
                )}
                Kaydet
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Posts list */}
      {loading ? (
        <div className="flex justify-center py-12">
          <IconLoader2 className="h-6 w-6 animate-spin text-zinc-500" />
        </div>
      ) : posts.length === 0 && !showEditor ? (
        <div className="text-center py-16">
          <p className="text-zinc-500 mb-4">Henüz blog yazısı yok.</p>
          <button
            onClick={openNew}
            className="text-sm text-brand-400 hover:text-brand-300"
          >
            İlk yazıyı oluştur
          </button>
        </div>
      ) : (
        <div className="space-y-2">
          {posts.map((post) => (
            <div
              key={post.id}
              className="flex items-center gap-4 rounded-xl border border-white/5 bg-zinc-900 p-4 hover:border-white/10 transition-colors"
            >
              {post.coverImage && (
                <img
                  src={post.coverImage}
                  alt=""
                  className="h-12 w-20 rounded-lg object-cover flex-shrink-0"
                />
              )}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{post.title}</p>
                <div className="flex items-center gap-2 mt-1">
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full ${
                      post.status === "published"
                        ? "bg-emerald-500/10 text-emerald-400"
                        : "bg-zinc-700 text-zinc-400"
                    }`}
                  >
                    {post.status === "published" ? "Yayında" : "Taslak"}
                  </span>
                  <span className="text-xs text-zinc-600">
                    /blog/{post.slug}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <a
                  href={`/blog/${post.slug}`}
                  target="_blank"
                  rel="noopener"
                  className="p-2 rounded-lg hover:bg-white/5 text-zinc-500 hover:text-white transition-colors"
                >
                  <IconEye className="h-4 w-4" />
                </a>
                <button
                  onClick={() => openEdit(post)}
                  className="p-2 rounded-lg hover:bg-white/5 text-zinc-500 hover:text-white transition-colors"
                >
                  <IconPencil className="h-4 w-4" />
                </button>
                <button
                  onClick={() => handleDelete(post.id)}
                  className="p-2 rounded-lg hover:bg-red-500/10 text-zinc-500 hover:text-red-400 transition-colors"
                >
                  <IconTrash className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
