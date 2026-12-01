import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import sharp from "sharp";
import { requirePermission } from "@/lib/auth";

export const runtime = "nodejs";

const MAX_UPLOAD_BYTES = 6 * 1024 * 1024; // 6 MB
const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/avif",
]);

async function uploadToCloudinaryIfConfigured(
  webpBuffer: Buffer
): Promise<string | null> {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();

  if (!cloudName || !apiKey || !apiSecret) {
    return null;
  }

  const timestamp = Math.floor(Date.now() / 1000);
  const folder = "zapata-shop/products";
  const toSign = `folder=${folder}&timestamp=${timestamp}${apiSecret}`;
  const signature = createHash("sha1").update(toSign).digest("hex");

  const form = new FormData();
  form.append(
    "file",
    `data:image/webp;base64,${webpBuffer.toString("base64")}`
  );
  form.append("folder", folder);
  form.append("timestamp", String(timestamp));
  form.append("api_key", apiKey);
  form.append("signature", signature);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`,
    { method: "POST", body: form }
  );

  if (!response.ok) {
    return null;
  }

  const payload = (await response.json()) as { secure_url?: string };
  return typeof payload.secure_url === "string" ? payload.secure_url : null;
}

export async function POST(request: Request) {
  const perm = await requirePermission("catalog:write");
  if (!perm.ok) {
    return NextResponse.json({ error: perm.error }, { status: perm.status });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Aucun fichier image reçu." },
        { status: 400 }
      );
    }

    if (file.size <= 0 || file.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json(
        { error: "Taille d'image invalide (maximum 6 Mo)." },
        { status: 400 }
      );
    }

    if (file.type && !ALLOWED_MIME_TYPES.has(file.type.toLowerCase())) {
      return NextResponse.json(
        { error: "Format non supporté. Utilisez JPG, PNG, WebP ou AVIF." },
        { status: 400 }
      );
    }

    const inputBuffer = Buffer.from(await file.arrayBuffer());

    // Optimize image with sharp (EXIF auto-rotate, max 1200px, WebP)
    let optimized = await sharp(inputBuffer)
      .rotate()
      .resize({
        width: 1200,
        height: 1200,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality: 82 })
      .toBuffer({ resolveWithObject: true });

    // Keep embedded WebP compact for serverless DB storage if still large
    if (optimized.data.length > 350 * 1024) {
      optimized = await sharp(inputBuffer)
        .rotate()
        .resize({
          width: 960,
          height: 960,
          fit: "inside",
          withoutEnlargement: true,
        })
        .webp({ quality: 70 })
        .toBuffer({ resolveWithObject: true });
    }

    const sha256 = createHash("sha256")
      .update(optimized.data)
      .digest("hex")
      .slice(0, 16);

    const cloudinaryUrl = await uploadToCloudinaryIfConfigured(optimized.data);
    const url =
      cloudinaryUrl ??
      `data:image/webp;base64,${optimized.data.toString("base64")}`;

    return NextResponse.json(
      {
        url,
        width: optimized.info.width,
        height: optimized.info.height,
        sha256,
        sizeBytes: optimized.data.length,
        storage: cloudinaryUrl ? "cloudinary" : "inline-webp",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/admin/upload error:", error);
    return NextResponse.json(
      {
        error:
          "Impossible de traiter cette image. Vérifiez qu'il s'agit d'un fichier photo valide.",
      },
      { status: 400 }
    );
  }
}
