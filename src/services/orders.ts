import { randomBytes } from "node:crypto";
import { OrderStatus, PaymentStatus, type PaymentProvider } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import type { CreateOrderInput } from "@/lib/validation/phase5";
import { CartStockError, type CartIdentity } from "./cart";
import {
  assertPaymentInitiationAllowed,
  PAYMENT_PROVIDER_REGISTRY,
} from "./payments";
import { evaluatePromotionRule } from "./promotions";
import { awardLoyaltyForConfirmedOrder } from "./loyalty";
import {
  calculateShippingFeeXaf,
  resolveShippingOptions,
} from "./shipping";

const TX_OPTIONS = { maxWait: 10000, timeout: 20000 } as const;

function generateOrderNumber(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const rand = randomBytes(3).toString("hex").toUpperCase();
  return `ZPT-${y}${m}${d}-${rand}`;
}

/**
 * Atomically converts a persisted PostgreSQL cart into a verified Order:
 * - Re-verifies real inventory stock for every line item on the server
 * - Computes subtotal, server promo discount, shipping fee, and integer XAF total
 * - Enforces payment provider enablement and SANDBOX vs PRODUCTION honesty
 * - Atomically decrements Inventory and increments Promotion.usedCount
 * - Creates Order, OrderItems, Payment, Delivery, AuditLog, and clears Cart
 */
export async function createOrderFromCart(
  identity: CartIdentity,
  input: CreateOrderInput
) {
  return prisma.$transaction(async (tx) => {
    const cart = identity.userId
      ? await tx.cart.findUnique({ where: { userId: identity.userId } })
      : identity.sessionId
        ? await tx.cart.findUnique({ where: { sessionId: identity.sessionId } })
        : null;

    if (!cart) {
      throw new CartStockError("Votre panier est vide.");
    }

    const cartItems = await tx.cartItem.findMany({
      where: { cartId: cart.id },
      include: {
        variant: {
          include: {
            inventory: true,
            product: true,
          },
        },
      },
    });

    if (cartItems.length === 0) {
      throw new CartStockError("Votre panier est vide.");
    }

    // 1. Validate store payment settings (SANDBOX vs PRODUCTION)
    const settings = await tx.storeSettings.upsert({
      where: { id: "default" },
      update: {},
      create: {
        id: "default",
        storeName: "ZAPATA Shop",
        paymentMode: "SANDBOX",
        enabledPaymentProviders: [
          "ORANGE_MONEY",
          "MTN_MOMO",
          "CARD",
          "CASH_ON_DELIVERY",
        ],
      },
    });

    const paymentCheck = assertPaymentInitiationAllowed({
      provider: input.paymentProvider as PaymentProvider,
      mode: settings.paymentMode,
      enabledProviders: settings.enabledPaymentProviders,
    });

    // 2. Server-side stock verification & subtotal calculation
    let subtotalXaf = 0;
    for (const item of cartItems) {
      const inv = item.variant.inventory;
      const available = Math.max(
        0,
        (inv?.quantity ?? 0) - (inv?.reservedQuantity ?? 0)
      );
      if (item.variant.priceXaf <= 0) {
        throw new CartStockError(
          `Tarif non défini pour ${item.variant.product.name}.`
        );
      }
      if (item.quantity > available) {
        throw new CartStockError(
          `Stock insuffisant pour ${item.variant.product.name} (${item.variant.colorName} · ${item.variant.size}) : disponible ${available}.`
        );
      }
      subtotalXaf += item.variant.priceXaf * item.quantity;
    }

    // 3. Server-side promotion evaluation (explicit promo code OR best automatic no-code promotion)
    let discountXaf = 0;
    let appliedPromotionId: string | null = null;
    const singleProductId =
      cartItems.length === 1 ? cartItems[0]?.variant.productId : undefined;
    const singleCategoryId =
      cartItems.length === 1
        ? cartItems[0]?.variant.product.categoryId
        : undefined;

    if (input.promoCode && input.promoCode.trim().length > 0) {
      const normalizedCode = input.promoCode.trim().toUpperCase();
      const promo = await tx.promotion.findUnique({
        where: { code: normalizedCode },
      });
      if (!promo) {
        throw new Error(`Code promotionnel "${normalizedCode}" invalide.`);
      }
      const evalRes = evaluatePromotionRule(promo, {
        subtotalXaf,
        productId: singleProductId,
        categoryId: singleCategoryId,
      });
      if (!evalRes.applied) {
        throw new Error(evalRes.reason);
      }
      discountXaf = evalRes.discountXaf;
      appliedPromotionId = promo.id;
    } else {
      const now = new Date();
      const autoPromos = await tx.promotion.findMany({
        where: {
          code: null,
          isActive: true,
          AND: [
            { OR: [{ startsAt: null }, { startsAt: { lte: now } }] },
            { OR: [{ endsAt: null }, { endsAt: { gte: now } }] },
          ],
        },
      });
      for (const rule of autoPromos) {
        const evalRes = evaluatePromotionRule(rule, {
          subtotalXaf,
          productId: singleProductId,
          categoryId: singleCategoryId,
          now,
        });
        if (evalRes.applied && evalRes.discountXaf > discountXaf) {
          discountXaf = evalRes.discountXaf;
          appliedPromotionId = rule.id;
        }
      }
    }

    // 4. Server-side shipping & final XAF total (using administrable StoreSettings.shippingConfig)
    const effectiveShippingOptions = resolveShippingOptions(settings.shippingConfig);
    const shippingOption = effectiveShippingOptions[input.shippingMethod];
    if (shippingOption.enabled === false) {
      throw new Error(
        `Le mode de livraison "${shippingOption.labelFr}" est actuellement désactivé.`
      );
    }
    const afterDiscount = Math.max(0, subtotalXaf - discountXaf);
    const shippingXaf = calculateShippingFeeXaf(
      input.shippingMethod,
      afterDiscount,
      effectiveShippingOptions
    );
    const totalXaf = afterDiscount + shippingXaf;

    // 5. Persist Address for authenticated users
    const hasCustomerCoords =
      typeof input.customerLat === "number" &&
      typeof input.customerLng === "number" &&
      Number.isFinite(input.customerLat) &&
      Number.isFinite(input.customerLng);

    let addressId: string | null = null;
    if (identity.userId) {
      const address = await tx.address.create({
        data: {
          userId: identity.userId,
          label: `${input.city} — ${input.neighborhood}`,
          fullName: input.customerName,
          phone: input.customerPhone,
          country: input.country,
          city: input.city,
          neighborhood: input.neighborhood,
          landmark: input.landmark || null,
          lat: hasCustomerCoords ? input.customerLat : null,
          lng: hasCustomerCoords ? input.customerLng : null,
        },
      });
      addressId = address.id;
    }

    const shippingSummary = `${shippingOption.labelFr} · ${input.city}, ${input.neighborhood}${input.landmark ? ` (${input.landmark})` : ""}, ${input.country}`;
    const orderNumber = generateOrderNumber();
    const nowIso = new Date().toISOString();

    // 6. Create Order + OrderItems + Payment + Delivery
    const order = await tx.order.create({
      data: {
        orderNumber,
        userId: identity.userId ?? null,
        addressId,
        promotionId: appliedPromotionId,
        status: OrderStatus.RECEIVED,
        subtotalXaf,
        discountXaf,
        shippingXaf,
        totalXaf,
        displayCurrency: input.displayCurrency,
        customerName: input.customerName,
        customerEmail: input.customerEmail || null,
        customerPhone: input.customerPhone,
        shippingSummary,
        notes: input.notes || null,
        items: {
          create: cartItems.map((item) => ({
            variantId: item.variantId,
            productName: item.variant.product.name,
            sku: item.variant.sku,
            colorName: item.variant.colorName,
            size: item.variant.size,
            unitPriceXaf: item.variant.priceXaf,
            quantity: item.quantity,
            totalXaf: item.variant.priceXaf * item.quantity,
          })),
        },
        payments: {
          create: {
            provider: input.paymentProvider as PaymentProvider,
            mode: paymentCheck.mode,
            status: PaymentStatus.PENDING,
            amountXaf: totalXaf,
            currency: "XAF",
            externalRef: `${orderNumber}-PAY-1`,
            providerPayload: {
              notice: paymentCheck.notice,
              initiatedAt: nowIso,
            },
          },
        },
        delivery: {
          create: {
            status: "PENDING_ASSIGNMENT",
            hasLiveGps: false,
            customerLat: hasCustomerCoords ? input.customerLat : null,
            customerLng: hasCustomerCoords ? input.customerLng : null,
            trackingHistory: [
              {
                status: "RECEIVED",
                label: hasCustomerCoords
                  ? "Commande reçue avec position client épinglée sur la carte"
                  : "Commande reçue et enregistrée",
                timestamp: nowIso,
              },
            ],
          },
        },
      },
      include: {
        items: true,
        payments: true,
        delivery: true,
      },
    });

    // 7. Atomically decrement Inventory & update availability
    for (const item of cartItems) {
      const inv = item.variant.inventory!;
      const nextQty = inv.quantity - item.quantity;
      await tx.inventory.update({
        where: { variantId: item.variantId },
        data: { quantity: nextQty },
      });
      await tx.productVariant.update({
        where: { id: item.variantId },
        data: { isAvailable: nextQty - inv.reservedQuantity > 0 },
      });
    }

    // 8. Increment Promotion usedCount if applied
    if (appliedPromotionId) {
      await tx.promotion.update({
        where: { id: appliedPromotionId },
        data: { usedCount: { increment: 1 } },
      });
    }

    // 9. Clear cart & log audit entry
    await tx.cartItem.deleteMany({ where: { cartId: cart.id } });

    await tx.auditLog.create({
      data: {
        actorId: identity.userId ?? null,
        action: "ORDER_CREATED",
        entity: "Order",
        entityId: order.id,
        metadata: {
          orderNumber: order.orderNumber,
          totalXaf: order.totalXaf,
          paymentProvider: input.paymentProvider,
          paymentMode: paymentCheck.mode,
        },
      },
    });

    return { order, paymentNotice: paymentCheck.notice };
  }, TX_OPTIONS);
}

export async function getOrderByNumber(orderNumber: string) {
  return prisma.order.findUnique({
    where: { orderNumber },
    include: {
      items: true,
      payments: { orderBy: { createdAt: "desc" } },
      delivery: true,
      promotion: { select: { code: true, name: true } },
    },
  });
}

export async function listUserOrders(userId: string) {
  return prisma.order.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    include: {
      items: true,
      payments: { orderBy: { createdAt: "desc" }, take: 1 },
      delivery: true,
    },
  });
}

/**
 * Cancels an unshipped order, atomically restoring stock in Inventory
 * and marking pending/captured payments cancelled/refunded per provider capabilities.
 */
export async function cancelOrder(params: {
  orderNumber: string;
  actorId?: string | null;
  reason: string;
}) {
  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({
      where: { orderNumber: params.orderNumber },
      include: { items: true, payments: true, delivery: true },
    });

    if (!order) {
      throw new Error("Commande introuvable.");
    }

    if (order.status === OrderStatus.CANCELLED) {
      return order;
    }

    const nonCancellable: OrderStatus[] = [
      OrderStatus.SHIPPED,
      OrderStatus.OUT_FOR_DELIVERY,
      OrderStatus.DELIVERED,
    ];
    if (nonCancellable.includes(order.status)) {
      throw new Error(
        "Impossible d'annuler une commande déjà expédiée ou livrée."
      );
    }

    // Restore stock atomically
    for (const item of order.items) {
      const inv = await tx.inventory.findUnique({
        where: { variantId: item.variantId },
      });
      if (inv) {
        const nextQty = inv.quantity + item.quantity;
        await tx.inventory.update({
          where: { variantId: item.variantId },
          data: { quantity: nextQty },
        });
        await tx.productVariant.update({
          where: { id: item.variantId },
          data: { isAvailable: nextQty - inv.reservedQuantity > 0 },
        });
      }
    }

    // Update payment status honestly according to provider refund capability
    for (const payment of order.payments) {
      const desc = PAYMENT_PROVIDER_REGISTRY[payment.provider];
      const nextStatus: PaymentStatus =
        payment.status === PaymentStatus.CAPTURED && desc.supportsRefund
          ? PaymentStatus.REFUNDED
          : PaymentStatus.CANCELLED;
      await tx.payment.update({
        where: { id: payment.id },
        data: { status: nextStatus },
      });
    }

    if (order.delivery) {
      const existingHistory = Array.isArray(order.delivery.trackingHistory)
        ? order.delivery.trackingHistory
        : [];
      await tx.delivery.update({
        where: { id: order.delivery.id },
        data: {
          status: "CANCELLED",
          trackingHistory: [
            ...existingHistory,
            {
              status: "CANCELLED",
              label: `Commande annulée : ${params.reason}`,
              timestamp: new Date().toISOString(),
            },
          ],
        },
      });
    }

    const updated = await tx.order.update({
      where: { id: order.id },
      data: { status: OrderStatus.CANCELLED },
      include: { items: true, payments: true, delivery: true },
    });

    await tx.auditLog.create({
      data: {
        actorId: params.actorId ?? null,
        action: "ORDER_CANCELLED",
        entity: "Order",
        entityId: order.id,
        metadata: {
          orderNumber: order.orderNumber,
          reason: params.reason,
          stockRestored: true,
        },
      },
    });

    return updated;
  }, TX_OPTIONS);
}

/**
 * Idempotently handles a cryptographically verified payment webhook event.
 */
export async function applyVerifiedPaymentWebhook(params: {
  externalRef: string;
  eventStatus: "CAPTURED" | "FAILED" | "REFUNDED";
  rawPayload: Record<string, unknown>;
}) {
  return prisma.$transaction(async (tx) => {
    const payment = await tx.payment.findUnique({
      where: { externalRef: params.externalRef },
      include: { order: { include: { delivery: true } } },
    });

    if (!payment) {
      throw new Error(`Paiement introuvable pour référence ${params.externalRef}.`);
    }

    // Idempotency guard
    if (payment.status === params.eventStatus) {
      return { payment, idempotentHit: true };
    }

    const updatedPayment = await tx.payment.update({
      where: { id: payment.id },
      data: {
        status: params.eventStatus,
        paidAt: params.eventStatus === "CAPTURED" ? new Date() : payment.paidAt,
        providerPayload: {
          ...(typeof payment.providerPayload === "object" &&
            payment.providerPayload !== null
            ? payment.providerPayload
            : {}),
          webhookEvent: params.eventStatus,
          webhookReceivedAt: new Date().toISOString(),
        },
      },
    });

    if (
      params.eventStatus === "CAPTURED" &&
      payment.order.status === OrderStatus.RECEIVED
    ) {
      await tx.order.update({
        where: { id: payment.orderId },
        data: { status: OrderStatus.PAYMENT_CONFIRMED },
      });

      if (payment.order.delivery) {
        const prevHistory = Array.isArray(payment.order.delivery.trackingHistory)
          ? payment.order.delivery.trackingHistory
          : [];
        await tx.delivery.update({
          where: { id: payment.order.delivery.id },
          data: {
            trackingHistory: [
              ...prevHistory,
              {
                status: "PAYMENT_CONFIRMED",
                label:
                  payment.mode === "SANDBOX"
                    ? "Paiement Sandbox confirmé via webhook signé"
                    : "Paiement confirmé via webhook fournisseur",
                timestamp: new Date().toISOString(),
              },
            ],
          },
        });
      }
    }

    await tx.auditLog.create({
      data: {
        action: "PAYMENT_WEBHOOK_APPLIED",
        entity: "Payment",
        entityId: payment.id,
        metadata: {
          externalRef: params.externalRef,
          eventStatus: params.eventStatus,
          mode: payment.mode,
        },
      },
    });

    return { payment: updatedPayment, idempotentHit: false };
  }, TX_OPTIONS).then(async (res) => {
    if (!res.idempotentHit && params.eventStatus === "CAPTURED") {
      await awardLoyaltyForConfirmedOrder(res.payment.orderId).catch((err) =>
        console.error("Loyalty webhook award error:", err)
      );
    }
    return res;
  });
}
