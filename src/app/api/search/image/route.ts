import { NextResponse } from "next/server";
import sharp from "sharp";
import {
  buildRateLimitHeaders,
  checkRateLimit,
  getClientIp,
} from "@/lib/security/rate-limit";
import { searchCatalogByVisualColor } from "@/services/search";

export const runtime = "nodejs";

const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_MIME = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
]);

export async function POST(request: Request) {
  const rl = checkRateLimit({
    key: `image-search:${getClientIp(request)}`,
    limit: 20,
    windowMs: 5 * 60 * 1000,
  });
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Trop d'analyses d'image consécutives. Patientez quelques instants." },
      { status: 429, headers: buildRateLimitHeaders(rl) }
    );
  }

  try {
    const formData = await request.formData();
    const file = formData.get("image");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Veuillez sélectionner une image à analyser." },
        { status: 400 }
      );
    }

    if (!ALLOWED_MIME.has(file.type)) {
      return NextResponse.json(
        { error: "Format non supporté (JPEG, PNG, WebP ou AVIF requis)." },
        { status: 400 }
      );
    }

    if (file.size > MAX_IMAGE_BYTES) {
      return NextResponse.json(
        { error: "L'image dépasse la limite de 5 Mo." },
        { status: 413 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const stats = await sharp(buffer).stats();
    const { r, g, b } = stats.dominant;

    const searchRes = await searchCatalogByVisualColor({
      dominantRgb: [r, g, b],
      hintKeywords: file.name,
      limit: 8,
    });

    return NextResponse.json(searchRes, { status: 200 });
  } catch (error) {
    console.error("POST /api/search/image error:", error);
    return NextResponse.json(
      { error: "Impossible d'analyser l'image fournie." },
      { status: 500 }
    );
  }
}
