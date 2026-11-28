// @vitest-environment node
import { afterAll, describe, expect, it } from "vitest";
import { RoleCode } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { createPromotion, evaluatePromotionServer } from "@/services/promotions";
import {
  isProductWishlisted,
  listUserWishlist,
  toggleUserWishlist,
} from "@/services/wishlist";
import { getFullProductDetail } from "@/services/product-detail";

const RUN_ID = `p4-${Date.now()}`;
const createdPromoIds: string[] = [];
const createdUserIds: string[] = [];
const createdQuestionIds: string[] = [];

describe("Phase 4 PostgreSQL integration (Promotions, Wishlist, Reviews, Q&A, ProductDetail)", () => {
  afterAll(async () => {
    if (createdQuestionIds.length > 0) {
      await prisma.productQuestion.deleteMany({
        where: { id: { in: createdQuestionIds } },
      });
    }
    if (createdPromoIds.length > 0) {
      await prisma.promotion.deleteMany({
        where: { id: { in: createdPromoIds } },
      });
    }
    if (createdUserIds.length > 0) {
      await prisma.user.deleteMany({
        where: { id: { in: createdUserIds } },
      });
    }
    await prisma.$disconnect();
  });

  it("creates and evaluates server-side promotions, persists wishlist, reviews, and Q&A", async () => {
    const targetProduct = await prisma.product.findFirst({
      orderBy: { createdAt: "asc" },
      include: { category: true },
    });
    expect(targetProduct).not.toBeNull();
    if (!targetProduct) return;

    // 1. Create a real server-side promotion code scoped to the target product
    const promoCode = `ZPT_${RUN_ID.slice(-6).toUpperCase()}`;
    const promo = await createPromotion({
      code: promoCode,
      name: "Promo Intégration Phase 4",
      type: "PERCENTAGE",
      value: 20,
      minOrderXaf: 25000,
      maxUses: 5,
      isActive: true,
      productId: targetProduct.id,
    });
    createdPromoIds.push(promo.id);

    const evalOk = await evaluatePromotionServer({
      subtotalXaf: 100000,
      code: promoCode,
      productId: targetProduct.id,
      categoryId: targetProduct.categoryId,
    });
    expect(evalOk.applied).toBe(true);
    expect(evalOk.discountXaf).toBe(20000);
    expect(evalOk.finalXaf).toBe(80000);

    const evalTooLow = await evaluatePromotionServer({
      subtotalXaf: 10000,
      code: promoCode,
      productId: targetProduct.id,
    });
    expect(evalTooLow.applied).toBe(false);

    // 2. Create a test user and verify persistent Wishlist + Review + ProductQuestion
    const customerRole = await prisma.role.findUniqueOrThrow({
      where: { code: RoleCode.CUSTOMER },
    });
    const testUser = await prisma.user.create({
      data: {
        email: `${RUN_ID}@zapata-test.cm`,
        name: "Client Test Phase 4",
        roleId: customerRole.id,
      },
    });
    createdUserIds.push(testUser.id);

    const added = await toggleUserWishlist(testUser.id, targetProduct.id);
    expect(added.wishlisted).toBe(true);
    expect(await isProductWishlisted(testUser.id, targetProduct.id)).toBe(true);

    const wishlistRows = await listUserWishlist(testUser.id);
    expect(wishlistRows.some((w) => w.productId === targetProduct.id)).toBe(true);

    // Toggle off
    const removed = await toggleUserWishlist(testUser.id, targetProduct.id);
    expect(removed.wishlisted).toBe(false);

    // Review + Q&A
    await prisma.review.create({
      data: {
        userId: testUser.id,
        productId: targetProduct.id,
        rating: 5,
        title: "Finition impeccable",
        comment: "Très belle qualité constatée lors du test d'intégration Phase 4.",
      },
    });

    const question = await prisma.productQuestion.create({
      data: {
        productId: targetProduct.id,
        userId: testUser.id,
        authorName: "Client Test Phase 4",
        question: "Livrez-vous à Douala Bonapriso sous 24h ?",
      },
    });
    createdQuestionIds.push(question.id);

    // 3. Verify getFullProductDetail aggregates real variants, reviews, Q&A, similar & look pairings
    const detail = await getFullProductDetail(targetProduct.slug);
    expect(detail).not.toBeNull();
    expect(detail?.reviews.some((r) => r.title === "Finition impeccable")).toBe(true);
    expect(detail?.questions.some((q) => q.id === question.id)).toBe(true);
    expect(detail?.variants.length).toBeGreaterThan(0);
    expect(detail?.completeTheLook.length).toBeGreaterThan(0);
  });
});
