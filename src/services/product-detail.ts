import { prisma } from "@/lib/db/prisma";
import { getStorefrontItems, type StorefrontItem } from "@/lib/media/manifest";
import { evaluatePromotionServer, type PromotionEvaluationResult } from "./promotions";

export interface ProductVariantView {
  readonly id: string;
  readonly sku: string;
  readonly colorName: string;
  readonly colorHex: string;
  readonly size: string;
  readonly priceXaf: number;
  readonly stockQuantity: number;
  readonly availableQuantity: number;
  readonly isAvailable: boolean;
}

export interface ProductImageView {
  readonly id: string;
  readonly url: string;
  readonly avifUrl?: string;
  readonly lqipDataUri?: string;
  readonly alt: string;
  readonly colorName: string | null;
  readonly isPrimary: boolean;
  readonly isAiGenerated: boolean;
  readonly qualityAlert: string | null;
}

export interface ProductReviewView {
  readonly id: string;
  readonly authorName: string;
  readonly rating: number;
  readonly title: string | null;
  readonly comment: string;
  readonly isVerifiedPurchase: boolean;
  readonly createdAt: string;
}

export interface ProductQuestionView {
  readonly id: string;
  readonly authorName: string;
  readonly question: string;
  readonly answer: string | null;
  readonly answeredAt: string | null;
  readonly createdAt: string;
}

export interface ProductDetailData {
  readonly id: string;
  readonly slug: string;
  readonly name: string;
  readonly brand: string;
  readonly descriptionFr: string;
  readonly descriptionEn: string;
  readonly basePriceXaf: number | null;
  readonly compareAtPriceXaf: number | null;
  readonly isDemoData: boolean;
  readonly isAiGenerated: boolean;
  readonly category: {
    readonly id: string;
    readonly slug: string;
    readonly nameFr: string;
    readonly nameEn: string;
    readonly groupKey: string;
  };
  readonly images: readonly ProductImageView[];
  readonly variants: readonly ProductVariantView[];
  readonly reviews: readonly ProductReviewView[];
  readonly questions: readonly ProductQuestionView[];
  readonly activePromotion: PromotionEvaluationResult | null;
  readonly whatsappNumber: string | null;
  readonly similarProducts: readonly StorefrontItem[];
  readonly completeTheLook: readonly StorefrontItem[];
}

/**
 * Loads full real product detail from PostgreSQL (variants, stock, images, reviews, Q&A,
 * server-calculated automatic promotions, WhatsApp setting), paired with optimized AVIF/LQIP
 * media metadata, similar products, and Complete-the-Look pairings.
 */
export async function getFullProductDetail(
  slug: string
): Promise<ProductDetailData | null> {
  const storefrontItems = getStorefrontItems();
  const mediaMatch = storefrontItems.find((item) => item.slug === slug);

  const dbProduct = await prisma.product.findUnique({
    where: { slug },
    include: {
      category: true,
      images: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }] },
      variants: {
        orderBy: [{ sortOrder: "asc" }, { size: "asc" }],
        include: { inventory: true },
      },
      reviews: {
        where: { isPublished: true },
        orderBy: { createdAt: "desc" },
        include: { user: { select: { name: true, email: true } } },
      },
      questions: {
        where: { isPublished: true },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!dbProduct) {
    return null;
  }

  const settings = await prisma.storeSettings.findUnique({
    where: { id: "default" },
    select: { whatsappNumber: true },
  });

  const referencePrice =
    dbProduct.basePriceXaf ??
    dbProduct.variants.find((v) => v.priceXaf > 0)?.priceXaf ??
    0;

  const activePromotion =
    referencePrice > 0
      ? await evaluatePromotionServer({
          subtotalXaf: referencePrice,
          productId: dbProduct.id,
          categoryId: dbProduct.categoryId,
        })
      : null;

  const images: ProductImageView[] = dbProduct.images.map((img, idx) => ({
    id: img.id,
    url: img.url,
    avifUrl: idx === 0 ? mediaMatch?.media.avifUrl : undefined,
    lqipDataUri: idx === 0 ? mediaMatch?.media.lqipDataUri : undefined,
    alt: img.alt,
    colorName: img.colorName,
    isPrimary: img.isPrimary,
    isAiGenerated: img.isAiGenerated,
    qualityAlert: img.qualityAlert,
  }));

  const variants: ProductVariantView[] = dbProduct.variants.map((v) => {
    const qty = v.inventory?.quantity ?? 0;
    const reserved = v.inventory?.reservedQuantity ?? 0;
    const available = Math.max(0, qty - reserved);
    return {
      id: v.id,
      sku: v.sku,
      colorName: v.colorName,
      colorHex: v.colorHex,
      size: v.size,
      priceXaf: v.priceXaf,
      stockQuantity: qty,
      availableQuantity: available,
      isAvailable: v.isAvailable && available > 0,
    };
  });

  const similarProducts = storefrontItems
    .filter(
      (item) =>
        item.slug !== dbProduct.slug &&
        item.categorySlug === dbProduct.category.slug
    )
    .slice(0, 3);

  // Complete the look: pick complementary categories (e.g. shoes + apparel + fragrance/watch)
  const completeTheLook = storefrontItems
    .filter(
      (item) =>
        item.slug !== dbProduct.slug &&
        item.categorySlug !== dbProduct.category.slug
    )
    .slice(0, 3);

  return {
    id: dbProduct.id,
    slug: dbProduct.slug,
    name: dbProduct.name,
    brand: dbProduct.brand,
    descriptionFr: dbProduct.descriptionFr,
    descriptionEn: dbProduct.descriptionEn ?? dbProduct.descriptionFr,
    basePriceXaf: dbProduct.basePriceXaf,
    compareAtPriceXaf: dbProduct.compareAtPriceXaf,
    isDemoData: dbProduct.isDemoData,
    isAiGenerated: images.some((i) => i.isAiGenerated),
    category: {
      id: dbProduct.category.id,
      slug: dbProduct.category.slug,
      nameFr: dbProduct.category.nameFr,
      nameEn: dbProduct.category.nameEn,
      groupKey: dbProduct.category.groupKey,
    },
    images,
    variants,
    reviews: dbProduct.reviews.map((r) => ({
      id: r.id,
      authorName: r.user.name ?? r.user.email.split("@")[0] ?? "Client ZAPATA",
      rating: r.rating,
      title: r.title,
      comment: r.comment,
      isVerifiedPurchase: r.isVerifiedPurchase,
      createdAt: r.createdAt.toISOString(),
    })),
    questions: dbProduct.questions.map((q) => ({
      id: q.id,
      authorName: q.authorName,
      question: q.question,
      answer: q.answer,
      answeredAt: q.answeredAt ? q.answeredAt.toISOString() : null,
      createdAt: q.createdAt.toISOString(),
    })),
    activePromotion: activePromotion?.applied ? activePromotion : null,
    whatsappNumber:
      settings?.whatsappNumber ??
      process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ??
      null,
    similarProducts,
    completeTheLook,
  };
}
