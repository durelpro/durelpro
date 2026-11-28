import { prisma } from "@/lib/db/prisma";
import type { ShippingMethodCode } from "@/lib/validation/phase5";
import { evaluatePromotionServer, type PromotionEvaluationResult } from "./promotions";
import { calculateShippingFeeXaf } from "./shipping";

export interface CartIdentity {
  userId?: string | null;
  sessionId?: string | null;
}

export interface CartItemSummary {
  readonly id: string;
  readonly variantId: string;
  readonly productId: string;
  readonly productSlug: string;
  readonly productName: string;
  readonly brand: string;
  readonly categoryId: string;
  readonly sku: string;
  readonly colorName: string;
  readonly colorHex: string;
  readonly size: string;
  readonly unitPriceXaf: number;
  readonly quantity: number;
  readonly lineTotalXaf: number;
  readonly availableStock: number;
  readonly imageUrl: string | null;
  readonly isAiGenerated: boolean;
}

export interface CartSummary {
  readonly cartId: string | null;
  readonly items: readonly CartItemSummary[];
  readonly itemCount: number;
  readonly subtotalXaf: number;
  readonly discountXaf: number;
  readonly shippingXaf: number;
  readonly totalXaf: number;
  readonly promotion: PromotionEvaluationResult | null;
}

export class CartStockError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "CartStockError";
  }
}

async function resolveOrCreateCart(identity: CartIdentity) {
  if (identity.userId) {
    const existing = await prisma.cart.findUnique({
      where: { userId: identity.userId },
    });
    if (existing) return existing;
    return prisma.cart.create({ data: { userId: identity.userId } });
  }

  if (identity.sessionId) {
    const existing = await prisma.cart.findUnique({
      where: { sessionId: identity.sessionId },
    });
    if (existing) return existing;
    return prisma.cart.create({ data: { sessionId: identity.sessionId } });
  }

  throw new Error("Identifiant panier (userId ou sessionId) requis.");
}

async function findExistingCart(identity: CartIdentity) {
  if (identity.userId) {
    return prisma.cart.findUnique({ where: { userId: identity.userId } });
  }
  if (identity.sessionId) {
    return prisma.cart.findUnique({ where: { sessionId: identity.sessionId } });
  }
  return null;
}

/**
 * Loads the persisted PostgreSQL cart and calculates all prices, promotions,
 * shipping fees, and final integer XAF totals strictly on the server.
 */
export async function getCartSummary(
  identity: CartIdentity,
  options?: {
    promoCode?: string;
    shippingMethod?: ShippingMethodCode;
  }
): Promise<CartSummary> {
  const cart = await findExistingCart(identity);
  if (!cart) {
    return {
      cartId: null,
      items: [],
      itemCount: 0,
      subtotalXaf: 0,
      discountXaf: 0,
      shippingXaf: 0,
      totalXaf: 0,
      promotion: null,
    };
  }

  const rows = await prisma.cartItem.findMany({
    where: { cartId: cart.id },
    orderBy: { createdAt: "asc" },
    include: {
      variant: {
        include: {
          inventory: true,
          product: {
            include: {
              images: {
                orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }],
                take: 1,
              },
            },
          },
        },
      },
    },
  });

  const items: CartItemSummary[] = rows.map((row) => {
    const qtyStock = row.variant.inventory?.quantity ?? 0;
    const reserved = row.variant.inventory?.reservedQuantity ?? 0;
    const availableStock = Math.max(0, qtyStock - reserved);
    const unitPriceXaf = row.variant.priceXaf;

    return {
      id: row.id,
      variantId: row.variantId,
      productId: row.variant.productId,
      productSlug: row.variant.product.slug,
      productName: row.variant.product.name,
      brand: row.variant.product.brand,
      categoryId: row.variant.product.categoryId,
      sku: row.variant.sku,
      colorName: row.variant.colorName,
      colorHex: row.variant.colorHex,
      size: row.variant.size,
      unitPriceXaf,
      quantity: row.quantity,
      lineTotalXaf: unitPriceXaf * row.quantity,
      availableStock,
      imageUrl: row.variant.product.images[0]?.url ?? null,
      isAiGenerated: row.variant.product.images[0]?.isAiGenerated ?? false,
    };
  });

  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);
  const subtotalXaf = items.reduce((sum, i) => sum + i.lineTotalXaf, 0);

  let promotion: PromotionEvaluationResult | null = null;
  if (subtotalXaf > 0) {
    const singleProductId =
      items.length === 1 ? items[0]?.productId : undefined;
    const singleCategoryId =
      items.length === 1 ? items[0]?.categoryId : undefined;

    const evaluated = await evaluatePromotionServer({
      subtotalXaf,
      code: options?.promoCode,
      productId: singleProductId,
      categoryId: singleCategoryId,
    });
    if (evaluated.applied || options?.promoCode) {
      promotion = evaluated;
    }
  }

  const discountXaf = promotion?.applied ? promotion.discountXaf : 0;
  const afterDiscount = Math.max(0, subtotalXaf - discountXaf);
  const shippingXaf =
    items.length > 0 && options?.shippingMethod
      ? calculateShippingFeeXaf(options.shippingMethod, afterDiscount)
      : 0;
  const totalXaf = afterDiscount + shippingXaf;

  return {
    cartId: cart.id,
    items,
    itemCount,
    subtotalXaf,
    discountXaf,
    shippingXaf,
    totalXaf,
    promotion,
  };
}

export async function addToCart(
  identity: CartIdentity,
  variantId: string,
  quantity: number
): Promise<CartSummary> {
  const variant = await prisma.productVariant.findUnique({
    where: { id: variantId },
    include: { inventory: true, product: true },
  });

  if (!variant) {
    throw new CartStockError("Variante produit introuvable.");
  }

  if (variant.priceXaf <= 0) {
    throw new CartStockError(
      "Cette pièce n'a pas encore de tarif FCFA commercial validé."
    );
  }

  const available = Math.max(
    0,
    (variant.inventory?.quantity ?? 0) -
      (variant.inventory?.reservedQuantity ?? 0)
  );

  const cart = await resolveOrCreateCart(identity);
  const existingItem = await prisma.cartItem.findUnique({
    where: { cartId_variantId: { cartId: cart.id, variantId } },
  });

  const targetQty = (existingItem?.quantity ?? 0) + quantity;
  if (targetQty > available) {
    throw new CartStockError(
      available === 0
        ? `Stock épuisé pour ${variant.product.name} (${variant.colorName} · ${variant.size}).`
        : `Stock insuffisant : seulement ${available} unité(s) disponible(s) pour cette taille.`
    );
  }

  await prisma.cartItem.upsert({
    where: { cartId_variantId: { cartId: cart.id, variantId } },
    update: { quantity: targetQty },
    create: { cartId: cart.id, variantId, quantity: targetQty },
  });

  return getCartSummary(identity);
}

export async function updateCartItemQuantity(
  identity: CartIdentity,
  variantId: string,
  quantity: number
): Promise<CartSummary> {
  const cart = await findExistingCart(identity);
  if (!cart) {
    return getCartSummary(identity);
  }

  if (quantity <= 0) {
    await prisma.cartItem.deleteMany({
      where: { cartId: cart.id, variantId },
    });
    return getCartSummary(identity);
  }

  const variant = await prisma.productVariant.findUnique({
    where: { id: variantId },
    include: { inventory: true },
  });
  if (!variant) {
    throw new CartStockError("Variante introuvable.");
  }

  const available = Math.max(
    0,
    (variant.inventory?.quantity ?? 0) -
      (variant.inventory?.reservedQuantity ?? 0)
  );
  if (quantity > available) {
    throw new CartStockError(
      `Quantité demandée (${quantity}) supérieure au stock réel disponible (${available}).`
    );
  }

  await prisma.cartItem.updateMany({
    where: { cartId: cart.id, variantId },
    data: { quantity },
  });

  return getCartSummary(identity);
}

export async function removeCartItem(
  identity: CartIdentity,
  variantId: string
): Promise<CartSummary> {
  const cart = await findExistingCart(identity);
  if (cart) {
    await prisma.cartItem.deleteMany({
      where: { cartId: cart.id, variantId },
    });
  }
  return getCartSummary(identity);
}

/**
 * Merges an anonymous guest session cart into the authenticated user's cart
 * without ever exceeding real available inventory.
 */
export async function mergeGuestCartIntoUserCart(
  guestSessionId: string,
  userId: string
): Promise<void> {
  const guestCart = await prisma.cart.findUnique({
    where: { sessionId: guestSessionId },
    include: {
      items: { include: { variant: { include: { inventory: true } } } },
    },
  });

  if (!guestCart || guestCart.items.length === 0) return;

  const userCart = await resolveOrCreateCart({ userId });

  for (const item of guestCart.items) {
    const available = Math.max(
      0,
      (item.variant.inventory?.quantity ?? 0) -
        (item.variant.inventory?.reservedQuantity ?? 0)
    );
    if (available <= 0) continue;

    const existing = await prisma.cartItem.findUnique({
      where: {
        cartId_variantId: { cartId: userCart.id, variantId: item.variantId },
      },
    });
    const mergedQty = Math.min(available, (existing?.quantity ?? 0) + item.quantity);

    await prisma.cartItem.upsert({
      where: {
        cartId_variantId: { cartId: userCart.id, variantId: item.variantId },
      },
      update: { quantity: mergedQty },
      create: {
        cartId: userCart.id,
        variantId: item.variantId,
        quantity: mergedQty,
      },
    });
  }

  await prisma.cart.delete({ where: { id: guestCart.id } });
}
