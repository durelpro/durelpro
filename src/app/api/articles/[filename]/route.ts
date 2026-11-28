import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { AUDITED_ARTICLES } from "@/config/site";

const ALLOWED_FILES = new Set(
  AUDITED_ARTICLES.map((item) => path.basename(item.sourceFile))
);

export async function GET(
  _request: Request,
  context: { params: Promise<{ filename: string }> }
) {
  const { filename } = await context.params;
  const safeName = path.basename(filename);

  if (!ALLOWED_FILES.has(safeName)) {
    return NextResponse.json(
      { error: "Article image not found" },
      { status: 404 }
    );
  }

  try {
    const filePath = path.join(process.cwd(), "articles", safeName);
    const buffer = await readFile(filePath);
    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type": "image/jpeg",
        "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to read image" },
      { status: 404 }
    );
  }
}
