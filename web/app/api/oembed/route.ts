import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const url = req.nextUrl.searchParams.get("url");
  if (!url) {
    return NextResponse.json({ error: "url required" }, { status: 400 });
  }

  try {
    // Spotify oEmbed (no auth needed)
    if (url.includes("spotify.com") || url.includes("spotify.link")) {
      const res = await fetch(
        `https://open.spotify.com/oembed?url=${encodeURIComponent(url)}`,
        { next: { revalidate: 86400 } }
      );
      if (res.ok) {
        const data = await res.json();
        return NextResponse.json({
          title: data.title || null,
          thumbnail: data.thumbnail_url || null,
          provider: "spotify",
        });
      }
    }

    // YouTube / YouTube Music - use oEmbed API for metadata
    if (
      url.includes("youtube.com") ||
      url.includes("youtu.be") ||
      url.includes("music.youtube.com")
    ) {
      let videoId: string | null = null;
      try {
        const parsed = new URL(url);
        videoId =
          parsed.searchParams.get("v") ||
          (parsed.hostname === "youtu.be" ? parsed.pathname.slice(1).split("/")[0].split("?")[0] : null);
      } catch {}

      if (videoId) {
        // Try YouTube oEmbed for title + thumbnail
        try {
          const ytOembed = await fetch(
            `https://www.youtube.com/oembed?url=${encodeURIComponent(`https://www.youtube.com/watch?v=${videoId}`)}&format=json`,
            { next: { revalidate: 86400 } }
          );
          if (ytOembed.ok) {
            const ytData = await ytOembed.json();
            return NextResponse.json({
              title: ytData.title || null,
              thumbnail: ytData.thumbnail_url || `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`,
              provider: "youtube",
            });
          }
        } catch {}

        // Fallback to direct thumbnail URL
        return NextResponse.json({
          title: null,
          thumbnail: `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`,
          provider: "youtube",
        });
      }
    }

    return NextResponse.json({ title: null, thumbnail: null });
  } catch {
    return NextResponse.json({ title: null, thumbnail: null });
  }
}
