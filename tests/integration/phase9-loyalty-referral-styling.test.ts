// @vitest-environment node
import { describe, expect, it } from "vitest";
import { OrderStatus, RoleCode } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import {
  applyReferralCode,
  awardLoyaltyForConfirmedOrder,
  getOrCreateLoyaltyDashboard,
  LoyaltyError,
  redeemLoyaltyPointsForVoucher,
  REFERRAL_REWARD_REFEREE_POINTS,
  REFERRAL_REWARD_REFERRER_POINTS,
} from "@/services/loyalty";
import {
  generateAiStylistOutfits,
  getOutfitBuilderCatalog,
  getStyleSwipeRecommendations,
} from "@/services/styling";

describe("Phase 9 — Real Catalog Styling, Idempotent Loyalty & Anti-Abuse Referrals (PostgreSQL)", () => {
  it("generates grounded outfits from real catalog stock and prevents double rewards & self-referral", async () => {
    // 1. Outfit Builder, Styliste IA & Tinder du style sur le vrai catalogue
    const catalog = await getOutfitBuilderCatalog();
    expect(catalog.length).toBeGreaterThan(0);

    const stylist = await generateAiStylistOutfits({
      occasion: "soiree",
      style: "luxe",
      preferredColors: ["Noir"],
      budgetMaxXaf: 350000,
    });
    expect(stylist.outfits.length).toBeGreaterThan(0);
    for (const outfit of stylist.outfits) {
      expect(outfit.totalXaf).toBeGreaterThan(0);
      expect(outfit.items.every((i) => i.totalAvailableStock > 0)).toBe(true);
    }

    const firstId = catalog[0]!.id;
    const swipe = await getStyleSwipeRecommendations([firstId], []);
    expect(swipe.recommendations.every((r) => r.id !== firstId)).toBe(true);

    // 2. Fidélité & Parrainage anti-abus
    const suffix = Date.now().toString();
    const customerRole = await prisma.role.findUniqueOrThrow({
      where: { code: RoleCode.CUSTOMER },
    });

    const [referrer, referee] = await Promise.all([
      prisma.user.create({
        data: {
          email: `parrain-${suffix}@zapata.test`,
          name: "Marc Parrain",
          roleId: customerRole.id,
        },
      }),
      prisma.user.create({
        data: {
          email: `filleul-${suffix}@zapata.test`,
          name: "Sarah Filleule",
          roleId: customerRole.id,
        },
      }),
    ]);

    let createdOrderId: string | null = null;
    let createdVoucherCode: string | null = null;

    try {
      const refDash = await getOrCreateLoyaltyDashboard(referrer.id);
      const referralCode = refDash.referral.code;

      // Auto-parrainage strictement interdit
      await expect(
        applyReferralCode(referrer.id, referralCode)
      ).rejects.toBeInstanceOf(LoyaltyError);

      // Filleul applique le code parrain avant son 1er achat
      const applied = await applyReferralCode(referee.id, referralCode);
      expect(applied.referrerId).toBe(referrer.id);

      // Deuxième tentative de parrainage sur le même filleul bloquée
      await expect(
        applyReferralCode(referee.id, referralCode)
      ).rejects.toBeInstanceOf(LoyaltyError);

      // Création d'une commande confirmée de 250 000 XAF pour le filleul (250 pts BRONZE + 200 pts parrainage)
      const order = await prisma.order.create({
        data: {
          orderNumber: `ZPT-P9-${suffix}`,
          userId: referee.id,
          status: OrderStatus.PAYMENT_CONFIRMED,
          subtotalXaf: 250000,
          discountXaf: 0,
          shippingXaf: 0,
          totalXaf: 250000,
          customerName: "Sarah Filleule",
          customerPhone: "+237 699 000 111",
        },
      });
      createdOrderId = order.id;

      // 1er appel : crédite points achat + parrain + filleul
      const firstAward = await awardLoyaltyForConfirmedOrder(order.id);
      expect(firstAward.awarded).toBe(true);
      expect(firstAward.points).toBe(250);

      // 2e appel identique : DOIT être idempotent (zéro double récompense)
      const secondAward = await awardLoyaltyForConfirmedOrder(order.id);
      expect(secondAward.awarded).toBe(false);

      const [referrerAfter, refereeAfter] = await Promise.all([
        getOrCreateLoyaltyDashboard(referrer.id),
        getOrCreateLoyaltyDashboard(referee.id),
      ]);

      expect(referrerAfter.account.pointsBalance).toBe(REFERRAL_REWARD_REFERRER_POINTS);
      expect(refereeAfter.account.pointsBalance).toBe(
        250 + REFERRAL_REWARD_REFEREE_POINTS
      );

      // Échange de 200 points contre un vrai code promo XAF usage unique
      const voucher = await redeemLoyaltyPointsForVoucher(referee.id, 200);
      createdVoucherCode = voucher.voucherCode;
      expect(voucher.discountXaf).toBe(2000);
      expect(voucher.remainingPoints).toBe(250 + REFERRAL_REWARD_REFEREE_POINTS - 200);
    } finally {
      if (createdVoucherCode) {
        await prisma.promotion.deleteMany({ where: { code: createdVoucherCode } });
      }
      if (createdOrderId) {
        await prisma.order.delete({ where: { id: createdOrderId } });
      }
      await prisma.auditLog.deleteMany({
        where: { actorId: { in: [referrer.id, referee.id] } },
      });
      await prisma.notification.deleteMany({
        where: { userId: { in: [referrer.id, referee.id] } },
      });
      await prisma.referral.deleteMany({
        where: {
          OR: [{ referrerId: referrer.id }, { refereeId: referee.id }],
        },
      });
      await prisma.user.deleteMany({
        where: { id: { in: [referrer.id, referee.id] } },
      });
    }
  });
});
