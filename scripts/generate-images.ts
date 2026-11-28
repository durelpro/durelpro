import { createHash } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { ILLUSTRATIVE_BLUEPRINTS } from "../src/lib/media/blueprints";
import { resolveActiveImageProvider } from "../src/lib/media/providers";

interface GeneratedRecord {
  id: string;
  slug: string;
  modelName: string;
  brand: string;
  categorySlug: string;
  presentationMode: string;
  filePath: string;
  sha256: string;
  bytes: number;
  providerUsed: string;
  isAiGenerated: true;
  label: "Visuel illustratif";
}

async function main() {
  const root = process.cwd();
  const outputDir = path.join(root, "articles", "generes");
  await mkdir(outputDir, { recursive: true });

  const requestedProvider = process.argv[2] ?? process.env.AI_PROVIDER ?? "procedural";
  const { provider, fellBackToProcedural, reason } =
    resolveActiveImageProvider(requestedProvider);

  console.log(`[generate-images] Active provider: ${provider.name}`);
  if (fellBackToProcedural && reason) {
    console.log(`[generate-images] Fallback notice: ${reason}`);
  }

  const records: GeneratedRecord[] = [];

  for (const blueprint of ILLUSTRATIVE_BLUEPRINTS) {
    const result = await provider.generate(blueprint);
    const baseName = path.parse(blueprint.filename).name;
    const finalName = `${baseName}.${result.extension}`;
    const absPath = path.join(outputDir, finalName);

    await writeFile(absPath, result.buffer);
    const sha256 = createHash("sha256").update(result.buffer).digest("hex").slice(0, 12);

    records.push({
      id: blueprint.id,
      slug: blueprint.slug,
      modelName: blueprint.modelName,
      brand: blueprint.brand,
      categorySlug: blueprint.categorySlug,
      presentationMode: blueprint.presentationMode,
      filePath: `articles/generes/${finalName}`,
      sha256,
      bytes: result.buffer.byteLength,
      providerUsed: result.providerUsed,
      isAiGenerated: true,
      label: "Visuel illustratif",
    });

    console.log(`  ✓ Generated articles/generes/${finalName} (${result.buffer.byteLength} B)`);
  }

  const manifestPath = path.join(outputDir, "manifest.json");
  await writeFile(
    manifestPath,
    JSON.stringify(
      {
        generatedAt: new Date().toISOString(),
        providerUsed: provider.name,
        isAiGenerated: true,
        notice:
          "Tous les visuels dans /articles/generes sont des visuels illustratifs (isAiGenerated = true) et ne remplacent jamais les photographies originales du propriétaire dans /articles.",
        items: records,
      },
      null,
      2
    ) + "\n",
    "utf8"
  );

  console.log(`[generate-images] Wrote ${records.length} illustrative assets to articles/generes/.`);
}

main().catch((err) => {
  console.error("[generate-images] Error:", err);
  process.exit(1);
});
