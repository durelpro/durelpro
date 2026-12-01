# ==============================================================================
# ZAPATA Shop — Multi-stage Production Dockerfile (Next.js 15 + Prisma + Sharp)
# ==============================================================================
# Targets disponibles :
#   - runner   (défaut) : image de production minimale (Next.js standalone)
#   - migrator          : exécute `prisma migrate deploy` (+ seed optionnel)
# ==============================================================================

FROM node:22-bookworm-slim AS base
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
ENV NEXT_TELEMETRY_DISABLED=1
ENV NODE_OPTIONS="--dns-result-order=ipv4first"

RUN apt-get update -y \
  && apt-get install -y --no-install-recommends openssl ca-certificates curl \
  && rm -rf /var/lib/apt/lists/* \
  && npm install -g pnpm@12.10.1

WORKDIR /app

# ------------------------------------------------------------------------------
# Stage 1: Installation des dépendances (cache Docker optimisé)
# ------------------------------------------------------------------------------
FROM base AS deps
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY prisma/schema.prisma ./prisma/schema.prisma
RUN pnpm install --frozen-lockfile --network-concurrency=4 --fetch-retries=5

# ------------------------------------------------------------------------------
# Stage 2: Build de production Next.js (mode standalone)
# ------------------------------------------------------------------------------
FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY . .

ENV NODE_ENV=production
ENV NEXT_OUTPUT_STANDALONE=true

# URL factice uniquement pour la phase de compilation statique (aucune connexion DB au build)
ARG NEXT_PUBLIC_APP_URL=http://localhost:3000
ARG NEXT_PUBLIC_DEFAULT_LOCALE=fr
ARG NEXT_PUBLIC_DEFAULT_CURRENCY=XAF
ARG NEXT_PUBLIC_FX_EUR_TO_XAF=655.957
ARG NEXT_PUBLIC_FX_USD_TO_XAF=605
ARG NEXT_PUBLIC_WHATSAPP_NUMBER=""
ARG NEXT_PUBLIC_MAPBOX_TOKEN=""

ENV NEXT_PUBLIC_APP_URL=$NEXT_PUBLIC_APP_URL
ENV NEXT_PUBLIC_DEFAULT_LOCALE=$NEXT_PUBLIC_DEFAULT_LOCALE
ENV NEXT_PUBLIC_DEFAULT_CURRENCY=$NEXT_PUBLIC_DEFAULT_CURRENCY
ENV NEXT_PUBLIC_FX_EUR_TO_XAF=$NEXT_PUBLIC_FX_EUR_TO_XAF
ENV NEXT_PUBLIC_FX_USD_TO_XAF=$NEXT_PUBLIC_FX_USD_TO_XAF
ENV NEXT_PUBLIC_WHATSAPP_NUMBER=$NEXT_PUBLIC_WHATSAPP_NUMBER
ENV NEXT_PUBLIC_MAPBOX_TOKEN=$NEXT_PUBLIC_MAPBOX_TOKEN

RUN pnpm db:generate && pnpm build

# ------------------------------------------------------------------------------
# Stage 3: Migrator (migrations Prisma + amorçage idempotent optionnel)
# ------------------------------------------------------------------------------
FROM builder AS migrator
COPY docker/migrate.sh /usr/local/bin/zapata-migrate
RUN chmod +x /usr/local/bin/zapata-migrate
CMD ["/usr/local/bin/zapata-migrate"]

# ------------------------------------------------------------------------------
# Stage 4: Runner de production (image finale légère, utilisateur non-root)
# ------------------------------------------------------------------------------
FROM node:22-bookworm-slim AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV HOSTNAME=0.0.0.0
ENV PORT=3000

RUN apt-get update -y \
  && apt-get install -y --no-install-recommends openssl ca-certificates curl \
  && rm -rf /var/lib/apt/lists/* \
  && groupadd --system --gid 1001 nodejs \
  && useradd --system --uid 1001 --gid nodejs nextjs

# Copie du serveur standalone + assets statiques + photos originales préservées
COPY --from=builder --chown=nextjs:nodejs /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/articles ./articles
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD curl -fsS http://127.0.0.1:3000/api/health || exit 1

CMD ["node", "server.js"]
