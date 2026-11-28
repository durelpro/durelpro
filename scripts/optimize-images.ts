import { createHash } from "node:crypto";
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { AUDITED_ARTICLES } from "../src/config/site";
import { ILLUSTRATIVE_BLUEPRINTS } from "../src/lib/media/blueprints";
import { assessCutoutReadiness } from "../src/lib/media/cutout";
import type { PresentationMode } from "../src/lib/media/providers";

interface SharpPipeline {
  metadata(): Promise<{ width?: number; height?: number }>;
  resize(options: { width?: number; withoutEnlargement?: boolean }): SharpPipeline;
  blur(sigma?: number): SharpPipeline;
  webp(options?: { quality?: number }): SharpPipeline;
  avif(options?: { quality?: number }): SharpPipeline;
  toBuffer(): Promise<Buffer>;
}

type SharpFactory = (input: Buffer) => SharpPipeline;

const rootRequire = createRequire(import.meta.url);
const nextRequire = createRequire(rootRequire.resolve("next"));
// Reuse Next.js bundled sharp so we never add duplicate native dependencies
const sharp = nextRequire("sharp") as SharpFactory;

export interface OptimizedMediaEntry {
  id: string;
  sourcePath: string;
  sha256: string;
  isAiGenerated: boolean;
  presentationMode: PresentationMode;
  originalBytes: number;
  width: number;
  height: number;
  webpUrl: string;
  webpSmallUrl: string;
  avifUrl: string;
  webpBytes: number;
  avifBytes: number;
  lqipDataUri: string;
  cutoutReady: boolean;
  cutoutProfile: "studio-clean" | "outdoor-or-busy" | "vector-illustrative";
}

export interface MediaManifest {
  generatedAt: string;
  originalsPreserved: true;
  duplicatesExcluded: Array<{ duplicateFile: string; canonicalFile: string; sha256: string }>;
  entries: Record<string, OptimizedMediaEntry>;
}

async function optimizeSingleImage(params: {
  id: string;
  absSourcePath: string;
  relSourcePath: string;
  isAiGenerated: boolean;
  presentationMode: PresentationMode;
  outDir: string;
}): Promise<OptimizedMediaEntry> {
  const { id, absSourcePath, relSourcePath, isAiGenerated, presentationMode, outDir } = params;
  const rawBuffer = await readFile(absSourcePath);
  const sha256 = createHash("sha256").update(rawBuffer).digest("hex").slice(0, 12);

  const instance = sharp(rawBuffer);
  const meta = await instance.metadata();
  const width = meta.width ?? 512;
  const height = meta.height ?? 512;

  const webpMainName = `${id}-800.webp`;
  const webpSmallName = `${id}-400.webp`;
  const avifMainName = `${id}-800.avif`;

  const webpMainBuf = await sharp(rawBuffer)
    .resize({ width: 800, withoutEnlargement: true })
    .webp({ quality: 82 })
    .toBuffer();

  const webpSmallBuf = await sharp(rawBuffer)
    .resize({ width: 400, withoutEnlargement: true })
    .webp({ quality: 78 })
    .toBuffer();

  const avifMainBuf = await sharp(rawBuffer)
    .resize({ width: 800, withoutEnlargement: true })
    .avif({ quality: 65 })
    .toBuffer();

  const lqipBuf = await sharp(rawBuffer)
    .resize({ width: 24 })
    .blur(1.5)
    .webp({ quality: 45 })
    .toBuffer();

  await Promise.all([
    writeFile(path.join(outDir, webpMainName), webpMainBuf),
    writeFile(path.join(outDir, webpSmallName), webpSmallBuf),
    writeFile(path.join(outDir, avifMainName), avifMainBuf),
  ]);

  const cutout = assessCutoutReadiness({ id, isAiGenerated, width, height });

  return {
    id,
    sourcePath: relSourcePath,
    sha256,
    isAiGenerated,
    presentationMode,
    originalBytes: rawBuffer.byteLength,
    width,
    height,
    webpUrl: `/media/optimized/${webpMainName}`,
    webpSmallUrl: `/media/optimized/${webpSmallName}`,
    avifUrl: `/media/optimized/${avifMainName}`,
    webpBytes: webpMainBuf.byteLength,
    avifBytes: avifMainBuf.byteLength,
    lqipDataUri: `data:image/webp;base64,${lqipBuf.toString("base64")}`,
    cutoutReady: cutout.eligible,
    cutoutProfile: cutout.backgroundProfile,
  };
}

async function main() {
  const root = process.cwd();
  const articlesDir = path.join(root, "articles");
  const outDir = path.join(root, "public", "media", "optimized");
  const manifestOutDir = path.join(root, "src", "generated");

  await mkdir(outDir, { recursive: true });
  await mkdir(manifestOutDir, { recursive: true });

  // 1. Scan /articles root for exact SHA-256 duplicates without touching any original file
  const dirEntries = await readdir(articlesDir, { withFileTypes: true });
  const seenHashes = new Map<string, string>();
  const duplicatesExcluded: MediaManifest["duplicatesExcluded"] = [];

  const canonicalOriginalNames = new Set(
    AUDITED_ARTICLES.map((a) => path.basename(a.sourceFile))
  );

  // Register canonical originals first
  for (const item of AUDITED_ARTICLES) {
    const fileName = path.basename(item.sourceFile);
    const buf = await readFile(path.join(articlesDir, fileName));
    const hash = createHash("sha256").update(buf).digest("hex").slice(0, 12);
    seenHashes.set(hash, fileName);
  }

  for (const entry of dirEntries) {
    if (!entry.isFile()) continue;
    if (canonicalOriginalNames.has(entry.name)) continue;
    const buf = await readFile(path.join(articlesDir, entry.name));
    const hash = createHash("sha256").update(buf).digest("hex").slice(0, 12);
    const canonical = seenHashes.get(hash);
    if (canonical) {
      duplicatesExcluded.push({
        duplicateFile: `articles/${entry.name}`,
        canonicalFile: `articles/${canonical}`,
        sha256: hash,
      });
    }
  }

  const entries: Record<string, OptimizedMediaEntry> = {};

  // 2. Optimize the 10 unique original owner photos (READ-ONLY)
  for (const item of AUDITED_ARTICLES) {
    const absPath = path.join(root, item.sourceFile);
    const optimized = await optimizeSingleImage({
      id: item.id,
      absSourcePath: absPath,
      relSourcePath: item.sourceFile,
      isAiGenerated: false,
      presentationMode: "footwear-pedestal",
      outDir,
    });
    entries[item.id] = optimized;
    console.log(
      `  ✓ Original ${item.sourceFile} → WebP ${(optimized.webpBytes / 1024).toFixed(1)} KB | AVIF ${(optimized.avifBytes / 1024).toFixed(1)} KB`
    );
  }

  // 3. Optimize the illustrative generated visuals in /articles/generes/
  for (const bp of ILLUSTRATIVE_BLUEPRINTS) {
    const relPath = `articles/generes/${bp.filename}`;
    const absPath = path.join(root, relPath);
    const optimized = await optimizeSingleImage({
      id: bp.id,
      absSourcePath: absPath,
      relSourcePath: relPath,
      isAiGenerated: true,
      presentationMode: bp.presentationMode,
      outDir,
    });
    entries[bp.id] = optimized;
    console.log(
      `  ✓ Illustrative ${relPath} → WebP ${(optimized.webpBytes / 1024).toFixed(1)} KB | AVIF ${(optimized.avifBytes / 1024).toFixed(1)} KB`
    );
  }

  const manifest: MediaManifest = {
    generatedAt: new Date().toISOString(),
    originalsPreserved: true,
    duplicatesExcluded,
    entries,
  };

  await writeFile(
    path.join(manifestOutDir, "media-manifest.json"),
    JSON.stringify(manifest, null, 2) + "\n",
    "utf8"
  );

  console.log(
    `[optimize-images] Done: ${Object.keys(entries).length} assets optimized (WebP + AVIF + LQIP), ${duplicatesExcluded.length} duplicates excluded, all originals preserved.`
  );
}

main().catch((err) => {
  console.error("[optimize-images] Error:", err);
  process.exit(1);
});
