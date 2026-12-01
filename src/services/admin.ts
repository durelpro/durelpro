import {
  DeliveryStatus,
  OrderStatus,
  PaymentStatus,
  Prisma,
  ProductStatus,
  RoleCode,
} from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { awardLoyaltyForConfirmedOrder } from "@/services/loyalty";
import { getPaymentConfiguration } from "@/services/payments";
import { getRealtimeTransport } from "@/services/realtime";
import type {
  AnswerQuestionAdminInput,
  CreateNotificationAdminInput,
  CreateProductImageAdminInput,
  CreateVariantAdminInput,
  UpdateCategoryAdminInput,
  UpdateDeliveryAdminInput,
  UpdateOrderStatusAdminInput,
  UpdatePaymentStatusAdminInput,
  UpdateProductAdminInput,
  UpdateStoreSettingsAdminInput,
  UpdateUserAdminInput,
  UpdateVariantAdminInput,
} from "@/lib/validation/phase7";

const TX_OPTIONS = {
  maxWait: 10000,
  timeout: 20000,
} as const;

export class AdminOperationError extends Error {
  readonly statusCode: number;

  constructor(message: string, statusCode = 400) {
    super(message);
    this.name = "AdminOperationError";
    this.statusCode = statusCode;
  }
}

async function recordAudit(
  tx: Prisma.TransactionClient,
  actorId: string,
  action: string,
  entity: string,
  entityId: string | null,
  metadata?: Prisma.InputJsonValue
) {
  await tx.auditLog.create({
    data: {
      actorId,
      action,
      entity,
      entityId,
      metadata: metadata ?? Prisma.JsonNull,
    },
  });
}

// ============================================================================
// TABLEAU DE BORD & KPI RÉELS
// ============================================================================

export async function getAdminDashboardOverview() {
  const [
    orders,
    productsCount,
    activeProductsCount,
    categoriesCount,
    usersCount,
    promotionsActiveCount,
    reviewsCount,
    unansweredQuestionsCount,
    conversationsCount,
    escalatedConversationsCount,
    lowStockInventories,
    recentOrders,
    recentAudits,
    settings,
    paymentConfig,
  ] = await Promise.all([
    prisma.order.findMany({
      select: {
        id: true,
        status: true,
        totalXaf: true,
        createdAt: true,
      },
    }),
    prisma.product.count(),
    prisma.product.count({ where: { status: ProductStatus.ACTIVE } }),
    prisma.productCategory.count({ where: { isActive: true } }),
    prisma.user.count(),
    prisma.promotion.count({ where: { isActive: true } }),
    prisma.review.count(),
    prisma.productQuestion.count({ where: { answer: null } }),
    prisma.conversation.count(),
    prisma.conversation.count({ where: { escalatedWhatsApp: true } }),
    prisma.inventory.findMany({
      include: {
        variant: {
          include: {
            product: { select: { id: true, name: true, slug: true, brand: true } },
          },
        },
      },
      orderBy: { quantity: "asc" },
    }),
    prisma.order.findMany({
      take: 8,
      orderBy: { createdAt: "desc" },
      include: {
        payments: { take: 1, orderBy: { createdAt: "desc" } },
        delivery: { select: { status: true } },
        _count: { select: { items: true } },
      },
    }),
    prisma.auditLog.findMany({
      take: 15,
      orderBy: { createdAt: "desc" },
      include: {
        actor: { select: { name: true, email: true } },
      },
    }),
    getStoreSettingsAdmin(),
    getPaymentConfiguration(),
  ]);

  const nonCancelledOrders = orders.filter((o) => o.status !== OrderStatus.CANCELLED);
  const totalRevenueXaf = nonCancelledOrders.reduce((acc, o) => acc + o.totalXaf, 0);
  const averageOrderXaf =
    nonCancelledOrders.length > 0
      ? Math.round(totalRevenueXaf / nonCancelledOrders.length)
      : 0;

  const ordersByStatus: Record<string, number> = {};
  for (const status of Object.values(OrderStatus)) {
    ordersByStatus[status] = 0;
  }
  for (const o of orders) {
    ordersByStatus[o.status] = (ordersByStatus[o.status] ?? 0) + 1;
  }

  const lowStockAlerts = lowStockInventories
    .filter((inv) => inv.quantity - inv.reservedQuantity <= inv.lowStockThreshold)
    .map((inv) => ({
      inventoryId: inv.id,
      variantId: inv.variantId,
      sku: inv.variant.sku,
      productName: inv.variant.product.name,
      productSlug: inv.variant.product.slug,
      colorName: inv.variant.colorName,
      size: inv.variant.size,
      quantity: inv.quantity,
      reservedQuantity: inv.reservedQuantity,
      available: Math.max(0, inv.quantity - inv.reservedQuantity),
      lowStockThreshold: inv.lowStockThreshold,
    }));

  return {
    kpis: {
      totalRevenueXaf,
      averageOrderXaf,
      totalOrders: orders.length,
      activeOrders: nonCancelledOrders.filter(
        (o) => o.status !== OrderStatus.DELIVERED
      ).length,
      deliveredOrders: ordersByStatus[OrderStatus.DELIVERED] ?? 0,
      cancelledOrders: ordersByStatus[OrderStatus.CANCELLED] ?? 0,
      productsCount,
      activeProductsCount,
      categoriesCount,
      usersCount,
      promotionsActiveCount,
      reviewsCount,
      unansweredQuestionsCount,
      conversationsCount,
      escalatedConversationsCount,
      lowStockCount: lowStockAlerts.length,
    },
    ordersByStatus,
    lowStockAlerts: lowStockAlerts.slice(0, 20),
    recentOrders: recentOrders.map((o) => ({
      id: o.id,
      orderNumber: o.orderNumber,
      customerName: o.customerName,
      customerPhone: o.customerPhone,
      status: o.status,
      totalXaf: o.totalXaf,
      itemCount: o._count.items,
      paymentStatus: o.payments[0]?.status ?? "PENDING",
      paymentProvider: o.payments[0]?.provider ?? "CASH_ON_DELIVERY",
      paymentMode: o.payments[0]?.mode ?? "SANDBOX",
      deliveryStatus: o.delivery?.status ?? "PENDING_ASSIGNMENT",
      createdAt: o.createdAt.toISOString(),
    })),
    recentAudits: recentAudits.map((a) => ({
      id: a.id,
      action: a.action,
      entity: a.entity,
      entityId: a.entityId,
      actorLabel: a.actor?.name ?? a.actor?.email ?? "Système",
      metadata: a.metadata,
      createdAt: a.createdAt.toISOString(),
    })),
    integrationsStatus: {
      aiConfigured: Boolean(process.env.GEMINI_API_KEY || process.env.OPENAI_API_KEY),
      geminiKeyPresent: Boolean(process.env.GEMINI_API_KEY),
      openaiKeyPresent: Boolean(process.env.OPENAI_API_KEY),
      whatsappConfigured: Boolean(
        settings.whatsappNumber || process.env.NEXT_PUBLIC_WHATSAPP_NUMBER
      ),
      paymentMode: paymentConfig.paymentMode,
      livePaymentProvidersReady: paymentConfig.providers
        .filter((m) => m.liveReady)
        .map((m) => m.provider),
    },
  };
}

// ============================================================================
// PRODUITS, VARIANTES, IMAGES & CATÉGORIES
// ============================================================================

export async function updateProductAdmin(
  productId: string,
  input: UpdateProductAdminInput,
  actorId: string
) {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.product.findUnique({ where: { id: productId } });
    if (!existing) {
      throw new AdminOperationError("Produit introuvable.", 404);
    }

    const updated = await tx.product.update({
      where: { id: productId },
      data: {
        ...(input.name !== undefined ? { name: input.name } : {}),
        ...(input.brand !== undefined ? { brand: input.brand } : {}),
        ...(input.descriptionFr !== undefined
          ? { descriptionFr: input.descriptionFr }
          : {}),
        ...(input.descriptionEn !== undefined
          ? { descriptionEn: input.descriptionEn }
          : {}),
        ...(input.categoryId !== undefined ? { categoryId: input.categoryId } : {}),
        ...(input.basePriceXaf !== undefined
          ? { basePriceXaf: input.basePriceXaf }
          : {}),
        ...(input.compareAtPriceXaf !== undefined
          ? { compareAtPriceXaf: input.compareAtPriceXaf }
          : {}),
        ...(input.status !== undefined ? { status: input.status } : {}),
        ...(input.isFeatured !== undefined ? { isFeatured: input.isFeatured } : {}),
      },
      include: {
        category: true,
        images: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }] },
        variants: { include: { inventory: true }, orderBy: { sortOrder: "asc" } },
      },
    });

    await recordAudit(tx, actorId, "PRODUCT_UPDATED", "Product", updated.id, {
      slug: updated.slug,
      changedFields: Object.keys(input),
    });

    return updated;
  }, TX_OPTIONS);
}

export async function deleteProductAdmin(productId: string, actorId: string) {
  return prisma.$transaction(async (tx) => {
    const product = await tx.product.findUnique({
      where: { id: productId },
      include: {
        variants: {
          include: {
            _count: { select: { orderItems: true } },
          },
        },
      },
    });

    if (!product) {
      throw new AdminOperationError("Produit introuvable.", 404);
    }

    const hasOrderHistory = product.variants.some((v) => v._count.orderItems > 0);
    if (hasOrderHistory) {
      const archived = await tx.product.update({
        where: { id: productId },
        data: { status: ProductStatus.ARCHIVED, isFeatured: false },
      });

      await recordAudit(
        tx,
        actorId,
        "PRODUCT_ARCHIVED_PRESERVING_ORDERS",
        "Product",
        archived.id,
        { slug: archived.slug }
      );

      return {
        mode: "archived" as const,
        product: archived,
        message:
          "Ce produit est lié à des commandes existantes : il a été archivé proprement pour préserver l'historique comptable.",
      };
    }

    await tx.product.delete({ where: { id: productId } });
    await recordAudit(tx, actorId, "PRODUCT_DELETED", "Product", product.id, {
      slug: product.slug,
      name: product.name,
    });

    return {
      mode: "deleted" as const,
      product: null,
      message: "Produit supprimé définitivement.",
    };
  }, TX_OPTIONS);
}

export async function createVariantAdmin(
  productId: string,
  input: CreateVariantAdminInput,
  actorId: string
) {
  return prisma.$transaction(async (tx) => {
    const product = await tx.product.findUnique({ where: { id: productId } });
    if (!product) {
      throw new AdminOperationError("Produit parent introuvable.", 404);
    }

    const variant = await tx.productVariant.create({
      data: {
        productId,
        sku: input.sku,
        colorName: input.colorName,
        colorHex: input.colorHex,
        size: input.size,
        priceXaf: input.priceXaf,
        isAvailable: input.isAvailable && input.quantity > 0,
        inventory: {
          create: {
            quantity: input.quantity,
            reservedQuantity: 0,
            lowStockThreshold: input.lowStockThreshold,
          },
        },
      },
      include: { inventory: true },
    });

    await recordAudit(tx, actorId, "VARIANT_CREATED", "ProductVariant", variant.id, {
      productId,
      sku: variant.sku,
      priceXaf: variant.priceXaf,
      quantity: input.quantity,
    });

    return variant;
  }, TX_OPTIONS);
}

export async function updateVariantAdmin(
  variantId: string,
  input: UpdateVariantAdminInput,
  actorId: string
) {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.productVariant.findUnique({
      where: { id: variantId },
      include: { inventory: true },
    });

    if (!existing) {
      throw new AdminOperationError("Variante introuvable.", 404);
    }

    const updated = await tx.productVariant.update({
      where: { id: variantId },
      data: {
        ...(input.priceXaf !== undefined ? { priceXaf: input.priceXaf } : {}),
        ...(input.colorName !== undefined ? { colorName: input.colorName } : {}),
        ...(input.colorHex !== undefined ? { colorHex: input.colorHex } : {}),
        ...(input.size !== undefined ? { size: input.size } : {}),
        ...(input.isAvailable !== undefined ? { isAvailable: input.isAvailable } : {}),
      },
      include: { inventory: true },
    });

    if (input.lowStockThreshold !== undefined && existing.inventory) {
      await tx.inventory.update({
        where: { variantId },
        data: { lowStockThreshold: input.lowStockThreshold },
      });
    }

    await recordAudit(tx, actorId, "VARIANT_UPDATED", "ProductVariant", variantId, {
      sku: updated.sku,
      previousPriceXaf: existing.priceXaf,
      nextPriceXaf: updated.priceXaf,
      changedFields: Object.keys(input),
    });

    return tx.productVariant.findUniqueOrThrow({
      where: { id: variantId },
      include: { inventory: true },
    });
  }, TX_OPTIONS);
}

export async function addProductImageAdmin(
  productId: string,
  input: CreateProductImageAdminInput,
  actorId: string
) {
  return prisma.$transaction(async (tx) => {
    const product = await tx.product.findUnique({ where: { id: productId } });
    if (!product) {
      throw new AdminOperationError("Produit introuvable.", 404);
    }

    if (input.isPrimary) {
      await tx.productImage.updateMany({
        where: { productId },
        data: { isPrimary: false },
      });
    }

    const image = await tx.productImage.create({
      data: {
        productId,
        variantId: input.variantId ?? null,
        url: input.url,
        alt: input.alt,
        colorName: input.colorName ?? null,
        width: input.width ?? null,
        height: input.height ?? null,
        sha256: input.sha256 ?? null,
        isPrimary: input.isPrimary,
        isAiGenerated: input.isAiGenerated,
        qualityAlert: input.qualityAlert ?? null,
      },
    });

    await recordAudit(tx, actorId, "PRODUCT_IMAGE_ADDED", "ProductImage", image.id, {
      productId,
      url: image.url.startsWith("data:") ? "inline-webp" : image.url,
      isAiGenerated: image.isAiGenerated,
      isPrimary: image.isPrimary,
    });

    return image;
  }, TX_OPTIONS);
}

export async function setPrimaryProductImageAdmin(imageId: string, actorId: string) {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.productImage.findUnique({ where: { id: imageId } });
    if (!existing) {
      throw new AdminOperationError("Image produit introuvable.", 404);
    }

    await tx.productImage.updateMany({
      where: { productId: existing.productId },
      data: { isPrimary: false },
    });

    const updated = await tx.productImage.update({
      where: { id: imageId },
      data: { isPrimary: true },
    });

    await recordAudit(tx, actorId, "PRODUCT_IMAGE_SET_PRIMARY", "ProductImage", imageId, {
      productId: existing.productId,
    });

    return updated;
  }, TX_OPTIONS);
}

export async function deleteProductImageAdmin(imageId: string, actorId: string) {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.productImage.findUnique({ where: { id: imageId } });
    if (!existing) {
      throw new AdminOperationError("Image produit introuvable.", 404);
    }

    await tx.productImage.delete({ where: { id: imageId } });
    await recordAudit(tx, actorId, "PRODUCT_IMAGE_DELETED", "ProductImage", imageId, {
      productId: existing.productId,
      url: existing.url.startsWith("data:") ? "inline-webp" : existing.url,
    });
    return { deleted: true };
  }, TX_OPTIONS);
}

export async function updateCategoryAdmin(
  categoryId: string,
  input: UpdateCategoryAdminInput,
  actorId: string
) {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.productCategory.findUnique({ where: { id: categoryId } });
    if (!existing) {
      throw new AdminOperationError("Catégorie introuvable.", 404);
    }

    const updated = await tx.productCategory.update({
      where: { id: categoryId },
      data: {
        ...(input.nameFr !== undefined ? { nameFr: input.nameFr } : {}),
        ...(input.nameEn !== undefined ? { nameEn: input.nameEn } : {}),
        ...(input.descriptionFr !== undefined
          ? { descriptionFr: input.descriptionFr }
          : {}),
        ...(input.descriptionEn !== undefined
          ? { descriptionEn: input.descriptionEn }
          : {}),
        ...(input.groupKey !== undefined ? { groupKey: input.groupKey } : {}),
        ...(input.sortOrder !== undefined ? { sortOrder: input.sortOrder } : {}),
        ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
      },
      include: { _count: { select: { products: true } } },
    });

    await recordAudit(tx, actorId, "CATEGORY_UPDATED", "ProductCategory", updated.id, {
      slug: updated.slug,
      changedFields: Object.keys(input),
    });

    return updated;
  }, TX_OPTIONS);
}

// ============================================================================
// COMMANDES, PAIEMENTS & LIVRAISONS
// ============================================================================

export async function listAdminOrders(statusFilter?: OrderStatus) {
  return prisma.order.findMany({
    where: statusFilter ? { status: statusFilter } : undefined,
    orderBy: { createdAt: "desc" },
    take: 100,
    include: {
      items: true,
      payments: { orderBy: { createdAt: "desc" } },
      delivery: {
        include: {
          courier: { select: { id: true, name: true, email: true, phone: true } },
        },
      },
      promotion: { select: { code: true, name: true } },
    },
  });
}

export async function updateOrderStatusAdmin(
  orderId: string,
  input: UpdateOrderStatusAdminInput,
  actorId: string
) {
  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({
      where: { id: orderId },
      include: { delivery: true },
    });
    if (!order) {
      throw new AdminOperationError("Commande introuvable.", 404);
    }

    const updated = await tx.order.update({
      where: { id: orderId },
      data: {
        status: input.status,
        ...(input.note ? { notes: input.note } : {}),
      },
      include: {
        items: true,
        payments: { orderBy: { createdAt: "desc" } },
        delivery: true,
      },
    });

    // Synchroniser le statut de livraison associé lorsque cohérent
    if (order.delivery) {
      let nextDeliveryStatus: DeliveryStatus | null = null;
      if (input.status === OrderStatus.OUT_FOR_DELIVERY) {
        nextDeliveryStatus = DeliveryStatus.IN_TRANSIT;
      } else if (input.status === OrderStatus.DELIVERED) {
        nextDeliveryStatus = DeliveryStatus.DELIVERED;
      } else if (input.status === OrderStatus.CANCELLED) {
        nextDeliveryStatus = DeliveryStatus.CANCELLED;
      }

      if (nextDeliveryStatus) {
        const currentHistory = Array.isArray(order.delivery.trackingHistory)
          ? order.delivery.trackingHistory
          : [];
        await tx.delivery.update({
          where: { id: order.delivery.id },
          data: {
            status: nextDeliveryStatus,
            ...(nextDeliveryStatus === DeliveryStatus.DELIVERED
              ? { deliveredAt: new Date() }
              : {}),
            trackingHistory: [
              ...currentHistory,
              {
                status: nextDeliveryStatus,
                at: new Date().toISOString(),
                note: input.note ?? `Statut commande mis à jour : ${input.status}`,
              },
            ],
          },
        });
      }
    }

    // Créer une notification in-app réelle si la commande appartient à un compte
    if (order.userId) {
      await tx.notification.create({
        data: {
          userId: order.userId,
          title: `Commande ${order.orderNumber} : ${input.status}`,
          body:
            input.note ??
            `Le statut de votre commande ${order.orderNumber} est passé à ${input.status}.`,
          linkUrl: `/commandes/${order.orderNumber}`,
        },
      });
    }

    await recordAudit(tx, actorId, "ORDER_STATUS_UPDATED", "Order", order.id, {
      orderNumber: order.orderNumber,
      previousStatus: order.status,
      nextStatus: input.status,
      note: input.note ?? null,
    });

    return updated;
  }, TX_OPTIONS).then(async (updated) => {
    if (
      updated.status === OrderStatus.PAYMENT_CONFIRMED ||
      updated.status === OrderStatus.DELIVERED
    ) {
      await awardLoyaltyForConfirmedOrder(updated.id).catch((err) =>
        console.error("Loyalty award error:", err)
      );
    }
    getRealtimeTransport().publishOrderUpdate({
      type: "ORDER_UPDATED",
      orderNumber: updated.orderNumber,
      orderStatus: updated.status,
      deliveryStatus: updated.delivery?.status,
      hasLiveGps: updated.delivery?.hasLiveGps,
      timestamp: new Date().toISOString(),
    });
    return updated;
  });
}

export async function listAdminPayments() {
  return prisma.payment.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
    include: {
      order: {
        select: {
          id: true,
          orderNumber: true,
          customerName: true,
          status: true,
          totalXaf: true,
        },
      },
    },
  });
}

export async function updatePaymentStatusAdmin(
  paymentId: string,
  input: UpdatePaymentStatusAdminInput,
  actorId: string
) {
  return prisma.$transaction(async (tx) => {
    const payment = await tx.payment.findUnique({
      where: { id: paymentId },
      include: { order: true },
    });
    if (!payment) {
      throw new AdminOperationError("Paiement introuvable.", 404);
    }

    const updated = await tx.payment.update({
      where: { id: paymentId },
      data: {
        status: input.status,
        ...(input.externalRef ? { externalRef: input.externalRef } : {}),
        ...(input.status === PaymentStatus.CAPTURED ? { paidAt: new Date() } : {}),
      },
      include: {
        order: { select: { id: true, orderNumber: true, status: true } },
      },
    });

    if (
      input.status === PaymentStatus.CAPTURED &&
      payment.order.status === OrderStatus.RECEIVED
    ) {
      await tx.order.update({
        where: { id: payment.orderId },
        data: { status: OrderStatus.PAYMENT_CONFIRMED },
      });
    }

    await recordAudit(tx, actorId, "PAYMENT_STATUS_UPDATED", "Payment", payment.id, {
      orderNumber: payment.order.orderNumber,
      provider: payment.provider,
      mode: payment.mode,
      previousStatus: payment.status,
      nextStatus: input.status,
    });

    return updated;
  }, TX_OPTIONS);
}

export async function listAdminDeliveries() {
  const [deliveries, couriers] = await Promise.all([
    prisma.delivery.findMany({
      orderBy: { updatedAt: "desc" },
      take: 100,
      include: {
        order: {
          select: {
            id: true,
            orderNumber: true,
            customerName: true,
            customerPhone: true,
            shippingSummary: true,
            status: true,
            totalXaf: true,
          },
        },
        courier: {
          select: { id: true, name: true, email: true, phone: true },
        },
      },
    }),
    prisma.user.findMany({
      where: { isActive: true, role: { code: RoleCode.COURIER } },
      select: { id: true, name: true, email: true, phone: true },
      orderBy: { name: "asc" },
    }),
  ]);

  return { deliveries, couriers };
}

export async function updateDeliveryAdmin(
  deliveryId: string,
  input: UpdateDeliveryAdminInput,
  actorId: string
) {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.delivery.findUnique({
      where: { id: deliveryId },
      include: { order: true },
    });
    if (!existing) {
      throw new AdminOperationError("Livraison introuvable.", 404);
    }

    if (input.courierId) {
      const courier = await tx.user.findUnique({
        where: { id: input.courierId },
        include: { role: true },
      });
      if (!courier || !courier.isActive || courier.role.code !== RoleCode.COURIER) {
        throw new AdminOperationError(
          "Le livreur sélectionné doit être un utilisateur actif avec le rôle COURIER.",
          400
        );
      }
    }

    const nextStatus =
      input.status ??
      (input.courierId && existing.status === DeliveryStatus.PENDING_ASSIGNMENT
        ? DeliveryStatus.ASSIGNED
        : existing.status);

    const currentHistory = Array.isArray(existing.trackingHistory)
      ? existing.trackingHistory
      : [];

    const updated = await tx.delivery.update({
      where: { id: deliveryId },
      data: {
        status: nextStatus,
        ...(input.courierId !== undefined ? { courierId: input.courierId } : {}),
        ...(input.confirmationNote !== undefined
          ? { confirmationNote: input.confirmationNote }
          : {}),
        ...(input.incidentNote !== undefined
          ? { incidentNote: input.incidentNote }
          : {}),
        ...(input.estimatedAt !== undefined
          ? { estimatedAt: input.estimatedAt ? new Date(input.estimatedAt) : null }
          : {}),
        ...(nextStatus === DeliveryStatus.DELIVERED
          ? { deliveredAt: new Date() }
          : {}),
        trackingHistory: [
          ...currentHistory,
          {
            status: nextStatus,
            at: new Date().toISOString(),
            note:
              input.incidentNote ??
              input.confirmationNote ??
              `Livraison mise à jour (${nextStatus})`,
          },
        ],
      },
      include: {
        order: { select: { id: true, orderNumber: true, status: true } },
        courier: { select: { id: true, name: true, email: true } },
      },
    });

    if (nextStatus === DeliveryStatus.DELIVERED) {
      await tx.order.update({
        where: { id: existing.orderId },
        data: { status: OrderStatus.DELIVERED },
      });
    } else if (nextStatus === DeliveryStatus.IN_TRANSIT) {
      await tx.order.update({
        where: { id: existing.orderId },
        data: { status: OrderStatus.OUT_FOR_DELIVERY },
      });
    }

    await recordAudit(tx, actorId, "DELIVERY_UPDATED", "Delivery", deliveryId, {
      orderNumber: existing.order.orderNumber,
      previousStatus: existing.status,
      nextStatus,
      courierId: updated.courierId,
    });

    return updated;
  }, TX_OPTIONS).then((updated) => {
    getRealtimeTransport().publishOrderUpdate({
      type: "DELIVERY_UPDATED",
      orderNumber: updated.order.orderNumber,
      orderStatus: updated.order.status,
      deliveryStatus: updated.status,
      hasLiveGps: updated.hasLiveGps,
      timestamp: new Date().toISOString(),
    });
    return updated;
  });
}

// ============================================================================
// UTILISATEURS, CLIENTS & RÔLES RBAC
// ============================================================================

export async function listAdminUsers() {
  const [users, roles] = await Promise.all([
    prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        email: true,
        name: true,
        phone: true,
        isActive: true,
        createdAt: true,
        role: {
          select: { id: true, code: true, name: true, permissions: true },
        },
        loyaltyAccount: {
          select: { pointsBalance: true, tier: true },
        },
        _count: {
          select: { orders: true, reviews: true, wishlists: true },
        },
      },
    }),
    prisma.role.findMany({ orderBy: { code: "asc" } }),
  ]);

  return { users, roles };
}

export async function updateUserAdmin(
  targetUserId: string,
  input: UpdateUserAdminInput,
  actorId: string
) {
  return prisma.$transaction(async (tx) => {
    const target = await tx.user.findUnique({
      where: { id: targetUserId },
      include: { role: true },
    });
    if (!target) {
      throw new AdminOperationError("Utilisateur introuvable.", 404);
    }

    const isDemotingOwner =
      target.role.code === RoleCode.OWNER &&
      ((input.roleCode !== undefined && input.roleCode !== RoleCode.OWNER) ||
        input.isActive === false);

    if (isDemotingOwner) {
      const activeOwnersCount = await tx.user.count({
        where: {
          isActive: true,
          role: { code: RoleCode.OWNER },
        },
      });
      if (activeOwnersCount <= 1) {
        throw new AdminOperationError(
          "Impossible de désactiver ou rétrograder le dernier Propriétaire (OWNER) actif.",
          409
        );
      }
      if (targetUserId === actorId) {
        throw new AdminOperationError(
          "Par sécurité, vous ne pouvez pas retirer vos propres droits OWNER.",
          409
        );
      }
    }

    let nextRoleId = target.roleId;
    if (input.roleCode && input.roleCode !== target.role.code) {
      const roleRecord = await tx.role.findUnique({
        where: { code: input.roleCode },
      });
      if (!roleRecord) {
        throw new AdminOperationError("Rôle cible introuvable.", 404);
      }
      nextRoleId = roleRecord.id;
    }

    const updated = await tx.user.update({
      where: { id: targetUserId },
      data: {
        roleId: nextRoleId,
        ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
        ...(input.name !== undefined ? { name: input.name } : {}),
        ...(input.phone !== undefined ? { phone: input.phone } : {}),
      },
      select: {
        id: true,
        email: true,
        name: true,
        phone: true,
        isActive: true,
        role: { select: { code: true, name: true } },
      },
    });

    await recordAudit(tx, actorId, "USER_ADMIN_UPDATED", "User", targetUserId, {
      email: target.email,
      previousRole: target.role.code,
      nextRole: updated.role.code,
      previousActive: target.isActive,
      nextActive: updated.isActive,
    });

    return updated;
  }, TX_OPTIONS);
}

// ============================================================================
// MODÉRATION AVIS & QUESTIONS PRODUITS
// ============================================================================

export async function listAdminReviewsAndQuestions() {
  const [reviews, questions] = await Promise.all([
    prisma.review.findMany({
      orderBy: { createdAt: "desc" },
      take: 100,
      include: {
        user: { select: { name: true, email: true } },
        product: { select: { name: true, slug: true } },
      },
    }),
    prisma.productQuestion.findMany({
      orderBy: { createdAt: "desc" },
      take: 100,
      include: {
        product: { select: { name: true, slug: true } },
      },
    }),
  ]);

  return { reviews, questions };
}

export async function moderateReviewAdmin(
  reviewId: string,
  isPublished: boolean,
  actorId: string
) {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.review.findUnique({ where: { id: reviewId } });
    if (!existing) {
      throw new AdminOperationError("Avis introuvable.", 404);
    }

    const updated = await tx.review.update({
      where: { id: reviewId },
      data: { isPublished },
    });

    await recordAudit(tx, actorId, "REVIEW_MODERATED", "Review", reviewId, {
      productId: existing.productId,
      isPublished,
    });

    return updated;
  }, TX_OPTIONS);
}

export async function answerQuestionAdmin(
  questionId: string,
  input: AnswerQuestionAdminInput,
  actorId: string
) {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.productQuestion.findUnique({
      where: { id: questionId },
    });
    if (!existing) {
      throw new AdminOperationError("Question produit introuvable.", 404);
    }

    const updated = await tx.productQuestion.update({
      where: { id: questionId },
      data: {
        ...(input.answer !== undefined
          ? { answer: input.answer, answeredAt: new Date() }
          : {}),
        ...(input.isPublished !== undefined
          ? { isPublished: input.isPublished }
          : {}),
      },
    });

    await recordAudit(
      tx,
      actorId,
      "PRODUCT_QUESTION_UPDATED",
      "ProductQuestion",
      questionId,
      {
        productId: existing.productId,
        answered: Boolean(updated.answer),
        isPublished: updated.isPublished,
      }
    );

    return updated;
  }, TX_OPTIONS);
}

// ============================================================================
// CONVERSATIONS BOT, NOTIFICATIONS & JOURNAL D'AUDIT
// ============================================================================

export async function listAdminConversations() {
  return prisma.conversation.findMany({
    orderBy: { updatedAt: "desc" },
    take: 50,
    include: {
      user: { select: { name: true, email: true } },
      messages: {
        orderBy: { createdAt: "desc" },
        take: 4,
      },
      _count: { select: { messages: true } },
    },
  });
}

export async function listAdminNotifications() {
  return prisma.notification.findMany({
    orderBy: { createdAt: "desc" },
    take: 80,
    include: {
      user: { select: { name: true, email: true } },
    },
  });
}

export async function sendAdminNotification(
  input: CreateNotificationAdminInput,
  actorId: string
) {
  return prisma.$transaction(async (tx) => {
    const user = await tx.user.findUnique({ where: { id: input.userId } });
    if (!user) {
      throw new AdminOperationError("Destinataire introuvable.", 404);
    }

    const notification = await tx.notification.create({
      data: {
        userId: input.userId,
        channel: input.channel,
        title: input.title,
        body: input.body,
        linkUrl: input.linkUrl ?? null,
      },
      include: {
        user: { select: { name: true, email: true } },
      },
    });

    await recordAudit(
      tx,
      actorId,
      "NOTIFICATION_SENT",
      "Notification",
      notification.id,
      {
        userId: input.userId,
        channel: input.channel,
        title: input.title,
      }
    );

    return notification;
  }, TX_OPTIONS);
}

export async function listAuditLogsAdmin(limit = 100) {
  return prisma.auditLog.findMany({
    orderBy: { createdAt: "desc" },
    take: Math.min(Math.max(limit, 1), 250),
    include: {
      actor: { select: { name: true, email: true } },
    },
  });
}

// ============================================================================
// PARAMÈTRES BOUTIQUE, IA & WHATSAPP
// ============================================================================

export async function getStoreSettingsAdmin() {
  return prisma.storeSettings.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      storeName: "ZAPATA Shop",
      defaultLocale: "fr",
      defaultCurrency: "XAF",
      fxEurToXaf: 655.957,
      fxUsdToXaf: 605,
      aiProvider: "none",
      paymentMode: "SANDBOX",
      enabledPaymentProviders: [
        "ORANGE_MONEY",
        "MTN_MOMO",
        "CARD",
        "CASH_ON_DELIVERY",
      ],
    },
  });
}

export async function updateStoreSettingsAdmin(
  input: UpdateStoreSettingsAdminInput,
  actorId: string
) {
  return prisma.$transaction(async (tx) => {
    const current = await tx.storeSettings.upsert({
      where: { id: "default" },
      update: {},
      create: { id: "default" },
    });

    const updated = await tx.storeSettings.update({
      where: { id: "default" },
      data: {
        ...(input.storeName !== undefined ? { storeName: input.storeName } : {}),
        ...(input.defaultLocale !== undefined
          ? { defaultLocale: input.defaultLocale }
          : {}),
        ...(input.defaultCurrency !== undefined
          ? { defaultCurrency: input.defaultCurrency }
          : {}),
        ...(input.fxEurToXaf !== undefined ? { fxEurToXaf: input.fxEurToXaf } : {}),
        ...(input.fxUsdToXaf !== undefined ? { fxUsdToXaf: input.fxUsdToXaf } : {}),
        ...(input.whatsappNumber !== undefined
          ? {
              whatsappNumber:
                input.whatsappNumber && input.whatsappNumber.trim().length > 0
                  ? input.whatsappNumber.trim()
                  : null,
            }
          : {}),
        ...(input.aiProvider !== undefined ? { aiProvider: input.aiProvider } : {}),
        ...(input.paymentMode !== undefined ? { paymentMode: input.paymentMode } : {}),
        ...(input.enabledPaymentProviders !== undefined
          ? { enabledPaymentProviders: input.enabledPaymentProviders }
          : {}),
        ...(input.shippingConfig !== undefined
          ? { shippingConfig: input.shippingConfig as Prisma.InputJsonValue }
          : {}),
      },
    });

    await recordAudit(
      tx,
      actorId,
      "STORE_SETTINGS_UPDATED",
      "StoreSettings",
      updated.id,
      {
        changedFields: Object.keys(input),
        previousPaymentMode: current.paymentMode,
        nextPaymentMode: updated.paymentMode,
        aiProvider: updated.aiProvider,
        whatsappConfigured: Boolean(updated.whatsappNumber),
      }
    );

    return updated;
  }, TX_OPTIONS);
}

// ============================================================================
// RAPPORTS COMMERCIAUX & EXPORT CSV RÉEL
// ============================================================================

export async function getAdminReports() {
  const [orders, orderItems, categories] = await Promise.all([
    prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        orderNumber: true,
        customerName: true,
        status: true,
        subtotalXaf: true,
        discountXaf: true,
        shippingXaf: true,
        totalXaf: true,
        createdAt: true,
      },
    }),
    prisma.orderItem.findMany({
      where: { order: { status: { not: OrderStatus.CANCELLED } } },
      select: {
        productName: true,
        sku: true,
        quantity: true,
        totalXaf: true,
      },
    }),
    prisma.productCategory.findMany({
      include: {
        _count: { select: { products: true } },
      },
      orderBy: { sortOrder: "asc" },
    }),
  ]);

  const byProduct = new Map<
    string,
    { productName: string; unitsSold: number; revenueXaf: number }
  >();
  for (const item of orderItems) {
    const existing = byProduct.get(item.productName) ?? {
      productName: item.productName,
      unitsSold: 0,
      revenueXaf: 0,
    };
    existing.unitsSold += item.quantity;
    existing.revenueXaf += item.totalXaf;
    byProduct.set(item.productName, existing);
  }

  const topProducts = [...byProduct.values()]
    .sort((a, b) => b.revenueXaf - a.revenueXaf)
    .slice(0, 10);

  const totalDiscountsXaf = orders
    .filter((o) => o.status !== OrderStatus.CANCELLED)
    .reduce((acc, o) => acc + o.discountXaf, 0);

  const totalShippingXaf = orders
    .filter((o) => o.status !== OrderStatus.CANCELLED)
    .reduce((acc, o) => acc + o.shippingXaf, 0);

  return {
    generatedAt: new Date().toISOString(),
    ordersSummary: orders.map((o) => ({
      ...o,
      createdAt: o.createdAt.toISOString(),
    })),
    topProducts,
    totalDiscountsXaf,
    totalShippingXaf,
    categoryCatalogDistribution: categories.map((c) => ({
      slug: c.slug,
      nameFr: c.nameFr,
      productCount: c._count.products,
      isActive: c.isActive,
    })),
  };
}

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  // Neutraliser l'injection de formule tableur (=, +, -, @)
  const safe = /^[=+\-@]/.test(str) ? `'${str}` : str;
  if (/[",\n\r]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export function buildOrdersCsv(
  rows: ReadonlyArray<{
    orderNumber: string;
    createdAt: string;
    customerName: string;
    status: string;
    subtotalXaf: number;
    discountXaf: number;
    shippingXaf: number;
    totalXaf: number;
  }>
): string {
  const header = [
    "NumeroCommande",
    "DateISO",
    "Client",
    "Statut",
    "SousTotalXAF",
    "RemiseXAF",
    "LivraisonXAF",
    "TotalXAF",
  ].join(",");

  const lines = rows.map((r) =>
    [
      r.orderNumber,
      r.createdAt,
      r.customerName,
      r.status,
      r.subtotalXaf,
      r.discountXaf,
      r.shippingXaf,
      r.totalXaf,
    ]
      .map(escapeCsvCell)
      .join(",")
  );

  return [header, ...lines].join("\n");
}
