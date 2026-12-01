/**
 * ZAPATA Shop — Vercel Production Build, Prisma Migration & Idempotent Seed Script.
 * Uses direct PostgreSQL connection for `prisma migrate deploy` and `prisma/seed.ts`,
 * while runtime Vercel Functions use DATABASE_URL_POOLED via src/lib/db/prisma.ts.
 */
import { execFileSync } from "node:child_process";

function isRemotePostgresUrl(value) {
  if (!value || typeof value !== "string") return false;
  const trimmed = value.trim();
  if (!/^postgres(ql)?:\/\//i.test(trimmed)) return false;
  if (/(@|\/\/)(localhost|127\.0\.0\.1)(:|\/|$)/i.test(trimmed)) return false;
  return true;
}

function resolveMigrationDatabaseUrl() {
  const candidates = [
    process.env.DATABASE_URL_DATABASE_URL,
    process.env.DATABASE_URL_POSTGRES_URL,
    process.env.DATABASE_URL,
    process.env.DATABASE_URL_POOLED,
  ];
  return candidates.find(isRemotePostgresUrl) ?? null;
}

function runPnpm(args, extraEnv = {}) {
  execFileSync("pnpm", args, {
    stdio: "inherit",
    env: { ...process.env, ...extraEnv },
  });
}

console.log("[vercel-build] 1/3 Generating Prisma Client...");
runPnpm(["db:generate"]);

const migrationUrl = resolveMigrationDatabaseUrl();
if (migrationUrl) {
  console.log("[vercel-build] 2/3 Remote PostgreSQL detected — applying Prisma migrations & idempotent seed...");
  runPnpm(["db:migrate:deploy"], { DATABASE_URL: migrationUrl });
  runPnpm(["db:seed"], { DATABASE_URL: migrationUrl });
} else {
  console.log("[vercel-build] 2/3 No remote PostgreSQL URL configured — skipping migrate/seed.");
}

console.log("[vercel-build] 3/3 Building Next.js application...");
runPnpm(["build"]);
