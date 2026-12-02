/**
 * Comprehensive Live Production E2E + Penetration Security Verification
 * against compiled Next.js production server + real PostgreSQL database.
 */
import { spawn } from "node:child_process";

const PORT = 3457;
const BASE_URL = `http://127.0.0.1:${PORT}`;

async function waitForServer(timeoutMs = 20000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(`${BASE_URL}/`);
      if (res.status < 500) return;
    } catch {
      // Server still starting
    }
    await new Promise((r) => setTimeout(r, 300));
  }
  throw new Error("Next.js server did not start within timeout.");
}

async function run() {
  const server = spawn("pnpm", ["next", "start", "-p", String(PORT), "-H", "127.0.0.1"], {
    stdio: ["ignore", "pipe", "pipe"],
    detached: true,
    env: { ...process.env, NODE_ENV: "production" },
  });

  try {
    await waitForServer();

    // 1. ALL public storefront, experience, editorial, SEO & category pages -> HTTP 200 + strict security headers
    const publicPages = [
      "/",
      "/catalogue",
      "/collections",
      "/nouveautes",
      "/tendances",
      "/promotions",
      "/recherche",
      "/tenues",
      "/styliste-ia",
      "/style-swipe",
      "/suivi",
      "/panier",
      "/checkout",
      "/favoris",
      "/a-propos",
      "/livraison-et-retours",
      "/guide-des-tailles",
      "/mentions-legales",
      "/contact",
      "/design-system",
      "/connexion",
      "/inscription",
      "/mot-de-passe-oublie",
      "/reinitialiser-mot-de-passe",
      "/offline",
      "/categories/baskets",
      "/categories/chaussures-luxe",
      "/robots.txt",
      "/sitemap.xml",
    ];

    for (const route of publicPages) {
      const res = await fetch(`${BASE_URL}${route}`, { redirect: "manual" });
      if (res.status !== 200) {
        throw new Error(`Expected 200 on ${route}, got ${res.status}`);
      }
      const csp = res.headers.get("content-security-policy");
      const nosniff = res.headers.get("x-content-type-options");
      const xfo = res.headers.get("x-frame-options");
      const hsts = res.headers.get("strict-transport-security");
      const coop = res.headers.get("cross-origin-opener-policy");
      const corp = res.headers.get("cross-origin-resource-policy");
      const powered = res.headers.get("x-powered-by");
      if (
        !csp ||
        nosniff !== "nosniff" ||
        xfo !== "SAMEORIGIN" ||
        !hsts ||
        coop !== "same-origin" ||
        corp !== "same-origin" ||
        powered
      ) {
        throw new Error(`Security header check failed on ${route}`);
      }
    }

    // 2. Unauthenticated access to protected pages MUST redirect (307)
    const protectedPages = ["/admin", "/livreur", "/fidelite", "/compte"];
    for (const route of protectedPages) {
      const res = await fetch(`${BASE_URL}${route}`, { redirect: "manual" });
      if (res.status !== 307 && res.status !== 302) {
        throw new Error(`Expected 307 redirect on protected page ${route}, got ${res.status}`);
      }
    }

    // 3. Unauthenticated access to protected APIs MUST return 401 + private no-store Cache-Control
    const protectedApis = [
      "/api/admin/overview",
      "/api/admin/users",
      "/api/admin/settings",
      "/api/admin/reports",
      "/api/courier/deliveries",
      "/api/loyalty",
      "/api/orders",
    ];
    for (const api of protectedApis) {
      const res = await fetch(`${BASE_URL}${api}`, { redirect: "manual" });
      if (res.status !== 401) {
        throw new Error(`Expected 401 on protected API ${api}, got ${res.status}`);
      }
      const cc = res.headers.get("cache-control") ?? "";
      if (!cc.includes("no-store")) {
        throw new Error(`Expected Cache-Control no-store on ${api}, got "${cc}"`);
      }
    }

    // 4. PENTEST: Draft/Archived product enumeration MUST be rejected (401)
    const draftRes = await fetch(`${BASE_URL}/api/products?status=DRAFT`);
    if (draftRes.status !== 401) {
      throw new Error(`Expected 401 on GET /api/products?status=DRAFT, got ${draftRes.status}`);
    }
    const allStatusRes = await fetch(`${BASE_URL}/api/products?status=ALL`);
    if (allStatusRes.status !== 401) {
      throw new Error(`Expected 401 on GET /api/products?status=ALL, got ${allStatusRes.status}`);
    }

    // 5. PENTEST: Path traversal on /api/articles/[filename] MUST return 404
    const traversalRes = await fetch(`${BASE_URL}/api/articles/..%2F.env`);
    if (traversalRes.status !== 404) {
      throw new Error(`Expected 404 on path traversal, got ${traversalRes.status}`);
    }
    const validPhotoRes = await fetch(`${BASE_URL}/api/articles/1.jpg`);
    if (
      validPhotoRes.status !== 200 ||
      validPhotoRes.headers.get("content-type") !== "image/jpeg"
    ) {
      throw new Error(`Expected 200 image/jpeg on /api/articles/1.jpg, got ${validPhotoRes.status}`);
    }

    // 6. PENTEST: Cross-site CSRF mutation MUST return 403
    const csrfRes = await fetch(`${BASE_URL}/api/cart`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Origin: "https://evil-attacker.example",
      },
      body: JSON.stringify({ variantId: "test", quantity: 1 }),
    });
    if (csrfRes.status !== 403) {
      throw new Error(`Expected 403 CSRF rejection, got ${csrfRes.status}`);
    }

    // 7. PENTEST: Forged webhook signature MUST return 401
    const webhookRes = await fetch(`${BASE_URL}/api/webhooks/payments/stripe`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-zapata-signature": "forged-hmac-signature",
      },
      body: JSON.stringify({ externalRef: "FAKE-REF", status: "CAPTURED" }),
    });
    if (webhookRes.status !== 401) {
      throw new Error(`Expected 401 forged webhook rejection, got ${webhookRes.status}`);
    }

    // 8. LIVE FUNCTIONAL APIs backed by PostgreSQL
    const catRes = await fetch(`${BASE_URL}/api/categories`);
    const catJson = await catRes.json();
    if (catRes.status !== 200 || !Array.isArray(catJson.categories) || catJson.categories.length < 10) {
      throw new Error(`Expected >=10 categories, got status=${catRes.status}`);
    }

    const searchRes = await fetch(`${BASE_URL}/api/search?q=Nike`);
    const searchJson = await searchRes.json();
    const searchList = Array.isArray(searchJson.results) ? searchJson.results : [];
    if (searchRes.status !== 200 || searchList.length === 0) {
      throw new Error(`Expected real Nike search results, got status=${searchRes.status}`);
    }

    const outfitsRes = await fetch(`${BASE_URL}/api/experiences/outfits`);
    const outfitsJson = await outfitsRes.json();
    if (outfitsRes.status !== 200 || !Array.isArray(outfitsJson.items) || outfitsJson.items.length === 0) {
      throw new Error(`Expected real outfit catalog items, got status=${outfitsRes.status}`);
    }

    const stylistRes = await fetch(`${BASE_URL}/api/experiences/stylist`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ occasion: "soiree", style: "luxe", preferredColors: ["Noir"] }),
    });
    const stylistJson = await stylistRes.json();
    if (stylistRes.status !== 200 || !Array.isArray(stylistJson.outfits) || stylistJson.outfits.length === 0) {
      throw new Error(`Expected AI Stylist grounded outfits, got status=${stylistRes.status}`);
    }

    const botRes = await fetch(`${BASE_URL}/api/bot/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: "Quels sont vos frais de livraison à Douala ?" }),
    });
    const botJson = await botRes.json();
    if (botRes.status !== 200 || typeof botJson.reply !== "string" || !botJson.reply.includes("Douala")) {
      throw new Error(`Expected grounded ZAPATA Bot reply, got status=${botRes.status}`);
    }

    console.log(
      `E2E_PENTEST_PASS: ${publicPages.length} pages (200 + full security headers), ` +
        `${protectedPages.length} protected pages (307), ${protectedApis.length} protected APIs (401 + no-store), ` +
        `DRAFT leak blocked (401), Path traversal blocked (404), CSRF blocked (403), Forged webhook blocked (401), ` +
        `Categories (${catJson.categories.length}), Search (${searchList.length}), Outfits (${outfitsJson.items.length}), Stylist & Bot verified.`
    );
  } finally {
    try {
      if (server.pid) process.kill(-server.pid, "SIGTERM");
    } catch {
      server.kill("SIGTERM");
    }
  }
}

run()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("E2E_PENTEST_FAIL:", err);
    process.exit(1);
  });
