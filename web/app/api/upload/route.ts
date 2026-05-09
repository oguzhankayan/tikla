import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { uploadToR2 } from "@/lib/r2";

export async function POST(request: NextRequest) {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) return NextResponse.json({ error: "Oturum süresi dolmuş. Lütfen sayfayı yenileyin." }, { status: 401 });

    const [user] = await db.select().from(users).where(eq(users.clerkId, clerkId));
    if (!user) return NextResponse.json({ error: "Kullanıcı bulunamadı." }, { status: 404 });

    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const uploadType = (formData.get("type") as string) || "avatar";
    if (!file) return NextResponse.json({ error: "Dosya seçilmedi." }, { status: 400 });

    // Validate file type and size
    const allowedImageTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    const allowedVideoTypes = ["video/mp4", "video/webm", "video/quicktime"];
    const isVideo = uploadType === "video";
    const allowedTypes = isVideo ? allowedVideoTypes : allowedImageTypes;

    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { error: isVideo ? "Geçersiz video formatı. MP4, WebM veya MOV kullanın." : "Geçersiz dosya formatı. JPG, PNG, WebP veya GIF kullanın." },
        { status: 400 },
      );
    }
    const maxSize = isVideo ? 20 * 1024 * 1024 : 5 * 1024 * 1024;
    if (file.size > maxSize) {
      const sizeMB = (file.size / (1024 * 1024)).toFixed(1);
      return NextResponse.json({ error: `Dosya çok büyük (${sizeMB}MB). Maksimum ${isVideo ? "20" : "5"}MB yüklenebilir.` }, { status: 400 });
    }

    // Determine folder
    const folderMap: Record<string, string> = {
      avatar: `avatars/${user.id}`,
      "page-avatar": `avatars/${user.id}`,
      thumbnail: `thumbnails/${user.id}`,
      video: `videos/${user.id}`,
    };
    const folder = folderMap[uploadType] || `uploads/${user.id}`;

    // Upload to R2 (with Sharp resize for images)
    const imageUrl = await uploadToR2(file, folder, isVideo);

    // Only update user avatar in DB when uploading a profile photo (not page-specific avatars)
    if (uploadType === "avatar") {
      await db
        .update(users)
        .set({ avatarUrl: imageUrl, updatedAt: new Date() })
        .where(eq(users.id, user.id));
    }

    return NextResponse.json({ url: imageUrl });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error("Upload error:", message, error);
    return NextResponse.json({ error: `Dosya yüklenirken hata: ${message}` }, { status: 500 });
  }
}
