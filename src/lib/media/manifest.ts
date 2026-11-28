import { AUDITED_ARTICLES } from "@/config/site";
import { ILLUSTRATIVE_BLUEPRINTS } from "@/lib/media/blueprints";
import type { PresentationMode } from "@/lib/media/providers";
import rawManifest from "@/generated/media-manifest.json";

export interface OptimizedAsset {
  readonly id: string;
  readonly sourcePath: string;
  readonly sha256: string;
  readonly isAiGenerated: boolean;
  readonly presentationMode: PresentationMode;
  readonly originalBytes: number;
  readonly width: number;
  readonly height: number;
  readonly webpUrl: string;
  readonly webpSmallUrl: string;
  readonly avifUrl: string;
  readonly webpBytes: number;
  readonly avifBytes: number;
  readonly lqipDataUri: string;
  readonly cutoutReady: boolean;
}

export interface StorefrontItem {
  readonly id: string;
  readonly slug: string;
  readonly modelName: string;
  readonly brand: string;
  readonly categorySlug: string;
  readonly descriptionFr: string;
  readonly descriptionEn: string;
  readonly colorways: ReadonlyArray<{ readonly name: string; readonly hex: string }>;
  readonly indicativePriceXaf: number | null;
  readonly isAiGenerated: boolean;
  readonly isDemoData: boolean;
  readonly isTrending: boolean;
  readonly isNewArrival: boolean;
  readonly collectionSlug:
    | "sneakers-collector"
    | "nuit-de-douala"
    | "heritage-ndop"
    | "atelier-cuir-or";
  readonly presentationMode: PresentationMode;
  readonly qualityAlertFr?: string;
  readonly qualityAlertEn?: string;
  readonly media: OptimizedAsset;
}

const manifestEntries = rawManifest.entries as Record<string, OptimizedAsset>;

function slugify(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function getMediaManifestSummary() {
  return {
    generatedAt: rawManifest.generatedAt,
    originalsPreserved: rawManifest.originalsPreserved,
    duplicatesExcludedCount: rawManifest.duplicatesExcluded.length,
    totalOptimized: Object.keys(manifestEntries).length,
  };
}

export function getOptimizedAsset(id: string): OptimizedAsset | undefined {
  return manifestEntries[id];
}

/**
 * Returns the complete curated storefront list, ALWAYS placing
 * real owner photographs (isAiGenerated = false) before illustrative visuals (isAiGenerated = true).
 */
export function getStorefrontItems(): readonly StorefrontItem[] {
  const realItems: StorefrontItem[] = AUDITED_ARTICLES.map((art, index) => {
    const media = manifestEntries[art.id]!;
    return {
      id: art.id,
      slug: slugify(`${art.id}-${art.modelName}`),
      modelName: art.modelName,
      brand: art.brand,
      categorySlug: art.categorySlug,
      descriptionFr: art.styleNoteFr,
      descriptionEn: art.styleNoteEn,
      colorways: art.colorways,
      indicativePriceXaf: null,
      isAiGenerated: false,
      isDemoData: false,
      isTrending: index === 1 || index === 5 || index === 6 || index === 7 || index === 8,
      isNewArrival: index < 6,
      collectionSlug:
        art.categorySlug === "chaussures-luxe"
          ? "atelier-cuir-or"
          : "sneakers-collector",
      presentationMode: "footwear-pedestal",
      qualityAlertFr: art.qualityAlertFr,
      qualityAlertEn: art.qualityAlertEn,
      media,
    };
  });

  const illustrativeItems: StorefrontItem[] = ILLUSTRATIVE_BLUEPRINTS.map(
    (bp, index) => {
      const media = manifestEntries[bp.id]!;
      const collectionSlug: StorefrontItem["collectionSlug"] =
        bp.categorySlug === "traditionnel-moderne"
          ? "heritage-ndop"
          : bp.categorySlug === "boots-sandales" ||
              bp.categorySlug === "accessoires-lifestyle"
            ? "atelier-cuir-or"
            : "nuit-de-douala";

      return {
        id: bp.id,
        slug: bp.slug,
        modelName: bp.modelName,
        brand: bp.brand,
        categorySlug: bp.categorySlug,
        descriptionFr: bp.descriptionFr,
        descriptionEn: bp.descriptionEn,
        colorways: bp.colorways,
        indicativePriceXaf: bp.indicativePriceXaf,
        isAiGenerated: true,
        isDemoData: true,
        isTrending: index === 0 || index === 2 || index === 4,
        isNewArrival: index < 4,
        collectionSlug,
        presentationMode: bp.presentationMode,
        media,
      };
    }
  );

  // Strict priority invariant: real owner photos first
  return [...realItems, ...illustrativeItems];
}

export const CURATED_COLLECTIONS = [
  {
    slug: "sneakers-collector",
    titleFr: "Sneakers Collector & Streetwear",
    titleEn: "Collector Sneakers & Streetwear",
    subtitleFr:
      "Sélection de photographies réelles du propriétaire : éditions Supreme, Air Max Dn, Kobe Protro, ASICS GEL-Kayano 14 et NUMERIŚ.",
    subtitleEn:
      "Real owner photography spotlight: Supreme, Air Max Dn, Kobe Protro, ASICS GEL-Kayano 14 and NUMERIŚ editions.",
    badgeFr: "PHOTOS RÉELLES PRIORITAIRES",
    badgeEn: "REAL OWNER PHOTOS FIRST",
  },
  {
    slug: "atelier-cuir-or",
    titleFr: "L'Atelier Cuir & Or",
    titleEn: "The Leather & Gold Atelier",
    subtitleFr:
      "Mocassins J.M. Weston bi-matière photographiés en studio, associés à nos lignes bottines et maroquinerie de voyage.",
    subtitleEn:
      "Studio-photographed J.M. Weston bi-material loafers paired with our boots and travel leather goods lines.",
    badgeFr: "SAVOIR-FAIRE & MATIÈRES",
    badgeEn: "CRAFT & MATERIALS",
  },
  {
    slug: "heritage-ndop",
    titleFr: "Héritage Ndop Moderne",
    titleEn: "Modern Ndop Heritage",
    subtitleFr:
      "Réinterprétation contemporaine des codes géométriques camerounais sur coupes tailleur et cotons lourds. (Visuels illustratifs)",
    subtitleEn:
      "Contemporary reinterpretation of Cameroonian geometric heritage on tailored silhouettes. (Illustrative visuals)",
    badgeFr: "VISUELS ILLUSTRATIFS",
    badgeEn: "ILLUSTRATIVE VISUALS",
  },
  {
    slug: "nuit-de-douala",
    titleFr: "Nuit de Douala — Soirée & Sillage",
    titleEn: "Douala Night — Evening & Fragrance",
    subtitleFr:
      "Tailoring nocturne, robes drapées, horlogerie dorée et parfums oud & ambre. (Visuels illustratifs)",
    subtitleEn:
      "Nocturnal tailoring, draped evening silhouettes, gold chronographs and oud fragrances. (Illustrative visuals)",
    badgeFr: "VISUELS ILLUSTRATIFS",
    badgeEn: "ILLUSTRATIVE VISUALS",
  },
] as const;
