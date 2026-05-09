import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";

const ADMIN_IDS = (process.env.ADMIN_CLERK_IDS || "").split(",").map((s) => s.trim());

export async function GET(request: NextRequest) {
  const { userId } = await auth();
  if (!userId || !ADMIN_IDS.includes(userId)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const accessKey = process.env.UNSPLASH_ACCESS_KEY;
  if (!accessKey) {
    return NextResponse.json(
      { error: "UNSPLASH_ACCESS_KEY tanımlı değil." },
      { status: 500 }
    );
  }

  const query = request.nextUrl.searchParams.get("q") || "";
  const page = request.nextUrl.searchParams.get("page") || "1";

  if (!query.trim()) {
    return NextResponse.json({ results: [], total: 0 });
  }

  const url = new URL("https://api.unsplash.com/search/photos");
  url.searchParams.set("query", query);
  url.searchParams.set("page", page);
  url.searchParams.set("per_page", "12");
  url.searchParams.set("orientation", "landscape");

  const res = await fetch(url.toString(), {
    headers: { Authorization: `Client-ID ${accessKey}` },
  });

  if (!res.ok) {
    return NextResponse.json(
      { error: "Unsplash API hatası." },
      { status: res.status }
    );
  }

  const data = await res.json();

  const results = data.results.map(
    (photo: {
      id: string;
      urls: { small: string; regular: string };
      alt_description: string | null;
      user: { name: string; links: { html: string } };
    }) => ({
      id: photo.id,
      thumb: photo.urls.small,
      regular: photo.urls.regular,
      alt: photo.alt_description || "",
      photographer: photo.user.name,
      photographerUrl: photo.user.links.html,
    })
  );

  return NextResponse.json({
    results,
    total: data.total,
    totalPages: data.total_pages,
  });
}
