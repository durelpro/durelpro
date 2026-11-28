import { describe, expect, it } from "vitest";
import { calculateShippingFeeXaf } from "@/services/shipping";
import {
  assertPaymentInitiationAllowed,
  computeWebhookSignature,
  PaymentConfigurationBlockedError,
  verifyWebhookSignature,
} from "@/services/payments";

describe("Phase 5 shipping fee server calculator", () => {
  it("computes Cameroon, CEMAC, and Europe shipping fees accurately in integer XAF", () => {
    expect(calculateShippingFeeXaf("PICKUP_DOUALA", 50000)).toBe(0);
    expect(calculateShippingFeeXaf("CAMEROON_MAJOR", 80000)).toBe(2500);
    expect(calculateShippingFeeXaf("CAMEROON_MAJOR", 150000)).toBe(0);
    expect(calculateShippingFeeXaf("CAMEROON_CEMAC", 100000)).toBe(6000);
    expect(calculateShippingFeeXaf("EUROPE_INTL", 200000)).toBe(18000);
  });
});

describe("Phase 5 payment mode honesty (SANDBOX vs PRODUCTION) & HMAC webhooks", () => {
  it("blocks disabled payment providers", () => {
    expect(() =>
      assertPaymentInitiationAllowed({
        provider: "ORANGE_MONEY",
        mode: "SANDBOX",
        enabledProviders: ["CASH_ON_DELIVERY"],
      })
    ).toThrow(PaymentConfigurationBlockedError);
  });

  it("blocks PRODUCTION online payments when provider API keys are missing", () => {
    expect(() =>
      assertPaymentInitiationAllowed({
        provider: "ORANGE_MONEY",
        mode: "PRODUCTION",
        enabledProviders: ["ORANGE_MONEY", "CASH_ON_DELIVERY"],
      })
    ).toThrow(PaymentConfigurationBlockedError);
  });

  it("explicitly marks SANDBOX online payments as test transactions without fake live claims", () => {
    const res = assertPaymentInitiationAllowed({
      provider: "MTN_MOMO",
      mode: "SANDBOX",
      enabledProviders: ["MTN_MOMO", "CASH_ON_DELIVERY"],
    });
    expect(res.mode).toBe("SANDBOX");
    expect(res.notice).toContain("SANDBOX");
  });

  it("verifies HMAC-SHA256 webhook signatures in constant time and rejects tampering", () => {
    const secret = "zapata-webhook-test-secret-2026";
    const payload = JSON.stringify({
      externalRef: "ZPT-20261128-ABC123-PAY-1",
      status: "CAPTURED",
    });
    const validSig = computeWebhookSignature(payload, secret);

    expect(verifyWebhookSignature(payload, validSig, secret)).toBe(true);
    expect(verifyWebhookSignature(payload, `sha256=${validSig}`, secret)).toBe(
      true
    );
    expect(verifyWebhookSignature(`${payload} `, validSig, secret)).toBe(false);
    expect(verifyWebhookSignature(payload, validSig, "wrong-secret")).toBe(
      false
    );
    expect(verifyWebhookSignature(payload, null, secret)).toBe(false);
  });
});
