import { describe, expect, it } from "vitest";
import { hasPermission } from "@/lib/auth/rbac";
import {
  createNotificationAdminSchema,
  createProductImageAdminSchema,
  updateStoreSettingsAdminSchema,
  updateUserAdminSchema,
} from "@/lib/validation/phase7";
import { buildOrdersCsv } from "@/services/admin";

describe("Phase 7 — Admin RBAC, Validation & CSV Security", () => {
  it("enforces strict role permissions across all 5 roles", () => {
    expect(hasPermission("OWNER", "users:manage")).toBe(true);
    expect(hasPermission("OWNER", "settings:manage")).toBe(true);

    expect(hasPermission("MANAGER", "catalog:write")).toBe(true);
    expect(hasPermission("MANAGER", "orders:manage")).toBe(true);
    expect(hasPermission("MANAGER", "users:manage")).toBe(false);
    expect(hasPermission("MANAGER", "settings:manage")).toBe(false);

    expect(hasPermission("SUPPORT", "admin:access")).toBe(true);
    expect(hasPermission("SUPPORT", "orders:read_all")).toBe(true);
    expect(hasPermission("SUPPORT", "catalog:write")).toBe(false);
    expect(hasPermission("SUPPORT", "orders:manage")).toBe(false);

    expect(hasPermission("COURIER", "admin:access")).toBe(false);
    expect(hasPermission("CUSTOMER", "admin:access")).toBe(false);
  });

  it("validates admin settings, image URLs, and notification internal links strictly", () => {
    expect(
      createProductImageAdminSchema.safeParse({
        url: "javascript:alert(1)",
        alt: "Test",
      }).success
    ).toBe(false);

    expect(
      createProductImageAdminSchema.safeParse({
        url: "/api/articles/1.jpg",
        alt: "Nike V5 RNR vue profil",
        isAiGenerated: false,
      }).success
    ).toBe(true);

    expect(
      createNotificationAdminSchema.safeParse({
        userId: "user_1",
        title: "Commande expédiée",
        body: "Votre colis est en route.",
        linkUrl: "https://evil.example/phish",
      }).success
    ).toBe(false);

    expect(
      updateStoreSettingsAdminSchema.safeParse({
        storeName: "ZAPATA Shop",
        whatsappNumber: "+237 690 000 000",
        aiProvider: "gemini",
        paymentMode: "SANDBOX",
        enabledPaymentProviders: ["ORANGE_MONEY", "CASH_ON_DELIVERY"],
      }).success
    ).toBe(true);

    expect(
      updateUserAdminSchema.safeParse({ roleCode: "MANAGER", isActive: true }).success
    ).toBe(true);
  });

  it("escapes spreadsheet formula injection in exported orders CSV", () => {
    const csv = buildOrdersCsv([
      {
        orderNumber: "ZPT-20261128-000001",
        createdAt: "2026-11-28T10:00:00.000Z",
        customerName: "=CMD|' /C calc'!A0",
        status: "DELIVERED",
        subtotalXaf: 50000,
        discountXaf: 5000,
        shippingXaf: 2000,
        totalXaf: 47000,
      },
    ]);

    expect(csv).toContain("NumeroCommande,DateISO,Client");
    expect(csv).toContain("'=CMD|' /C calc'!A0");
    expect(csv).toContain("47000");
  });
});
