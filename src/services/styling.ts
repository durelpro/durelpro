import { ProductStatus } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { formatPrice } from "@/lib/currency";
import type { StylistRequestInput } from "@/lib/validation/phase9";

export type OutfitSlotKey =
  | "top"
  | "bottom"
  | "shoes"
  | "accessories"
  | "perfume"
  | "jewelry";

export const OUTFIT_SLOTS: ReadonlyArray<{
  key: OutfitSlotKey;
  labelFr: string;
  labelEn: string;
}> = [
  { key: "top", labelFr: "Haut", labelEn: "Top" },
  { key: "bottom", labelFr: "Bas", labelEn: "Bottom" },
  { key: "shoes", labelFr: "Chaussures", labelEn: "Shoes" },
  { key: "accessories", labelFr: "Accessoires", labelEn: "Accessories" },
  { key: "perfume", labelFr: "Parfums", labelEn: "Perfumes" },
  { key: "jewelry", labelFr: "Bijoux", labelEn: "Jewelry" },
];

export interface StylingCatalogItem {
  id: string;
  slug: string;
  name: string;
  brand: string;
  categorySlug: string;
  categoryNameFr: string;
  slot: OutfitSlotKey;
  imageUrl: string | null;
  isAiGenerated: boolean;
  minPriceXaf: number;
  totalAvailableStock: number;
  defaultVariantId: string | null;
  defaultVariantLabel: string | null;
  colors: Array<{ name: string; hex: string }>;
  sizes: string[];
}

export function classifyProductToSlot(
  categorySlug: string,
  groupKey: string,
  productName: string
): OutfitSlotKey {
  const slug = categorySlug.toLowerCase();
  const group = groupKey.toLowerCase();
  const name = productName.toLowerCase();

  if (
    slug.includes("basket") ||
    slug.includes("chaussure") ||
    slug.includes("boot") ||
    slug.includes("sandale") ||
    group === "chaussures"
  ) {
    return "shoes";
  }
  if (slug.includes("parfum") || name.includes("parfum") || name.includes("eau de")) {
    return "perfume";
  }
  if (
    slug.includes("bijou") ||
    slug.includes("montre") ||
    name.includes("bague") ||
    name.includes("collier") ||
    name.includes("bracelet") ||
    name.includes("montre")
  ) {
    return "jewelry";
  }
  if (
    slug.includes("accessoire") ||
    slug.includes("sac") ||
    slug.includes("ceinture") ||
    slug.includes("lunette") ||
    group === "accessoires"
  ) {
    return "accessories";
  }
  if (
    name.includes("pantalon") ||
    name.includes("jean") ||
    name.includes("short") ||
    name.includes("jupe") ||
    name.includes("jogging")
  ) {
    return "bottom";
  }
  return "top";
}

export async function getOutfitBuilderCatalog(): Promise<StylingCatalogItem[]> {
  const products = await prisma.product.findMany({
    where: { status: ProductStatus.ACTIVE },
    orderBy: [{ isFeatured: "desc" }, { createdAt: "asc" }],
    include: {
      category: true,
      images: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }] },
      variants: {
        orderBy: [{ priceXaf: "asc" }, { sortOrder: "asc" }],
        include: { inventory: true },
      },
    },
  });

  const items: StylingCatalogItem[] = [];
  for (const p of products) {
    const inStockVariants = p.variants.filter((v) => {
      const avail = Math.max(
        0,
        (v.inventory?.quantity ?? 0) - (v.inventory?.reservedQuantity ?? 0)
      );
      return v.isAvailable && avail > 0 && v.priceXaf > 0;
    });

    const allPriced = p.variants.filter((v) => v.priceXaf > 0);
    const chosenVariant = inStockVariants[0] ?? allPriced[0] ?? null;
    const minPriceXaf = chosenVariant?.priceXaf ?? p.basePriceXaf ?? 0;
    const totalAvailableStock = p.variants.reduce((acc, v) => {
      const avail = Math.max(
        0,
        (v.inventory?.quantity ?? 0) - (v.inventory?.reservedQuantity ?? 0)
      );
      return acc + avail;
    }, 0);

    const colorMap = new Map<string, string>();
    const sizeSet = new Set<string>();
    for (const v of p.variants) {
      if (!colorMap.has(v.colorName)) colorMap.set(v.colorName, v.colorHex);
      sizeSet.add(v.size);
    }

    const primaryImg = p.images[0] ?? null;

    items.push({
      id: p.id,
      slug: p.slug,
      name: p.name,
      brand: p.brand,
      categorySlug: p.category.slug,
      categoryNameFr: p.category.nameFr,
      slot: classifyProductToSlot(p.category.slug, p.category.groupKey, p.name),
      imageUrl: primaryImg?.url ?? null,
      isAiGenerated: primaryImg?.isAiGenerated ?? false,
      minPriceXaf,
      totalAvailableStock,
      defaultVariantId: chosenVariant?.id ?? null,
      defaultVariantLabel: chosenVariant
        ? `${chosenVariant.colorName} · ${chosenVariant.size}`
        : null,
      colors: [...colorMap.entries()].map(([name, hex]) => ({ name, hex })),
      sizes: [...sizeSet],
    });
  }

  return items;
}

export interface StylistOutfitProposal {
  id: string;
  title: string;
  rationaleFr: string;
  items: StylingCatalogItem[];
  totalXaf: number;
  withinBudget: boolean;
  aiMode: "deterministic" | "gemini" | "openai";
}

function scoreItemForPreferences(
  item: StylingCatalogItem,
  prefs: StylistRequestInput
): number {
  let score = 0;
  if (item.totalAvailableStock > 0) score += 20;
  if (!item.isAiGenerated) score += 5;

  const text = `${item.name} ${item.brand} ${item.categorySlug} ${item.colors
    .map((c) => c.name)
    .join(" ")}`.toLowerCase();

  for (const c of prefs.preferredColors) {
    if (text.includes(c.toLowerCase())) score += 15;
  }

  if (prefs.sizeHint && item.sizes.some((s) => s.toLowerCase() === prefs.sizeHint!.toLowerCase())) {
    score += 12;
  }

  if (prefs.occasion === "soiree" || prefs.occasion === "ceremonie") {
    if (text.includes("weston") || text.includes("luxe") || text.includes("noir") || text.includes("or") || text.includes("parfum") || text.includes("montre") || text.includes("tradition")) {
      score += 18;
    }
  } else if (prefs.occasion === "streetwear" || prefs.occasion === "weekend") {
    if (text.includes("nike") || text.includes("jordan") || text.includes("supreme") || text.includes("asics") || text.includes("street")) {
      score += 18;
    }
  } else if (prefs.occasion === "sport") {
    if (text.includes("adidas") || text.includes("running") || text.includes("asics") || text.includes("sport") || text.includes("rnr")) {
      score += 18;
    }
  } else if (prefs.occasion === "bureau") {
    if (text.includes("weston") || text.includes("mocassin") || text.includes("formal") || text.includes("montre") || text.includes("noir")) {
      score += 18;
    }
  }

  if (prefs.style === "luxe" && (text.includes("weston") || text.includes("or") || text.includes("parfum") || text.includes("luxe"))) {
    score += 10;
  }
  if (prefs.style === "urbain" && (text.includes("nike") || text.includes("jordan") || text.includes("supreme"))) {
    score += 10;
  }

  return score;
}

export async function generateAiStylistOutfits(
  input: StylistRequestInput
): Promise<{
  aiProviderConfigured: string;
  outfits: StylistOutfitProposal[];
}> {
  const [catalog, settings] = await Promise.all([
    getOutfitBuilderCatalog(),
    prisma.storeSettings.findUnique({ where: { id: "default" } }),
  ]);

  const available = catalog.filter(
    (item) => item.totalAvailableStock > 0 && item.minPriceXaf > 0
  );

  const scored = [...available].sort(
    (a, b) => scoreItemForPreferences(b, input) - scoreItemForPreferences(a, input)
  );

  const aiMode: "deterministic" | "gemini" | "openai" =
    settings?.aiProvider === "gemini" && process.env.GEMINI_API_KEY
      ? "gemini"
      : settings?.aiProvider === "openai" && process.env.OPENAI_API_KEY
      ? "openai"
      : "deterministic";

  const outfits: StylistOutfitProposal[] = [];
  const budget = input.budgetMaxXaf ?? null;

  for (let proposalIdx = 0; proposalIdx < 2; proposalIdx++) {
    const picked: StylingCatalogItem[] = [];
    const usedSlots = new Set<OutfitSlotKey>();
    let runningTotal = 0;

    // Prioriser d'abord la paire de chaussures (coeur de notre catalogue réel), puis compléter les autres slots disponibles
    const slotOrder: OutfitSlotKey[] = [
      "shoes",
      "top",
      "bottom",
      "accessories",
      "perfume",
      "jewelry",
    ];

    for (const slot of slotOrder) {
      const candidates = scored.filter(
        (item) => item.slot === slot && !picked.some((p) => p.id === item.id)
      );
      const chosen = candidates[proposalIdx] ?? candidates[0];
      if (!chosen) continue;
      if (budget !== null && runningTotal + chosen.minPriceXaf > budget && picked.length > 0) {
        continue;
      }
      picked.push(chosen);
      usedSlots.add(slot);
      runningTotal += chosen.minPriceXaf;
      if (picked.length >= 4) break;
    }

    if (picked.length === 0) continue;

    const withinBudget = budget === null || runningTotal <= budget;
    const colorSummary =
      input.preferredColors.length > 0
        ? `Palette ciblée : ${input.preferredColors.join(", ")}.`
        : "Harmonie inspirée de l'univers « L'Or dans la Nuit ».";

    const rationaleFr =
      `Silhouette ${proposalIdx === 0 ? "Signature" : "Alternative"} conçue pour « ${input.occasion} » (${input.style}). ` +
      `${picked.length} pièce(s) vérifiées en stock réel pour un total exact de ${formatPrice(
        runningTotal,
        "XAF",
        "fr"
      )}. ${colorSummary}`;

    outfits.push({
      id: `outfit-${proposalIdx + 1}`,
      title:
        proposalIdx === 0
          ? `Look Signature — ${input.occasion.toUpperCase()}`
          : `Look Alternatif — ${input.style.toUpperCase()}`,
      rationaleFr,
      items: picked,
      totalXaf: runningTotal,
      withinBudget,
      aiMode,
    });
  }

  return {
    aiProviderConfigured: settings?.aiProvider ?? "none",
    outfits,
  };
}

export async function getStyleSwipeRecommendations(
  likedProductIds: string[],
  passedProductIds: string[]
) {
  const catalog = await getOutfitBuilderCatalog();
  const likedSet = new Set(likedProductIds);
  const excludedSet = new Set([...likedProductIds, ...passedProductIds]);

  const likedItems = catalog.filter((item) => likedSet.has(item.id));
  const preferredBrands = new Set(likedItems.map((i) => i.brand.toLowerCase()));
  const preferredCategories = new Set(likedItems.map((i) => i.categorySlug));
  const preferredColors = new Set(
    likedItems.flatMap((i) => i.colors.map((c) => c.name.toLowerCase()))
  );

  const candidates = catalog
    .filter((item) => !excludedSet.has(item.id) && item.totalAvailableStock > 0)
    .map((item) => {
      let affinity = 0;
      if (preferredBrands.has(item.brand.toLowerCase())) affinity += 15;
      if (preferredCategories.has(item.categorySlug)) affinity += 12;
      if (item.colors.some((c) => preferredColors.has(c.name.toLowerCase()))) {
        affinity += 10;
      }
      return { item, affinity };
    })
    .sort((a, b) => b.affinity - a.affinity);

  return {
    inferredPreferences: {
      brands: [...preferredBrands].slice(0, 4),
      categories: [...preferredCategories].slice(0, 4),
      colors: [...preferredColors].slice(0, 5),
    },
    recommendations: candidates.slice(0, 6).map((c) => c.item),
  };
}
