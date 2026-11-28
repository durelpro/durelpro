// @vitest-environment node
import { afterAll, describe, expect, it } from "vitest";
import { prisma } from "@/lib/db/prisma";
import {
  addToCart,
  CartStockError,
  getCartSummary,
  updateCartItemQuantity,
} from "@/services/cart";
import { createProductWithVariants } from "@/services/catalog";
import { createPromotion } from "@/services/promotions";
import {
  applyVerifiedPaymentWebhook,
  cancelOrder,
  createOrderFromCart,
} from "@/services/orders";

const RUN_ID = `p5-${Date.now()}`;
const GUEST_SID = `guest-${RUN_ID}-session-token`;
const createdProductIds: string[] = [];
const createdPromoIds: string[] = [];
const createdOrderIds: string[] = [];

describe("Phase 5 PostgreSQL integration (Cart, Server Totals, 7-step Order, Webhook & Stock Rollback)", () => {
  afterAll(async () => {
    if (createdOrderIds.length > 0) {
      await prisma.order.deleteMany({ where: { id: { in: createdOrderIds } } });
    }
    await prisma.cart.deleteMany({ where: { sessionId: GUEST_SID } });
    if (createdPromoIds.length > 0) {
      await prisma.promotion.deleteMany({
        where: { id: { in: createdPromoIds } },
      });
    }
    if (createdProductIds.length > 0) {
      await prisma.product.deleteMany({
        where: { id: { in: createdProductIds } },
      });
    }
    await prisma.$disconnect();
  });

  it("enforces server stock, computes totals, creates atomic order, handles webhook idempotently, and restores stock on cancel", async () => {
    const category = await prisma.productCategory.findFirstOrThrow({
      where: { slug: "baskets" },
    });

    const product = await createProductWithVariants({
      slug: `${RUN_ID}-sneaker`,
      name: "Sneaker Checkout Test",
      brand: "ZAPATA Test",
      descriptionFr: "Article de test intégration Phase 5.",
      basePriceXaf: 85000,
      status: "ACTIVE",
      isFeatured: false,
      categoryId: category.id,
      variants: [
        {
          sku: `ZPT-${RUN_ID.slice(-6).toUpperCase()}-43`,
          colorName: "Noir",
          colorHex: "#111111",
          size: "43",
          priceXaf: 85000,
          isAvailable: true,
          quantity: 3,
          lowStockThreshold: 1,
        },
      ],
    });
    createdProductIds.push(product.id);
    const variant = product.variants[0]!;

    // Ensure ORANGE_MONEY & CASH_ON_DELIVERY are enabled in SANDBOX mode for test
    await prisma.storeSettings.upsert({
      where: { id: "default" },
      update: {
        paymentMode: "SANDBOX",
        enabledPaymentProviders: [
          "ORANGE_MONEY",
          "MTN_MOMO",
          "CARD",
          "CASH_ON_DELIVERY",
        ],
      },
      create: {
        id: "default",
        paymentMode: "SANDBOX",
        enabledPaymentProviders: [
          "ORANGE_MONEY",
          "MTN_MOMO",
          "CARD",
          "CASH_ON_DELIVERY",
        ],
      },
    });

    const promoCode = `P5_${RUN_ID.slice(-6).toUpperCase()}`;
    const promo = await createPromotion({
      code: promoCode,
      name: "Remise Checkout 10%",
      type: "PERCENTAGE",
      value: 10,
      minOrderXaf: 50000,
      maxUses: 10,
      isActive: true,
    });
    createdPromoIds.push(promo.id);

    const identity = { sessionId: GUEST_SID };

    // 1. Add 2 units to persistent PostgreSQL cart
    await addToCart(identity, variant.id, 2);

    // 2. Attempting to add 2 more (4 > stock 3) MUST fail server-side
    await expect(addToCart(identity, variant.id, 2)).rejects.toThrow(
      CartStockError
    );

    // 3. Update quantity to 2 and verify server summary with promo + shipping
    await updateCartItemQuantity(identity, variant.id, 2);
    const summary = await getCartSummary(identity, {
      promoCode,
      shippingMethod: "CAMEROON_MAJOR",
    });
    expect(summary.subtotalXaf).toBe(170000);
    expect(summary.discountXaf).toBe(17000);
    // 153 000 >= 150 000 free shipping threshold in Douala/Yaoundé
    expect(summary.shippingXaf).toBe(0);
    expect(summary.totalXaf).toBe(153000);

    // 4. Create atomic order from cart
    const { order, paymentNotice } = await createOrderFromCart(identity, {
      customerName: "Paul Biya Test Client",
      customerEmail: "client@zapata-test.cm",
      customerPhone: "+237690123456",
      country: "Cameroun",
      city: "Douala",
      neighborhood: "Bonapriso",
      landmark: "Carrefour Armée de l'Air",
      shippingMethod: "CAMEROON_MAJOR",
      paymentProvider: "ORANGE_MONEY",
      promoCode,
      displayCurrency: "XAF",
      notes: "Sonner au portail",
    });
    createdOrderIds.push(order.id);

    expect(order.totalXaf).toBe(153000);
    expect(order.payments[0]?.mode).toBe("SANDBOX");
    expect(paymentNotice).toContain("SANDBOX");

    // Verify stock decremented atomically (3 -> 1) & promo usedCount incremented (0 -> 1) & cart emptied
    const [invAfterOrder, promoAfterOrder, cartAfterOrder] = await Promise.all([
      prisma.inventory.findUniqueOrThrow({ where: { variantId: variant.id } }),
      prisma.promotion.findUniqueOrThrow({ where: { id: promo.id } }),
      getCartSummary(identity),
    ]);
    expect(invAfterOrder.quantity).toBe(1);
    expect(promoAfterOrder.usedCount).toBe(1);
    expect(cartAfterOrder.items).toHaveLength(0);

    // 5. Verified webhook idempotent payment capture -> PAYMENT_CONFIRMED
    const extRef = order.payments[0]!.externalRef!;
    const firstHook = await applyVerifiedPaymentWebhook({
      externalRef: extRef,
      eventStatus: "CAPTURED",
      rawPayload: { externalRef: extRef, status: "CAPTURED" },
    });
    expect(firstHook.idempotentHit).toBe(false);
    expect(firstHook.payment.status).toBe("CAPTURED");

    const secondHook = await applyVerifiedPaymentWebhook({
      externalRef: extRef,
      eventStatus: "CAPTURED",
      rawPayload: { externalRef: extRef, status: "CAPTURED" },
    });
    expect(secondHook.idempotentHit).toBe(true);

    const confirmedOrder = await prisma.order.findUniqueOrThrow({
      where: { id: order.id },
    });
    expect(confirmedOrder.status).toBe("PAYMENT_CONFIRMED");

    // 6. Cancel order and verify atomic stock restoration (1 -> 3)
    const cancelled = await cancelOrder({
      orderNumber: order.orderNumber,
      reason: "Test annulation Phase 5",
    });
    expect(cancelled.status).toBe("CANCELLED");

    const invAfterCancel = await prisma.inventory.findUniqueOrThrow({
      where: { variantId: variant.id },
    });
    expect(invAfterCancel.quantity).toBe(3);
  });
});
