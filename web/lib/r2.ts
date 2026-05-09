import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import sharp from "sharp";

/** Lazy-initialized S3 client — avoids crash if env vars missing at import time */
let _s3: S3Client | null = null;

function getS3Client(): S3Client {
  if (_s3) return _s3;

  const accountId = process.env.R2_ACCOUNT_ID;
  const accessKeyId = process.env.R2_ACCESS_KEY_ID;
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;

  if (!accountId || !accessKeyId || !secretAccessKey) {
    throw new Error(
      `R2 yapılandırması eksik: ${[
        !accountId && "R2_ACCOUNT_ID",
        !accessKeyId && "R2_ACCESS_KEY_ID",
        !secretAccessKey && "R2_SECRET_ACCESS_KEY",
      ].filter(Boolean).join(", ")} tanımlı değil`,
    );
  }

  _s3 = new S3Client({
    region: "auto",
    endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
    credentials: { accessKeyId, secretAccessKey },
  });

  return _s3;
}

/** Image size variants generated at upload time */
const IMAGE_VARIANTS = {
  sm: 64,   // link button icons, small thumbnails
  md: 400,  // medium cards, blur backgrounds
  lg: 672,  // big cards, avatars, full-width images
} as const;

type VariantKey = keyof typeof IMAGE_VARIANTS;

/**
 * Upload a file to R2.
 * - Images: resized to multiple variants (sm/md/lg) as WebP + original kept.
 * - Videos: uploaded as-is.
 *
 * Returns the public base URL (without variant suffix).
 * Use `getImageUrl(baseUrl, "lg")` to get the variant URL.
 */
export async function uploadToR2(
  file: File,
  folder: string,
  isVideo: boolean,
): Promise<string> {
  const bucketName = process.env.R2_BUCKET_NAME;
  const publicUrl = process.env.R2_PUBLIC_URL;

  if (!bucketName || !publicUrl) {
    throw new Error(
      `R2 yapılandırması eksik: ${[
        !bucketName && "R2_BUCKET_NAME",
        !publicUrl && "R2_PUBLIC_URL",
      ].filter(Boolean).join(", ")} tanımlı değil`,
    );
  }

  const s3 = getS3Client();
  const buffer = Buffer.from(await file.arrayBuffer());
  const ext = file.name.split(".").pop()?.toLowerCase() || "bin";
  const id = crypto.randomUUID();
  const basePath = `${folder}/${id}`;

  if (isVideo) {
    const key = `${basePath}.${ext}`;
    await s3.send(
      new PutObjectCommand({
        Bucket: bucketName,
        Key: key,
        Body: buffer,
        ContentType: file.type,
      }),
    );
    return `${publicUrl}/${key}`;
  }

  // Upload original
  const originalKey = `${basePath}_original.webp`;
  const originalWebp = await sharp(buffer).webp({ quality: 85 }).toBuffer();
  await s3.send(
    new PutObjectCommand({
      Bucket: bucketName,
      Key: originalKey,
      Body: originalWebp,
      ContentType: "image/webp",
    }),
  );

  // Upload resized variants in parallel
  const variantUploads = (Object.entries(IMAGE_VARIANTS) as [VariantKey, number][]).map(
    async ([suffix, width]) => {
      const resized = await sharp(buffer)
        .resize(width, width, { fit: "cover", withoutEnlargement: true })
        .webp({ quality: 80 })
        .toBuffer();

      const key = `${basePath}_${suffix}.webp`;
      await s3.send(
        new PutObjectCommand({
          Bucket: bucketName,
          Key: key,
          Body: resized,
          ContentType: "image/webp",
        }),
      );
    },
  );

  await Promise.all(variantUploads);

  // Return the lg variant URL — this is the default display size.
  // getImageUrl() can swap the suffix for other variants as needed.
  // Storing a real file URL means it works even without getImageUrl().
  return `${publicUrl}/${basePath}_lg.webp`;
}
