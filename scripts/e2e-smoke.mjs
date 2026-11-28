/**
 * Real End-to-End HTTP Smoke Verification against compiled Next.js production server + PostgreSQL.
 * Verifies public SSR/SSG pages, strict security headers, protected RBAC routes (401/307),
 * and live JSON API responses backed by PostgreSQL.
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

    // 1. Public pages + security headers check
    const publicPages = [
      "/",
      "/catalogue",
      "/recherche",
      "/tenues",
      "/styliste-ia",
      "/style-swipe",
      "/suivi",
      "/connexion",
      "/inscription",
      "/promotions",
      "/offline",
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
      if (!csp || nosniff !== "nosniff" || xfo !== "SAMEORIGIN" || !hsts) {
        throw new Error(`Missing required security headers on ${route}`);
      }
    }

    // 2. Unauthenticated access to protected routes MUST be rejected (307 redirect or 401)
    const protectedPages = ["/admin", "/livreur", "/fidelite", "/compte"];
    for (const route of protectedPages) {
      const res = await fetch(`${BASE_URL}${route}`, { redirect: "manual" });
      if (res.status !== 307 && res.status !== 302 && res.status !== 401) {
        throw new Error(`Expected redirect/401 on protected page ${route}, got ${res.status}`);
      }
    }

    const protectedApis = [
      "/api/admin/overview",
      "/api/admin/users",
      "/api/courier/deliveries",
      "/api/loyalty",
    ];
    for (const api of protectedApis) {
      const res = await fetch(`${BASE_URL}${api}`, { redirect: "manual" });
      if (res.status !== 401) {
        throw new Error(`Expected 401 on protected API ${api}, got ${res.status}`);
      }
    }

    // 3. Cross-site CSRF mutation MUST be rejected (403)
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

    // 4. Real PostgreSQL catalog & experiences APIs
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

    console.log(
      `E2E_SMOKE_PASS: ${publicPages.length} public pages (200 + CSP/HSTS/nosniff/XFO), ` +
        `${protectedPages.length} protected pages blocked, ${protectedApis.length} protected APIs 401, ` +
        `PostgreSQL search (${searchList.length}) & outfits (${outfitsJson.items.length}) verified.`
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
    console.error("E2E_SMOKE_FAIL:", err);
    process.exit(1);
  });
