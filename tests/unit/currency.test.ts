import { describe, expect, it } from "vitest";
import {
  computeDiscountPercent,
  convertFromXaf,
  formatPrice,
  isSupportedCurrency,
} from "@/lib/currency";

describe("currency utilities (XAF / EUR / USD)", () => {
  it("keeps XAF strictly integer without decimals", () => {
    expect(convertFromXaf(85000.6, "XAF")).toBe(85001);
    const formattedFr = formatPrice(85000, "XAF", "fr");
    expect(formattedFr).toContain("FCFA");
    expect(formattedFr).not.toMatch(/[.,]\d{2}/);
  });

  it("formats XAF cleanly in English locale without decimals", () => {
    const formattedEn = formatPrice(120000, "XAF", "en");
    expect(formattedEn).toContain("XAF");
    expect(formattedEn).toContain("120,000");
  });

  it("converts XAF to EUR and USD using provided administrable rates", () => {
    const rates = { EUR_TO_XAF: 655.957, USD_TO_XAF: 600 };
    expect(convertFromXaf(65596, "EUR", rates)).toBe(100);
    expect(convertFromXaf(60000, "USD", rates)).toBe(100);
  });

  it("computes accurate discount percentages", () => {
    expect(computeDiscountPercent(100000, 80000)).toBe(20);
    expect(computeDiscountPercent(50000, 50000)).toBe(0);
    expect(computeDiscountPercent(50000, 60000)).toBe(0);
    expect(computeDiscountPercent(0, 10000)).toBe(0);
  });

  it("validates supported currencies", () => {
    expect(isSupportedCurrency("XAF")).toBe(true);
    expect(isSupportedCurrency("EUR")).toBe(true);
    expect(isSupportedCurrency("USD")).toBe(true);
    expect(isSupportedCurrency("GBP")).toBe(false);
  });

  it("throws on non-finite input", () => {
    expect(() => convertFromXaf(Number.NaN, "XAF")).toThrow(RangeError);
  });
});
