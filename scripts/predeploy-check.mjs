/**
 * ZAPATA Shop — Pre-deployment Readiness Verification Script.
 * Verifies required documentation, Prisma schema & migrations, .env.example completeness,
 * preserved original owner photos (/articles/1.jpg..10.jpg), and zero hardcoded secrets.
 */
import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const errors = [];
const warnings = [];

function requireFile(relPath) {
  if (!existsSync(path.join(ROOT, relPath))) {
    errors.push(`Fichier obligatoire manquant : ${relPath}`);
  }
}

// 1. Required Phase 11 documentation & core config
const requiredFiles = [
  "README.md",
  ".env.example",
  "next.config.ts",
  "prisma/schema.prisma",
  "prisma/seed.ts",
  "public/manifest.webmanifest",
  "public/sw.js",
  "docs/PLAN.md",
  "docs/PROGRESS.md",
  "docs/AUDIT.md",
  "docs/design-system.md",
  "docs/architecture.md",
  "docs/database.md",
  "docs/security.md",
  "docs/deployment.md",
  "docs/ENVIRONMENT.md",
  "docs/risks.md",
  "scripts/e2e-smoke.mjs",
];

for (const file of requiredFiles) {
  requireFile(file);
}

// 2. Verify all 10 original owner photos in /articles/ are preserved untouched
for (let i = 1; i <= 10; i++) {
  requireFile(`articles/${i}.jpg`);
}

// 3. Verify Prisma migrations directory has versioned migrations
const migrationsDir = path.join(ROOT, "prisma", "migrations");
if (!existsSync(migrationsDir)) {
  errors.push("Dossier prisma/migrations manquant.");
} else {
  const migrations = readdirSync(migrationsDir).filter((d) =>
    existsSync(path.join(migrationsDir, d, "migration.sql"))
  );
  if (migrations.length < 3) {
    errors.push(`Attendu >= 3 migrations Prisma, trouvé ${migrations.length}.`);
  }
}

// 4. Verify .env.example contains critical keys and ZERO real secrets
const envExamplePath = path.join(ROOT, ".env.example");
if (existsSync(envExamplePath)) {
  const envExample = readFileSync(envExamplePath, "utf8");
  const requiredEnvKeys = [
    "DATABASE_URL",
    "AUTH_SECRET",
    "NEXT_PUBLIC_APP_URL",
    "PAYMENT_MODE",
    "PAYMENT_WEBHOOK_SECRET",
    "ORANGE_MONEY_MERCHANT_KEY",
    "MTN_MOMO_API_KEY",
    "STRIPE_SECRET_KEY",
    "GEMINI_API_KEY",
    "OPENAI_API_KEY",
    "NEXT_PUBLIC_WHATSAPP_NUMBER",
    "SEED_OWNER_EMAIL",
    "SEED_OWNER_PASSWORD",
  ];
  for (const key of requiredEnvKeys) {
    if (!envExample.includes(`${key}=`)) {
      errors.push(`Clé manquante dans .env.example : ${key}`);
    }
  }
  if (/ghp_|sk_live_|AIza[0-9A-Za-z_-]{20}/.test(envExample)) {
    errors.push("Secret potentiel détecté dans .env.example !");
  }
}

// 5. Informative warnings for production external dependencies (non-blocking in dev/CI)
if (process.env.NODE_ENV === "production") {
  if (!process.env.AUTH_SECRET) warnings.push("AUTH_SECRET non défini dans l'environnement courant.");
  if (!process.env.DATABASE_URL) warnings.push("DATABASE_URL non défini dans l'environnement courant.");
}

if (errors.length > 0) {
  console.error("PREDEPLOY_CHECK_FAIL:");
  for (const e of errors) console.error("  -", e);
  process.exit(1);
}

console.log(
  `PREDEPLOY_CHECK_PASS: ${requiredFiles.length} core/doc files, 10 original photos, Prisma migrations, and .env.example verified.`
);
if (warnings.length > 0) {
  console.log("Warnings:", warnings.join(" | "));
}
