// @vitest-environment node
import { afterAll, describe, expect, it } from "vitest";
import { prisma } from "@/lib/db/prisma";
import {
  adjustVariantStock,
  createCategory,
  createProductWithVariants,
  getProductBySlug,
  InsufficientStockError,
  listCategories,
  listProducts,
} from "@/services/catalog";

const TEST_PREFIX = `test-p2-${Date.now()}`;
const createdCategoryIds: string[] = [];
const createdProductIds: string[] = [];

describe("Phase 2 PostgreSQL & Prisma integration", () => {
  afterAll(async () => {
    if (createdCategoryIds.length > 0) {
      await prisma.product.deleteMany({
        where: { categoryId: { in: createdCategoryIds } },
      });
    }
    if (createdProductIds.length > 0) {
      await prisma.product.deleteMany({
        where: { id: { in: createdProductIds } },
      });
    }
    if (createdCategoryIds.length > 0) {
      await prisma.productCategory.deleteMany({
        where: { id: { in: createdCategoryIds } },
      });
    }
    await prisma.$disconnect();
  });

  it("has seeded all 5 RBAC roles, StoreSettings, 14 categories, and 10 audited articles", async () => {
    const [roles, settings, categories, products] = await Promise.all([
      prisma.role.findMany(),
      prisma.storeSettings.findUnique({ where: { id: "default" } }),
      listCategories(true),
      listProducts({ status: "ALL" }),
    ]);

    expect(roles.length).toBeGreaterThanOrEqual(5);
    expect(settings).not.toBeNull();
    expect(settings?.defaultCurrency).toBe("XAF");
    expect(categories.length).toBeGreaterThanOrEqual(14);
    expect(products.length).toBeGreaterThanOrEqual(10);
  });

  it("supports extensible categories, multi-variant products, and strict stock consistency", async () => {
    const category = await createCategory({
      slug: `${TEST_PREFIX}-cat`,
      nameFr: "Capsule Test",
      nameEn: "Test Capsule",
      groupKey: "vetements",
      sortOrder: 999,
    });
    createdCategoryIds.push(category.id);

    const product = await createProductWithVariants({
      slug: `${TEST_PREFIX}-prod`,
      name: "Veste Wax Tailleur Test",
      brand: "ZAPATA Atelier",
      descriptionFr: "Pièce de test d'intégration base de données.",
      basePriceXaf: 95000,
      status: "ACTIVE",
      isFeatured: false,
      categoryId: category.id,
      variants: [
        {
          sku: `${TEST_PREFIX.toUpperCase()}-BLK-M`,
          colorName: "Noir Obsidienne",
          colorHex: "#111114",
          size: "M",
          priceXaf: 95000,
          isAvailable: true,
          quantity: 5,
          lowStockThreshold: 2,
        },
        {
          sku: `${TEST_PREFIX.toUpperCase()}-GLD-L`,
          colorName: "Or Champagne",
          colorHex: "#D4AF37",
          size: "L",
          priceXaf: 98000,
          isAvailable: true,
          quantity: 2,
          lowStockThreshold: 1,
        },
      ],
    });
    createdProductIds.push(product.id);

    const fetched = await getProductBySlug(product.slug);
    expect(fetched).not.toBeNull();
    expect(fetched?.variants).toHaveLength(2);

    const firstVariant = fetched?.variants[0];
    expect(firstVariant).toBeDefined();
    if (!firstVariant) return;

    // Decrement 3 units from 5 -> 2
    const afterSale = await adjustVariantStock(firstVariant.id, {
      delta: -3,
      reason: "Test commande validée",
    });
    expect(afterSale.quantity).toBe(2);

    // Attempting to decrement 5 units from 2 MUST throw InsufficientStockError
    await expect(
      adjustVariantStock(firstVariant.id, {
        delta: -5,
        reason: "Tentative survente",
      })
    ).rejects.toThrow(InsufficientStockError);

    // Decrement remaining 2 units -> quantity 0 and variant automatically unavailable
    const depleted = await adjustVariantStock(firstVariant.id, {
      delta: -2,
      reason: "Épuisement test",
    });
    expect(depleted.quantity).toBe(0);

    const refreshedVariant = await prisma.productVariant.findUnique({
      where: { id: firstVariant.id },
    });
    expect(refreshedVariant?.isAvailable).toBe(false);
  });
});
