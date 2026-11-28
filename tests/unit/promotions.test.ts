import { describe, expect, it } from "vitest";
import {
  evaluatePromotionRule,
  type PromotionRule,
} from "@/services/promotions";

const baseRule: PromotionRule = {
  id: "promo-1",
  code: "ZAPATA15",
  name: "Vente Privée Douala",
  type: "PERCENTAGE",
  value: 15,
  minOrderXaf: 50000,
  maxUses: 100,
  usedCount: 10,
  startsAt: new Date("2026-01-01T00:00:00Z"),
  endsAt: new Date("2027-01-01T00:00:00Z"),
  isActive: true,
  productId: null,
  categoryId: null,
};

const NOW = new Date("2026-11-28T12:00:00Z");

describe("Server-side promotion engine (XAF integer math & constraints)", () => {
  it("applies percentage discount cleanly in integer XAF", () => {
    const res = evaluatePromotionRule(baseRule, {
      subtotalXaf: 100000,
      now: NOW,
    });
    expect(res.applied).toBe(true);
    expect(res.discountXaf).toBe(15000);
    expect(res.finalXaf).toBe(85000);
  });

  it("clamps fixed XAF discounts so final price never goes negative", () => {
    const fixedRule: PromotionRule = {
      ...baseRule,
      type: "FIXED_XAF",
      value: 50000,
      minOrderXaf: null,
    };
    const res = evaluatePromotionRule(fixedRule, {
      subtotalXaf: 30000,
      now: NOW,
    });
    expect(res.applied).toBe(true);
    expect(res.discountXaf).toBe(30000);
    expect(res.finalXaf).toBe(0);
  });

  it("rejects promotions when minimum order XAF is not met", () => {
    const res = evaluatePromotionRule(baseRule, {
      subtotalXaf: 40000,
      now: NOW,
    });
    expect(res.applied).toBe(false);
    expect(res.discountXaf).toBe(0);
    expect(res.finalXaf).toBe(40000);
  });

  it("rejects expired, future, inactive, or max-usage-exhausted promotions", () => {
    expect(
      evaluatePromotionRule(
        { ...baseRule, endsAt: new Date("2026-06-01T00:00:00Z") },
        { subtotalXaf: 100000, now: NOW }
      ).applied
    ).toBe(false);

    expect(
      evaluatePromotionRule(
        { ...baseRule, startsAt: new Date("2026-12-25T00:00:00Z") },
        { subtotalXaf: 100000, now: NOW }
      ).applied
    ).toBe(false);

    expect(
      evaluatePromotionRule(
        { ...baseRule, isActive: false },
        { subtotalXaf: 100000, now: NOW }
      ).applied
    ).toBe(false);

    expect(
      evaluatePromotionRule(
        { ...baseRule, maxUses: 10, usedCount: 10 },
        { subtotalXaf: 100000, now: NOW }
      ).applied
    ).toBe(false);
  });

  it("enforces product and category scoping", () => {
    const prodScoped: PromotionRule = { ...baseRule, productId: "prod-a" };
    expect(
      evaluatePromotionRule(prodScoped, {
        subtotalXaf: 100000,
        productId: "prod-b",
        now: NOW,
      }).applied
    ).toBe(false);
    expect(
      evaluatePromotionRule(prodScoped, {
        subtotalXaf: 100000,
        productId: "prod-a",
        now: NOW,
      }).applied
    ).toBe(true);

    const catScoped: PromotionRule = { ...baseRule, categoryId: "cat-shoes" };
    expect(
      evaluatePromotionRule(catScoped, {
        subtotalXaf: 100000,
        categoryId: "cat-other",
        now: NOW,
      }).applied
    ).toBe(false);
    expect(
      evaluatePromotionRule(catScoped, {
        subtotalXaf: 100000,
        categoryId: "cat-shoes",
        now: NOW,
      }).applied
    ).toBe(true);
  });
});
