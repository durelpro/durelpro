import { prisma } from "@/lib/db/prisma";
import type {
  CreatePromotionInput,
  EvaluatePromotionInput,
} from "@/lib/validation/phase4";

export interface PromotionRule {
  readonly id: string;
  readonly code: string | null;
  readonly name: string;
  readonly type: "PERCENTAGE" | "FIXED_XAF";
  readonly value: number;
  readonly minOrderXaf: number | null;
  readonly maxUses: number | null;
  readonly usedCount: number;
  readonly startsAt: Date | null;
  readonly endsAt: Date | null;
  readonly isActive: boolean;
  readonly productId: string | null;
  readonly categoryId: string | null;
}

export interface PromotionEvaluationResult {
  readonly applied: boolean;
  readonly promotionId: string | null;
  readonly promotionName: string | null;
  readonly code: string | null;
  readonly originalXaf: number;
  readonly discountXaf: number;
  readonly finalXaf: number;
  readonly reason: string;
}

/**
 * Pure server-side promotion calculator.
 * Enforces active flag, time window, usage limit, minimum order XAF,
 * product/category scoping, and integer XAF clamping (>= 0).
 */
export function evaluatePromotionRule(
  rule: PromotionRule,
  params: {
    subtotalXaf: number;
    productId?: string | null;
    categoryId?: string | null;
    now?: Date;
  }
): PromotionEvaluationResult {
  const now = params.now ?? new Date();
  const subtotal = Math.max(0, Math.round(params.subtotalXaf));

  const fail = (reason: string): PromotionEvaluationResult => ({
    applied: false,
    promotionId: null,
    promotionName: null,
    code: rule.code,
    originalXaf: subtotal,
    discountXaf: 0,
    finalXaf: subtotal,
    reason,
  });

  if (!rule.isActive) {
    return fail("Cette promotion n'est plus active.");
  }
  if (rule.startsAt && now < rule.startsAt) {
    return fail("Cette promotion n'a pas encore débuté.");
  }
  if (rule.endsAt && now > rule.endsAt) {
    return fail("Cette promotion est expirée.");
  }
  if (rule.maxUses !== null && rule.usedCount >= rule.maxUses) {
    return fail("La limite d'utilisation de cette promotion est atteinte.");
  }
  if (rule.minOrderXaf !== null && subtotal < rule.minOrderXaf) {
    return fail(
      `Montant minimum requis : ${rule.minOrderXaf.toLocaleString("fr-CM")} FCFA.`
    );
  }
  if (rule.productId && rule.productId !== params.productId) {
    return fail("Cette promotion ne s'applique pas à ce produit.");
  }
  if (rule.categoryId && rule.categoryId !== params.categoryId) {
    return fail("Cette promotion ne s'applique pas à cette catégorie.");
  }

  const rawDiscount =
    rule.type === "PERCENTAGE"
      ? Math.round((subtotal * rule.value) / 100)
      : Math.round(rule.value);

  const discountXaf = Math.min(subtotal, Math.max(0, rawDiscount));
  const finalXaf = Math.max(0, subtotal - discountXaf);

  return {
    applied: discountXaf > 0,
    promotionId: rule.id,
    promotionName: rule.name,
    code: rule.code,
    originalXaf: subtotal,
    discountXaf,
    finalXaf,
    reason: "Promotion appliquée côté serveur.",
  };
}

const TX_OPTIONS = { maxWait: 10000, timeout: 20000 } as const;

export async function listPromotions(onlyActive = false) {
  const now = new Date();
  return prisma.promotion.findMany({
    where: onlyActive
      ? {
          isActive: true,
          AND: [
            { OR: [{ startsAt: null }, { startsAt: { lte: now } }] },
            { OR: [{ endsAt: null }, { endsAt: { gte: now } }] },
          ],
        }
      : undefined,
    orderBy: { createdAt: "desc" },
    include: {
      product: { select: { id: true, slug: true, name: true } },
      category: { select: { id: true, slug: true, nameFr: true } },
    },
  });
}

export async function createPromotion(
  input: CreatePromotionInput,
  actorId?: string
) {
  return prisma.$transaction(async (tx) => {
    const promo = await tx.promotion.create({
      data: {
        code: input.code ?? null,
        name: input.name,
        description: input.description ?? null,
        type: input.type,
        value: input.value,
        minOrderXaf: input.minOrderXaf ?? null,
        maxUses: input.maxUses ?? null,
        startsAt: input.startsAt ?? null,
        endsAt: input.endsAt ?? null,
        isActive: input.isActive,
        productId: input.productId ?? null,
        categoryId: input.categoryId ?? null,
      },
    });

    await tx.auditLog.create({
      data: {
        actorId: actorId ?? null,
        action: "PROMOTION_CREATED",
        entity: "Promotion",
        entityId: promo.id,
        metadata: { code: promo.code, type: promo.type, value: promo.value },
      },
    });

    return promo;
  }, TX_OPTIONS);
}

/**
 * Evaluates a promo code or automatic product/category promotion strictly on the server.
 */
export async function evaluatePromotionServer(
  input: EvaluatePromotionInput
): Promise<PromotionEvaluationResult> {
  const now = new Date();

  if (input.code && input.code.trim().length > 0) {
    const normalizedCode = input.code.trim().toUpperCase();
    const promo = await prisma.promotion.findUnique({
      where: { code: normalizedCode },
    });

    if (!promo) {
      return {
        applied: false,
        promotionId: null,
        promotionName: null,
        code: normalizedCode,
        originalXaf: input.subtotalXaf,
        discountXaf: 0,
        finalXaf: input.subtotalXaf,
        reason: "Code promotionnel introuvable.",
      };
    }

    return evaluatePromotionRule(promo, {
      subtotalXaf: input.subtotalXaf,
      productId: input.productId,
      categoryId: input.categoryId,
      now,
    });
  }

  // Automatic promotions (no code required): find best applicable product/category/global discount
  const candidates = await prisma.promotion.findMany({
    where: {
      code: null,
      isActive: true,
      AND: [
        { OR: [{ startsAt: null }, { startsAt: { lte: now } }] },
        { OR: [{ endsAt: null }, { endsAt: { gte: now } }] },
      ],
    },
  });

  let best: PromotionEvaluationResult = {
    applied: false,
    promotionId: null,
    promotionName: null,
    code: null,
    originalXaf: input.subtotalXaf,
    discountXaf: 0,
    finalXaf: input.subtotalXaf,
    reason: "Aucune promotion automatique applicable.",
  };

  for (const rule of candidates) {
    const result = evaluatePromotionRule(rule, {
      subtotalXaf: input.subtotalXaf,
      productId: input.productId,
      categoryId: input.categoryId,
      now,
    });
    if (result.applied && result.discountXaf > best.discountXaf) {
      best = result;
    }
  }

  return best;
}
