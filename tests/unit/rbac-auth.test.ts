import { describe, expect, it } from "vitest";
import {
  generateSecureToken,
  hashPassword,
  hashToken,
  verifyPassword,
} from "@/lib/auth/password";
import {
  canAccessAdmin,
  canAccessCourierPortal,
  hasPermission,
  isAppRoleCode,
  ROLE_DEFINITIONS,
} from "@/lib/auth/rbac";
import { registerSchema } from "@/lib/validation/auth";
import { createProductSchema } from "@/lib/validation/catalog";

describe("RBAC permissions matrix (5 roles)", () => {
  it("defines all 5 required roles", () => {
    expect(Object.keys(ROLE_DEFINITIONS).sort()).toEqual([
      "COURIER",
      "CUSTOMER",
      "MANAGER",
      "OWNER",
      "SUPPORT",
    ]);
  });

  it("enforces strict separation of duties across roles", () => {
    expect(hasPermission("OWNER", "users:manage")).toBe(true);
    expect(hasPermission("OWNER", "settings:manage")).toBe(true);

    expect(hasPermission("MANAGER", "catalog:write")).toBe(true);
    expect(hasPermission("MANAGER", "inventory:write")).toBe(true);
    expect(hasPermission("MANAGER", "users:manage")).toBe(false);

    expect(hasPermission("SUPPORT", "orders:read_all")).toBe(true);
    expect(hasPermission("SUPPORT", "catalog:write")).toBe(false);

    expect(hasPermission("COURIER", "deliveries:read_assigned")).toBe(true);
    expect(hasPermission("COURIER", "admin:access")).toBe(false);

    expect(hasPermission("CUSTOMER", "orders:read_own")).toBe(true);
    expect(hasPermission("CUSTOMER", "catalog:write")).toBe(false);
    expect(hasPermission("CUSTOMER", "admin:access")).toBe(false);
  });

  it("guards admin and courier portals accurately", () => {
    expect(canAccessAdmin("OWNER")).toBe(true);
    expect(canAccessAdmin("MANAGER")).toBe(true);
    expect(canAccessAdmin("SUPPORT")).toBe(true);
    expect(canAccessAdmin("COURIER")).toBe(false);
    expect(canAccessAdmin("CUSTOMER")).toBe(false);

    expect(canAccessCourierPortal("COURIER")).toBe(true);
    expect(canAccessCourierPortal("OWNER")).toBe(true);
    expect(canAccessCourierPortal("CUSTOMER")).toBe(false);
  });

  it("validates role codes", () => {
    expect(isAppRoleCode("OWNER")).toBe(true);
    expect(isAppRoleCode("ADMIN")).toBe(false);
  });
});

describe("Password hashing & reset token security", () => {
  it("hashes and verifies passwords with bcrypt", async () => {
    const hash = await hashPassword("Zapata2026!");
    expect(hash).not.toBe("Zapata2026!");
    expect(await verifyPassword("Zapata2026!", hash)).toBe(true);
    expect(await verifyPassword("WrongPass1", hash)).toBe(false);
  });

  it("generates unique SHA-256 hashed reset tokens", () => {
    const { rawToken, tokenHash } = generateSecureToken();
    expect(rawToken).toHaveLength(64);
    expect(hashToken(rawToken)).toBe(tokenHash);
    expect(tokenHash).not.toBe(rawToken);
  });
});

describe("Zod validation schemas (Auth & Catalog)", () => {
  it("rejects weak passwords during registration", () => {
    const weak = registerSchema.safeParse({
      name: "Durel",
      email: "durel@example.com",
      password: "weak",
    });
    expect(weak.success).toBe(false);

    const strong = registerSchema.safeParse({
      name: "Durel",
      email: "Durel@Example.com",
      password: "Zapata2026",
    });
    expect(strong.success).toBe(true);
    if (strong.success) {
      expect(strong.data.email).toBe("durel@example.com");
    }
  });

  it("rejects negative stock or invalid hex colors in product creation", () => {
    const invalid = createProductSchema.safeParse({
      slug: "nike-test",
      name: "Nike Test",
      brand: "Nike",
      descriptionFr: "Description valide de test",
      categoryId: "cjld2cjxh0000qzrmn831i7rn",
      variants: [
        {
          sku: "TEST-001",
          colorName: "Noir",
          colorHex: "not-hex",
          size: "42",
          priceXaf: 85000,
          quantity: -5,
        },
      ],
    });
    expect(invalid.success).toBe(false);
  });
});
