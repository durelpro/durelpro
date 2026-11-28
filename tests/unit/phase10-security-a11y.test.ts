import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { isAllowedCsrfOrigin } from "@/lib/security/csrf";
import {
  decodeSignedGuestOrders,
  encodeSignedGuestOrders,
} from "@/lib/security/order-access";
import {
  buildRateLimitHeaders,
  checkRateLimit,
  resetRateLimitStoreForTests,
} from "@/lib/security/rate-limit";
import { sanitizeSafeRedirectPath } from "@/lib/security/redirect";

function walkFiles(dir: string, acc: string[] = []): string[] {
  for (const entry of readdirSync(dir)) {
    const full = path.join(dir, entry);
    if (statSync(full).isDirectory()) {
      walkFiles(full, acc);
    } else if (full.endsWith(".ts") || full.endsWith(".tsx")) {
      acc.push(full);
    }
  }
  return acc;
}

describe("Phase 10 — Security Hardening, Rate Limiting & WCAG 2.2 AA Static Audit", () => {
  it("enforces sliding/fixed-window rate limits with Retry-After headers", () => {
    resetRateLimitStoreForTests();
    const t0 = 1_700_000_000_000;

    const r1 = checkRateLimit({ key: "test-ip", limit: 2, windowMs: 60_000, now: t0 });
    const r2 = checkRateLimit({ key: "test-ip", limit: 2, windowMs: 60_000, now: t0 + 1000 });
    const r3 = checkRateLimit({ key: "test-ip", limit: 2, windowMs: 60_000, now: t0 + 2000 });

    expect(r1.allowed).toBe(true);
    expect(r2.allowed).toBe(true);
    expect(r3.allowed).toBe(false);
    expect(r3.remaining).toBe(0);

    const headers = buildRateLimitHeaders(r3) as Record<string, string>;
    expect(headers["X-RateLimit-Limit"]).toBe("2");
    expect(headers["Retry-After"]).toBeDefined();

    // Window expires -> allowed again
    const r4 = checkRateLimit({ key: "test-ip", limit: 2, windowMs: 60_000, now: t0 + 61_000 });
    expect(r4.allowed).toBe(true);
  });

  it("ensures every /api/admin/* route strictly calls requirePermission server-side", () => {
    const adminApiDir = path.join(process.cwd(), "src", "app", "api", "admin");
    const routeFiles = walkFiles(adminApiDir).filter((f) => f.endsWith("route.ts"));
    expect(routeFiles.length).toBeGreaterThanOrEqual(20);

    for (const file of routeFiles) {
      const content = readFileSync(file, "utf8");
      expect(
        content.includes("requirePermission("),
        `Route admin non protégée côté serveur : ${file}`
      ).toBe(true);
    }
  });

  it("verifies zero unsafe raw SQL, zero eval(), and zero hardcoded GitHub/Stripe secrets in src/", () => {
    const srcFiles = walkFiles(path.join(process.cwd(), "src"));
    for (const file of srcFiles) {
      const content = readFileSync(file, "utf8");
      expect(content.includes("$queryRawUnsafe"), file).toBe(false);
      expect(content.includes("$executeRawUnsafe"), file).toBe(false);
      expect(content.includes("dangerouslySetInnerHTML"), file).toBe(false);
      expect(/\beval\s*\(/.test(content), file).toBe(false);
      expect(content.includes("ghp_"), file).toBe(false);
      expect(content.includes("sk_live_"), file).toBe(false);
    }
  });

  it("confirms strict CSP, HSTS, X-Frame-Options, nosniff, and WCAG skip-link landmarks", () => {
    const nextCfg = readFileSync(path.join(process.cwd(), "next.config.ts"), "utf8");
    expect(nextCfg).toContain("Content-Security-Policy");
    expect(nextCfg).toContain("Strict-Transport-Security");
    expect(nextCfg).toContain("X-Content-Type-Options");
    expect(nextCfg).toContain("X-Frame-Options");
    expect(nextCfg).toContain("poweredByHeader: false");

    const layout = readFileSync(
      path.join(process.cwd(), "src", "app", "layout.tsx"),
      "utf8"
    );
    expect(layout).toContain('lang="fr"');
    expect(layout).toContain('href="#main-content"');
    expect(layout).toContain('<main id="main-content"');
  });

  it("blocks cross-origin state-changing API requests (CSRF Origin/Host guard)", () => {
    const evilReq = {
      method: "POST",
      url: "https://zapata.cm/api/orders",
      headers: new Headers({
        host: "zapata.cm",
        origin: "https://evil-attacker.example",
      }),
    };
    expect(isAllowedCsrfOrigin(evilReq)).toBe(false);

    const sameOriginReq = {
      method: "POST",
      url: "https://zapata.cm/api/orders",
      headers: new Headers({
        host: "zapata.cm",
        origin: "https://zapata.cm",
      }),
    };
    expect(isAllowedCsrfOrigin(sameOriginReq)).toBe(true);

    const safeGetReq = {
      method: "GET",
      url: "https://zapata.cm/api/products",
      headers: new Headers({
        host: "zapata.cm",
        origin: "https://other.example",
      }),
    };
    expect(isAllowedCsrfOrigin(safeGetReq)).toBe(true);
  });

  it("signs guest order cookies with tamper-proof HMAC and rejects open redirects", () => {
    const token = encodeSignedGuestOrders(["ZPT-20261128-ABC123"]);
    expect(decodeSignedGuestOrders(token)).toEqual(["ZPT-20261128-ABC123"]);

    // Tampered payload or forged signature must yield empty array
    const [payload, sig] = token.split(".");
    const forgedPayload = Buffer.from(JSON.stringify(["ZPT-20261128-STOLEN"])).toString("base64url");
    expect(decodeSignedGuestOrders(`${forgedPayload}.${sig}`)).toEqual([]);
    expect(decodeSignedGuestOrders(`${payload}.invalidsig`)).toEqual([]);
    expect(decodeSignedGuestOrders("plain-unverified")).toEqual([]);

    // Open redirect prevention
    expect(sanitizeSafeRedirectPath("/admin")).toBe("/admin");
    expect(sanitizeSafeRedirectPath("/commandes/ZPT-1")).toBe("/commandes/ZPT-1");
    expect(sanitizeSafeRedirectPath("https://evil.example")).toBe("/compte");
    expect(sanitizeSafeRedirectPath("//evil.example")).toBe("/compte");
    expect(sanitizeSafeRedirectPath("/\\evil.example")).toBe("/compte");
    expect(sanitizeSafeRedirectPath("javascript:alert(1)")).toBe("/compte");
  });
});
