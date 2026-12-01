import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

/**
 * Resolves the runtime PostgreSQL connection URL.
 * Prefers the pooled Prisma Postgres URL on Vercel (DATABASE_URL_POOLED),
 * then direct integration URLs if a custom prefix was used, and falls back
 * to schema.prisma's default env("DATABASE_URL") for Docker and local dev.
 */
const runtimeDatasourceUrl =
  process.env.DATABASE_URL_POOLED ||
  process.env.DATABASE_URL_DATABASE_URL ||
  process.env.DATABASE_URL_POSTGRES_URL ||
  undefined;

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    ...(runtimeDatasourceUrl ? { datasourceUrl: runtimeDatasourceUrl } : {}),
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
