import { describe, expect, it } from "vitest";
import { LoyaltyTier } from "@prisma/client";
import {
  calculateOrderEarnPoints,
  computeLoyaltyTier,
} from "@/services/loyalty";
import { classifyProductToSlot } from "@/services/styling";
import {
  applyReferralCodeSchema,
  redeemPointsSchema,
} from "@/lib/validation/phase9";

describe("Phase 9 — Loyalty Math, Anti-Abuse Validation & Outfit Slot Classification", () => {
  it("computes Bronze, Silver, and Gold tiers and multipliers accurately", () => {
    expect(computeLoyaltyTier(0)).toBe(LoyaltyTier.BRONZE);
    expect(computeLoyaltyTier(999)).toBe(LoyaltyTier.BRONZE);
    expect(computeLoyaltyTier(1000)).toBe(LoyaltyTier.SILVER);
    expect(computeLoyaltyTier(3000)).toBe(LoyaltyTier.GOLD);

    expect(calculateOrderEarnPoints(100_000, LoyaltyTier.BRONZE)).toBe(100);
    expect(calculateOrderEarnPoints(100_000, LoyaltyTier.SILVER)).toBe(125);
    expect(calculateOrderEarnPoints(100_000, LoyaltyTier.GOLD)).toBe(150);
  });

  it("enforces strict redemption increments and referral code normalization", () => {
    expect(redeemPointsSchema.safeParse({ points: 150 }).success).toBe(false);
    expect(redeemPointsSchema.safeParse({ points: 250 }).success).toBe(false);
    expect(redeemPointsSchema.safeParse({ points: 200 }).success).toBe(true);

    const parsedRef = applyReferralCodeSchema.safeParse({ code: "  zpt-abc123 " });
    expect(parsedRef.success).toBe(true);
    if (parsedRef.success) {
      expect(parsedRef.data.code).toBe("ZPT-ABC123");
    }
  });

  it("classifies real catalog categories cleanly into the 6 Outfit Builder slots", () => {
    expect(classifyProductToSlot("baskets", "chaussures", "Nike Air Max Dn")).toBe(
      "shoes"
    );
    expect(classifyProductToSlot("parfums", "lifestyle", "Eau de Parfum Oud")).toBe(
      "perfume"
    );
    expect(classifyProductToSlot("montres", "accessoires", "Montre Chronographe")).toBe(
      "jewelry"
    );
    expect(classifyProductToSlot("accessoires", "accessoires", "Sac Bandoulière")).toBe(
      "accessories"
    );
    expect(classifyProductToSlot("vetements-hommes", "vetements", "Pantalon Cargo")).toBe(
      "bottom"
    );
    expect(classifyProductToSlot("streetwear", "vetements", "Veste Oversize")).toBe(
      "top"
    );
  });
});
