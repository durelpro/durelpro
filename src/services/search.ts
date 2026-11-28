import { prisma } from "@/lib/db/prisma";
import type { SearchQueryInput } from "@/lib/validation/phase6";

export interface SearchProductResult {
  readonly id: string;
  readonly slug: string;
  readonly name: string;
  readonly brand: string;
  readonly categorySlug: string;
  readonly categoryNameFr: string;
  readonly descriptionFr: string;
  readonly imageUrl: string | null;
  readonly isAiGenerated: boolean;
  readonly isDemoData: boolean;
  readonly minPriceXaf: number | null;
  readonly totalAvailableStock: number;
  readonly colors: ReadonlyArray<{ readonly name: string; readonly hex: string }>;
  readonly sizes: readonly string[];
  readonly matchReason?: string;
}

export interface SearchFacets {
  readonly categories: ReadonlyArray<{ readonly slug: string; readonly nameFr: string }>;
  readonly colors: ReadonlyArray<{ readonly name: string; readonly hex: string }>;
  readonly sizes: readonly string[];
}

export function hexToRgb(hex: string): [number, number, number] | null {
  const cleaned = hex.replace("#", "").trim();
  if (!/^[0-9a-fA-F]{6}$/.test(cleaned)) return null;
  return [
    Number.parseInt(cleaned.slice(0, 2), 16),
    Number.parseInt(cleaned.slice(2, 4), 16),
    Number.parseInt(cleaned.slice(4, 6), 16),
  ];
}

export function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return (
    "#" +
    [clamp(r), clamp(g), clamp(b)]
      .map((v) => v.toString(16).padStart(2, "0"))
      .join("")
      .toUpperCase()
  );
}

/**
 * Weighted perceptual RGB distance (redmean formula) for accurate visual color matching.
 */
export function colorDistance(
  a: readonly [number, number, number],
  b: readonly [number, number, number]
): number {
  const rMean = (a[0] + b[0]) / 2;
  const dr = a[0] - b[0];
  const dg = a[1] - b[1];
  const db = a[2] - b[2];
  return Math.sqrt(
    (2 + rMean / 256) * dr * dr +
      4 * dg * dg +
      (2 + (255 - rMean) / 256) * db * db
  );
}

/**
 * Searches real PostgreSQL catalog with multi-criteria filtering:
 * text, category, XAF price range, color, size, stock availability, and photo provenance.
 * Always prioritizes real owner photographs (isAiGenerated = false) first.
 */
export async function searchCatalog(
  input: SearchQueryInput = {}
): Promise<{
  results: SearchProductResult[];
  facets: SearchFacets;
}> {
  const allProducts = await prisma.product.findMany({
    orderBy: [{ isDemoData: "asc" }, { isFeatured: "desc" }, { createdAt: "asc" }],
    include: {
      category: true,
      images: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }] },
      variants: {
        orderBy: [{ sortOrder: "asc" }],
        include: { inventory: true },
      },
    },
  });

  // Compute live facets from real DB records
  const catMap = new Map<string, string>();
  const colorMap = new Map<string, string>();
  const sizeSet = new Set<string>();

  for (const p of allProducts) {
    catMap.set(p.category.slug, p.category.nameFr);
    for (const v of p.variants) {
      colorMap.set(v.colorName, v.colorHex);
      if (v.size && v.size !== "À définir") {
        sizeSet.add(v.size);
      }
    }
  }

  const q = input.q?.trim().toLowerCase() ?? "";
  const colorFilter = input.color?.trim().toLowerCase() ?? "";
  const sizeFilter = input.size?.trim().toLowerCase() ?? "";

  const mapped: SearchProductResult[] = [];

  for (const p of allProducts) {
    const isAiGenerated = p.images.some((img) => img.isAiGenerated);
    if (input.realPhotosOnly && isAiGenerated) continue;
    if (input.category && input.category !== "all" && p.category.slug !== input.category) {
      continue;
    }

    const totalAvailableStock = p.variants.reduce((sum, v) => {
      const qty = v.inventory?.quantity ?? 0;
      const res = v.inventory?.reservedQuantity ?? 0;
      return sum + Math.max(0, qty - res);
    }, 0);

    if (input.inStock && totalAvailableStock <= 0) continue;

    const pricedVariants = p.variants
      .map((v) => v.priceXaf)
      .filter((price) => price > 0);
    const minPriceXaf =
      pricedVariants.length > 0
        ? Math.min(...pricedVariants)
        : p.basePriceXaf ?? null;

    if (
      input.minPriceXaf !== undefined &&
      (minPriceXaf === null || minPriceXaf < input.minPriceXaf)
    ) {
      continue;
    }
    if (
      input.maxPriceXaf !== undefined &&
      (minPriceXaf === null || minPriceXaf > input.maxPriceXaf)
    ) {
      continue;
    }

    if (colorFilter) {
      const hasColor = p.variants.some((v) =>
        v.colorName.toLowerCase().includes(colorFilter)
      );
      if (!hasColor) continue;
    }

    if (sizeFilter) {
      const hasSize = p.variants.some(
        (v) => v.size.toLowerCase() === sizeFilter
      );
      if (!hasSize) continue;
    }

    if (q) {
      const haystack = [
        p.name,
        p.brand,
        p.descriptionFr,
        p.descriptionEn ?? "",
        p.category.nameFr,
        p.category.nameEn,
        ...p.variants.map((v) => `${v.colorName} ${v.sku} ${v.size}`),
      ]
        .join(" ")
        .toLowerCase();

      const terms = q.split(/\s+/).filter(Boolean);
      const matchesAll = terms.every((term) => haystack.includes(term));
      if (!matchesAll) continue;
    }

    const uniqueColors = Array.from(
      new Map(p.variants.map((v) => [v.colorName, v.colorHex])).entries()
    ).map(([name, hex]) => ({ name, hex }));

    const uniqueSizes = Array.from(new Set(p.variants.map((v) => v.size)));

    mapped.push({
      id: p.id,
      slug: p.slug,
      name: p.name,
      brand: p.brand,
      categorySlug: p.category.slug,
      categoryNameFr: p.category.nameFr,
      descriptionFr: p.descriptionFr,
      imageUrl: p.images[0]?.url ?? null,
      isAiGenerated,
      isDemoData: p.isDemoData,
      minPriceXaf,
      totalAvailableStock,
      colors: uniqueColors,
      sizes: uniqueSizes,
    });
  }

  return {
    results: mapped,
    facets: {
      categories: Array.from(catMap.entries()).map(([slug, nameFr]) => ({
        slug,
        nameFr,
      })),
      colors: Array.from(colorMap.entries()).map(([name, hex]) => ({
        name,
        hex,
      })),
      sizes: Array.from(sizeSet).sort(),
    },
  };
}

/**
 * Visual similarity search grounded in real PostgreSQL variants:
 * ranks products by perceptual RGB color distance from the uploaded image's
 * dominant color (+ optional filename keyword boost).
 */
export async function searchCatalogByVisualColor(params: {
  dominantRgb: readonly [number, number, number];
  hintKeywords?: string;
  limit?: number;
}): Promise<{
  dominantHex: string;
  results: SearchProductResult[];
}> {
  const { results } = await searchCatalog({});
  const dominantHex = rgbToHex(
    params.dominantRgb[0],
    params.dominantRgb[1],
    params.dominantRgb[2]
  );
  const hints = (params.hintKeywords ?? "")
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 3);

  const scored = results
    .map((item) => {
      let bestDist = Number.POSITIVE_INFINITY;
      let bestColorName = "";
      for (const cw of item.colors) {
        const rgb = hexToRgb(cw.hex);
        if (!rgb) continue;
        const d = colorDistance(params.dominantRgb, rgb);
        if (d < bestDist) {
          bestDist = d;
          bestColorName = cw.name;
        }
      }

      const hay = `${item.name} ${item.brand} ${item.categorySlug}`.toLowerCase();
      const keywordBonus = hints.some((h) => hay.includes(h)) ? -140 : 0;
      const realPhotoBonus = item.isAiGenerated ? 0 : -25;
      const finalScore = bestDist + keywordBonus + realPhotoBonus;

      return {
        item: {
          ...item,
          matchReason: `Proximité visuelle teinte ${dominantHex} ↔ ${bestColorName || "palette"}`,
        },
        score: finalScore,
      };
    })
    .sort((a, b) => a.score - b.score)
    .slice(0, params.limit ?? 8)
    .map((entry) => entry.item);

  return { dominantHex, results: scored };
}
