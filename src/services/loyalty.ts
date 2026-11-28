import { randomBytes } from "node:crypto";
import {
  LoyaltyTier,
  LoyaltyTxType,
  OrderStatus,
  PromotionType,
  ReferralStatus,
} from "@prisma/client";
import { prisma } from "@/lib/db/prisma";

const TX_OPTIONS = { maxWait: 10000, timeout: 20000 } as const;

export class LoyaltyError extends Error {
  readonly statusCode: number;

  constructor(message: string, statusCode = 400) {
    super(message);
    this.name = "LoyaltyError";
    this.statusCode = statusCode;
  }
}

export interface LoyaltyTierMeta {
  readonly tier: LoyaltyTier;
  readonly labelFr: string;
  readonly minLifetimePoints: number;
  readonly earnMultiplier: number;
  readonly birthdayBonusPoints: number;
  readonly earlyAccess: boolean;
  readonly benefitsFr: readonly string[];
}

export const LOYALTY_TIERS: Record<LoyaltyTier, LoyaltyTierMeta> = {
  BRONZE: {
    tier: LoyaltyTier.BRONZE,
    labelFr: "Bronze",
    minLifetimePoints: 0,
    earnMultiplier: 1,
    birthdayBonusPoints: 150,
    earlyAccess: false,
    benefitsFr: [
      "1 point pour chaque 1 000 XAF d'achat validé",
      "Cadeau d'anniversaire : 150 points offerts",
      "Échange dès 200 points (2 000 XAF de remise)",
    ],
  },
  SILVER: {
    tier: LoyaltyTier.SILVER,
    labelFr: "Argent",
    minLifetimePoints: 1000,
    earnMultiplier: 1.25,
    birthdayBonusPoints: 300,
    earlyAccess: true,
    benefitsFr: [
      "Multiplicateur ×1,25 sur tous vos achats validés",
      "Accès anticipé aux nouvelles collections & ventes privées",
      "Cadeau d'anniversaire : 300 points offerts",
    ],
  },
  GOLD: {
    tier: LoyaltyTier.GOLD,
    labelFr: "Or",
    minLifetimePoints: 3000,
    earnMultiplier: 1.5,
    birthdayBonusPoints: 500,
    earlyAccess: true,
    benefitsFr: [
      "Multiplicateur ×1,5 sur tous vos achats validés",
      "Accès anticipé VIP prioritaire & pièces limitées",
      "Cadeau d'anniversaire : 500 points offerts",
    ],
  },
};

export const REFERRAL_REWARD_REFERRER_POINTS = 300;
export const REFERRAL_REWARD_REFEREE_POINTS = 200;
export const POINTS_TO_XAF_RATE = 10; // 100 pts = 1 000 XAF

export function computeLoyaltyTier(lifetimePoints: number): LoyaltyTier {
  if (lifetimePoints >= LOYALTY_TIERS.GOLD.minLifetimePoints) {
    return LoyaltyTier.GOLD;
  }
  if (lifetimePoints >= LOYALTY_TIERS.SILVER.minLifetimePoints) {
    return LoyaltyTier.SILVER;
  }
  return LoyaltyTier.BRONZE;
}

export function calculateOrderEarnPoints(
  totalXaf: number,
  tier: LoyaltyTier
): number {
  const basePoints = Math.floor(Math.max(0, totalXaf) / 1000);
  return Math.max(0, Math.round(basePoints * LOYALTY_TIERS[tier].earnMultiplier));
}

function generateReferralCode(): string {
  return `ZPT-${randomBytes(3).toString("hex").toUpperCase()}`;
}

export async function getOrCreateLoyaltyDashboard(userId: string) {
  const [account, existingReferral, referralsSent, referralReceived, settings] =
    await Promise.all([
      prisma.loyaltyAccount.upsert({
        where: { userId },
        update: {},
        create: { userId },
        include: {
          transactions: {
            orderBy: { createdAt: "desc" },
            take: 40,
          },
        },
      }),
      prisma.referral.findFirst({
        where: { referrerId: userId, refereeId: null },
        orderBy: { createdAt: "asc" },
      }),
      prisma.referral.findMany({
        where: { referrerId: userId, refereeId: { not: null } },
        orderBy: { createdAt: "desc" },
        include: {
          referee: { select: { name: true, email: true } },
        },
      }),
      prisma.referral.findFirst({
        where: { refereeId: userId },
        include: {
          referrer: { select: { name: true, email: true } },
        },
      }),
      prisma.storeSettings.findUnique({ where: { id: "default" } }),
    ]);

  const activeReferral =
    existingReferral ??
    (await prisma.referral.create({
      data: {
        referrerId: userId,
        code: generateReferralCode(),
        status: ReferralStatus.PENDING,
      },
    }));

  const tierMeta = LOYALTY_TIERS[account.tier];
  const nextTier =
    account.tier === LoyaltyTier.BRONZE
      ? LOYALTY_TIERS.SILVER
      : account.tier === LoyaltyTier.SILVER
      ? LOYALTY_TIERS.GOLD
      : null;

  const currentYear = new Date().getFullYear();
  const birthdayAlreadyClaimed = account.transactions.some(
    (t) => t.referenceKey === `BIRTHDAY:${userId}:${currentYear}`
  );

  const shareText = `Rejoins ZAPATA Shop (mode premium africaine) avec mon code parrain ${activeReferral.code} et reçois ${REFERRAL_REWARD_REFEREE_POINTS} points fidélité après ton premier achat confirmé !`;

  return {
    account: {
      id: account.id,
      pointsBalance: account.pointsBalance,
      lifetimePoints: account.lifetimePoints,
      tier: account.tier,
      tierMeta,
      nextTier: nextTier
        ? {
            tier: nextTier.tier,
            labelFr: nextTier.labelFr,
            pointsRemaining: Math.max(
              0,
              nextTier.minLifetimePoints - account.lifetimePoints
            ),
          }
        : null,
      birthDate: account.birthDate?.toISOString().slice(0, 10) ?? null,
      birthdayAlreadyClaimed,
      pointsValueXaf: account.pointsBalance * POINTS_TO_XAF_RATE,
      transactions: account.transactions.map((t) => ({
        id: t.id,
        type: t.type,
        points: t.points,
        reason: t.reason,
        createdAt: t.createdAt.toISOString(),
      })),
    },
    referral: {
      code: activeReferral.code,
      shareUrlPath: `/inscription?parrain=${activeReferral.code}`,
      whatsappShareUrl: `https://wa.me/?text=${encodeURIComponent(shareText)}`,
      storeWhatsappConfigured: Boolean(settings?.whatsappNumber),
      referrerRewardPoints: REFERRAL_REWARD_REFERRER_POINTS,
      refereeRewardPoints: REFERRAL_REWARD_REFEREE_POINTS,
      appliedReferral: referralReceived
        ? {
            code: referralReceived.code,
            status: referralReceived.status,
            referrerName:
              referralReceived.referrer.name ?? referralReceived.referrer.email,
          }
        : null,
      referralsSent: referralsSent.map((r) => ({
        id: r.id,
        code: r.code,
        status: r.status,
        refereeLabel: r.referee?.name ?? r.referee?.email ?? "Filleul",
        rewardedAt: r.rewardedAt?.toISOString() ?? null,
        createdAt: r.createdAt.toISOString(),
      })),
    },
  };
}

/**
 * Strictly idempotent server-side loyalty points awarding for confirmed/delivered orders.
 * Uses unique `referenceKey` to make double rewards impossible, and settles any
 * pending referral bonus upon the referee's first confirmed purchase.
 */
export async function awardLoyaltyForConfirmedOrder(orderId: string) {
  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({ where: { id: orderId } });
    if (!order || !order.userId) return { awarded: false, points: 0 };
    if (
      order.status !== OrderStatus.PAYMENT_CONFIRMED &&
      order.status !== OrderStatus.DELIVERED
    ) {
      return { awarded: false, points: 0 };
    }

    const orderRefKey = `ORDER_EARN:${order.id}`;
    const existingTx = await tx.loyaltyTransaction.findUnique({
      where: { referenceKey: orderRefKey },
    });
    if (existingTx) {
      return { awarded: false, points: 0, alreadyRewarded: true };
    }

    const account = await tx.loyaltyAccount.upsert({
      where: { userId: order.userId },
      update: {},
      create: { userId: order.userId },
    });

    const earnedPoints = calculateOrderEarnPoints(order.totalXaf, account.tier);
    if (earnedPoints > 0) {
      const nextLifetime = account.lifetimePoints + earnedPoints;
      const nextTier = computeLoyaltyTier(nextLifetime);

      await tx.loyaltyAccount.update({
        where: { id: account.id },
        data: {
          pointsBalance: { increment: earnedPoints },
          lifetimePoints: nextLifetime,
          tier: nextTier,
        },
      });

      await tx.loyaltyTransaction.create({
        data: {
          accountId: account.id,
          type: LoyaltyTxType.EARNED,
          points: earnedPoints,
          reason: `Points fidélité — Commande confirmée ${order.orderNumber}`,
          referenceKey: orderRefKey,
        },
      });
    }

    // Valider un parrainage en attente lors du premier achat confirmé du filleul
    const qualifiedReferral = await tx.referral.findFirst({
      where: {
        refereeId: order.userId,
        status: ReferralStatus.QUALIFIED,
      },
    });

    if (qualifiedReferral && qualifiedReferral.referrerId !== order.userId) {
      const referrerKey = `REFERRAL_REFERRER:${qualifiedReferral.id}`;
      const refereeKey = `REFERRAL_REFEREE:${qualifiedReferral.id}`;

      const [alreadyReferrer, referrerAcc] = await Promise.all([
        tx.loyaltyTransaction.findUnique({ where: { referenceKey: referrerKey } }),
        tx.loyaltyAccount.upsert({
          where: { userId: qualifiedReferral.referrerId },
          update: {},
          create: { userId: qualifiedReferral.referrerId },
        }),
      ]);

      if (!alreadyReferrer) {
        const nextReferrerLifetime =
          referrerAcc.lifetimePoints + REFERRAL_REWARD_REFERRER_POINTS;
        await tx.loyaltyAccount.update({
          where: { id: referrerAcc.id },
          data: {
            pointsBalance: { increment: REFERRAL_REWARD_REFERRER_POINTS },
            lifetimePoints: nextReferrerLifetime,
            tier: computeLoyaltyTier(nextReferrerLifetime),
          },
        });
        await tx.loyaltyTransaction.create({
          data: {
            accountId: referrerAcc.id,
            type: LoyaltyTxType.BONUS,
            points: REFERRAL_REWARD_REFERRER_POINTS,
            reason: `Bonus parrainage — Premier achat confirmé (${order.orderNumber})`,
            referenceKey: referrerKey,
          },
        });

        const freshReferee = await tx.loyaltyAccount.findUniqueOrThrow({
          where: { userId: order.userId },
        });
        const nextRefereeLifetime =
          freshReferee.lifetimePoints + REFERRAL_REWARD_REFEREE_POINTS;
        await tx.loyaltyAccount.update({
          where: { id: freshReferee.id },
          data: {
            pointsBalance: { increment: REFERRAL_REWARD_REFEREE_POINTS },
            lifetimePoints: nextRefereeLifetime,
            tier: computeLoyaltyTier(nextRefereeLifetime),
          },
        });
        await tx.loyaltyTransaction.create({
          data: {
            accountId: freshReferee.id,
            type: LoyaltyTxType.BONUS,
            points: REFERRAL_REWARD_REFEREE_POINTS,
            reason: `Bonus bienvenue parrainage (${qualifiedReferral.code})`,
            referenceKey: refereeKey,
          },
        });

        await tx.referral.update({
          where: { id: qualifiedReferral.id },
          data: {
            status: ReferralStatus.REWARDED,
            rewardedOrderId: order.id,
            rewardedAt: new Date(),
          },
        });

        await tx.notification.create({
          data: {
            userId: qualifiedReferral.referrerId,
            title: "Récompense parrainage créditée !",
            body: `Vous avez reçu +${REFERRAL_REWARD_REFERRER_POINTS} points fidélité grâce au premier achat confirmé de votre filleul.`,
            linkUrl: "/fidelite",
          },
        });
      }
    }

    return { awarded: earnedPoints > 0, points: earnedPoints };
  }, TX_OPTIONS);
}

export async function claimBirthdayBonus(
  userId: string,
  input: { birthDate?: string; claimBonus: boolean }
) {
  return prisma.$transaction(async (tx) => {
    const account = await tx.loyaltyAccount.upsert({
      where: { userId },
      update: {},
      create: { userId },
    });

    let effectiveBirthDate = account.birthDate;
    if (input.birthDate) {
      const parsed = new Date(`${input.birthDate}T00:00:00.000Z`);
      if (Number.isNaN(parsed.getTime())) {
        throw new LoyaltyError("Date de naissance invalide.", 400);
      }
      const updated = await tx.loyaltyAccount.update({
        where: { id: account.id },
        data: { birthDate: parsed },
      });
      effectiveBirthDate = updated.birthDate;
    }

    if (!input.claimBonus) {
      return { claimed: false, bonusPoints: 0 };
    }

    if (!effectiveBirthDate) {
      throw new LoyaltyError(
        "Veuillez d'abord renseigner votre date de naissance.",
        400
      );
    }

    const now = new Date();
    if (effectiveBirthDate.getUTCMonth() !== now.getUTCMonth()) {
      throw new LoyaltyError(
        "Le cadeau d'anniversaire est déblocable uniquement durant votre mois de naissance.",
        409
      );
    }

    const refKey = `BIRTHDAY:${userId}:${now.getUTCFullYear()}`;
    const already = await tx.loyaltyTransaction.findUnique({
      where: { referenceKey: refKey },
    });
    if (already) {
      throw new LoyaltyError(
        "Votre cadeau d'anniversaire a déjà été crédité cette année.",
        409
      );
    }

    const bonusPoints = LOYALTY_TIERS[account.tier].birthdayBonusPoints;
    const nextLifetime = account.lifetimePoints + bonusPoints;

    await tx.loyaltyAccount.update({
      where: { id: account.id },
      data: {
        pointsBalance: { increment: bonusPoints },
        lifetimePoints: nextLifetime,
        tier: computeLoyaltyTier(nextLifetime),
      },
    });

    await tx.loyaltyTransaction.create({
      data: {
        accountId: account.id,
        type: LoyaltyTxType.BONUS,
        points: bonusPoints,
        reason: `Cadeau d'anniversaire ${now.getUTCFullYear()} — Niveau ${LOYALTY_TIERS[account.tier].labelFr}`,
        referenceKey: refKey,
      },
    });

    return { claimed: true, bonusPoints };
  }, TX_OPTIONS);
}

/**
 * Atomically redeems loyalty points for a real single-use Promotion voucher in PostgreSQL.
 */
export async function redeemLoyaltyPointsForVoucher(
  userId: string,
  points: number
) {
  return prisma.$transaction(async (tx) => {
    const account = await tx.loyaltyAccount.upsert({
      where: { userId },
      update: {},
      create: { userId },
    });

    if (account.pointsBalance < points) {
      throw new LoyaltyError(
        `Solde insuffisant : vous disposez de ${account.pointsBalance} pts pour ${points} pts demandés.`,
        409
      );
    }

    const discountXaf = points * POINTS_TO_XAF_RATE;
    const voucherCode = `ZPTFID-${randomBytes(3).toString("hex").toUpperCase()}`;
    const endsAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

    const promo = await tx.promotion.create({
      data: {
        code: voucherCode,
        name: `Bon Fidélité ${discountXaf} XAF`,
        description: `Échange de ${points} points fidélité ZAPATA`,
        type: PromotionType.FIXED_XAF,
        value: discountXaf,
        minOrderXaf: discountXaf,
        maxUses: 1,
        isActive: true,
        endsAt,
      },
    });

    await tx.loyaltyAccount.update({
      where: { id: account.id },
      data: {
        pointsBalance: { decrement: points },
      },
    });

    await tx.loyaltyTransaction.create({
      data: {
        accountId: account.id,
        type: LoyaltyTxType.REDEEMED,
        points: -points,
        reason: `Échange contre bon promo ${voucherCode} (-${discountXaf} XAF)`,
        referenceKey: `REDEEM:${promo.id}`,
      },
    });

    await tx.auditLog.create({
      data: {
        actorId: userId,
        action: "LOYALTY_POINTS_REDEEMED",
        entity: "Promotion",
        entityId: promo.id,
        metadata: { points, discountXaf, voucherCode },
      },
    });

    return {
      voucherCode,
      discountXaf,
      expiresAt: endsAt.toISOString(),
      remainingPoints: account.pointsBalance - points,
    };
  }, TX_OPTIONS);
}

/**
 * Applies a referral code for a new user with strict anti-abuse checks:
 * - No self-referral
 * - Only one referral per referee ever
 * - Must be applied before the referee's first confirmed/delivered order
 */
export async function applyReferralCode(refereeUserId: string, rawCode: string) {
  const code = rawCode.trim().toUpperCase();

  return prisma.$transaction(async (tx) => {
    const template = await tx.referral.findUnique({ where: { code } });
    if (!template) {
      throw new LoyaltyError("Code de parrainage introuvable.", 404);
    }

    if (template.referrerId === refereeUserId) {
      throw new LoyaltyError(
        "Auto-parrainage interdit : vous ne pouvez pas utiliser votre propre code.",
        409
      );
    }

    const existingForReferee = await tx.referral.findFirst({
      where: { refereeId: refereeUserId },
    });
    if (existingForReferee) {
      throw new LoyaltyError(
        "Un code de parrainage est déjà rattaché à votre compte.",
        409
      );
    }

    const priorConfirmedOrders = await tx.order.count({
      where: {
        userId: refereeUserId,
        status: { in: [OrderStatus.PAYMENT_CONFIRMED, OrderStatus.DELIVERED] },
      },
    });
    if (priorConfirmedOrders > 0) {
      throw new LoyaltyError(
        "Le parrainage est réservé avant votre premier achat confirmé.",
        409
      );
    }

    // Créer un enregistrement filleul lié au parrain (en conservant le code maître réutilisable par d'autres amis)
    const childCode = `${code}-${randomBytes(2).toString("hex").toUpperCase()}`;
    const referral = await tx.referral.create({
      data: {
        code: childCode,
        referrerId: template.referrerId,
        refereeId: refereeUserId,
        status: ReferralStatus.QUALIFIED,
      },
    });

    await tx.auditLog.create({
      data: {
        actorId: refereeUserId,
        action: "REFERRAL_CODE_APPLIED",
        entity: "Referral",
        entityId: referral.id,
        metadata: { masterCode: code, referrerId: template.referrerId },
      },
    });

    return referral;
  }, TX_OPTIONS);
}
