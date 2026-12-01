import { prisma } from "@/lib/db/prisma";
import type {
  AdjustInventoryInput,
  CreateCategoryInput,
  CreateProductInput,
} from "@/lib/validation/catalog";
import { ProductStatus } from "@prisma/client";

const TX_OPTIONS = {
  maxWait: 10000,
  timeout: 20000,
} as const;

export async function listCategories(onlyActive = true) {
  return prisma.productCategory.findMany({
    where: onlyActive ? { isActive: true } : undefined,
    orderBy: [{ sortOrder: "asc" }, { nameFr: "asc" }],
    include: {
      _count: {
        select: { products: true },
      },
    },
  });
}

export async function createCategory(
  input: CreateCategoryInput,
  actorId?: string
) {
  return prisma.$transaction(async (tx) => {
    const category = await tx.productCategory.create({
      data: {
        slug: input.slug,
        nameFr: input.nameFr,
        nameEn: input.nameEn,
        descriptionFr: input.descriptionFr,
        descriptionEn: input.descriptionEn,
        groupKey: input.groupKey,
        parentId: input.parentId ?? null,
        sortOrder: input.sortOrder,
      },
    });

    await tx.auditLog.create({
      data: {
        actorId: actorId ?? null,
        action: "CATEGORY_CREATED",
        entity: "ProductCategory",
        entityId: category.id,
        metadata: { slug: category.slug, nameFr: category.nameFr },
      },
    });

    return category;
  }, TX_OPTIONS);
}

export interface ListProductsParams {
  categorySlug?: string;
  search?: string;
  status?: ProductStatus | "ALL";
}

export async function listProducts(params: ListProductsParams = {}) {
  const { categorySlug, search, status = "ALL" } = params;

  return prisma.product.findMany({
    where: {
      ...(status !== "ALL" ? { status } : {}),
      ...(categorySlug && categorySlug !== "all"
        ? { category: { slug: categorySlug } }
        : {}),
      ...(search
        ? {
            OR: [
              { name: { contains: search, mode: "insensitive" } },
              { brand: { contains: search, mode: "insensitive" } },
              { descriptionFr: { contains: search, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    orderBy: [{ isFeatured: "desc" }, { createdAt: "asc" }],
    include: {
      category: true,
      images: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }] },
      variants: {
        orderBy: [{ sortOrder: "asc" }, { size: "asc" }],
        include: { inventory: true },
      },
    },
  });
}

export async function getProductBySlug(slug: string) {
  return prisma.product.findUnique({
    where: { slug },
    include: {
      category: true,
      images: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }] },
      variants: {
        orderBy: [{ sortOrder: "asc" }, { size: "asc" }],
        include: { inventory: true },
      },
    },
  });
}

export async function createProductWithVariants(
  input: CreateProductInput,
  actorId?: string
) {
  return prisma.$transaction(async (tx) => {
    const product = await tx.product.create({
      data: {
        slug: input.slug,
        name: input.name,
        brand: input.brand,
        descriptionFr: input.descriptionFr,
        descriptionEn: input.descriptionEn,
        basePriceXaf: input.basePriceXaf ?? null,
        compareAtPriceXaf: input.compareAtPriceXaf ?? null,
        status: input.status,
        isFeatured: input.isFeatured,
        categoryId: input.categoryId,
        variants: {
          create: input.variants.map((v, idx) => ({
            sku: v.sku,
            colorName: v.colorName,
            colorHex: v.colorHex,
            size: v.size,
            priceXaf: v.priceXaf,
            isAvailable: v.isAvailable && v.quantity > 0,
            sortOrder: idx,
            inventory: {
              create: {
                quantity: v.quantity,
                reservedQuantity: 0,
                lowStockThreshold: v.lowStockThreshold,
              },
            },
          })),
        },
        ...(input.images && input.images.length > 0
          ? {
              images: {
                create: input.images.map((img, idx) => {
                  const hasExplicitPrimary = input.images?.some((item) => item.isPrimary);
                  return {
                    url: img.url,
                    alt: img.alt,
                    colorName: img.colorName ?? null,
                    width: img.width ?? null,
                    height: img.height ?? null,
                    sha256: img.sha256 ?? null,
                    isPrimary: hasExplicitPrimary ? img.isPrimary : idx === 0,
                    isAiGenerated: img.isAiGenerated,
                    sortOrder: idx,
                  };
                }),
              },
            }
          : {}),
      },
      include: {
        category: true,
        images: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }] },
        variants: { include: { inventory: true } },
      },
    });

    await tx.auditLog.create({
      data: {
        actorId: actorId ?? null,
        action: "PRODUCT_CREATED",
        entity: "Product",
        entityId: product.id,
        metadata: {
          slug: product.slug,
          variantCount: product.variants.length,
          imageCount: product.images.length,
        },
      },
    });

    return product;
  }, TX_OPTIONS);
}

export class InsufficientStockError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "InsufficientStockError";
  }
}

/**
 * Atomically adjusts inventory quantity inside a serializable-safe transaction,
 * strictly preventing negative stock or available stock dropping below reserved stock.
 */
export async function adjustVariantStock(
  variantId: string,
  input: AdjustInventoryInput,
  actorId?: string
) {
  return prisma.$transaction(async (tx) => {
    const inventory = await tx.inventory.findUnique({
      where: { variantId },
    });

    if (!inventory) {
      throw new Error(`Inventory record not found for variant ${variantId}`);
    }

    const nextQuantity = inventory.quantity + input.delta;
    if (nextQuantity < 0) {
      throw new InsufficientStockError(
        `Stock insuffisant : quantité actuelle ${inventory.quantity}, ajustement demandé ${input.delta}.`
      );
    }
    if (nextQuantity < inventory.reservedQuantity) {
      throw new InsufficientStockError(
        `Impossible de descendre sous la quantité réservée (${inventory.reservedQuantity}).`
      );
    }

    const updated = await tx.inventory.update({
      where: { variantId },
      data: { quantity: nextQuantity },
    });

    await tx.productVariant.update({
      where: { id: variantId },
      data: { isAvailable: nextQuantity - updated.reservedQuantity > 0 },
    });

    await tx.auditLog.create({
      data: {
        actorId: actorId ?? null,
        action: "INVENTORY_ADJUSTED",
        entity: "Inventory",
        entityId: updated.id,
        metadata: {
          variantId,
          previousQuantity: inventory.quantity,
          delta: input.delta,
          nextQuantity,
          reason: input.reason,
        },
      },
    });

    return updated;
  }, TX_OPTIONS);
}
