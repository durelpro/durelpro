#!/bin/sh
set -eu

echo "[zapata-migrate] Application des migrations Prisma..."
pnpm db:migrate:deploy

if [ "${RUN_SEED:-true}" = "true" ]; then
  echo "[zapata-migrate] Amorçage idempotent de la base de données..."
  pnpm db:seed
else
  echo "[zapata-migrate] RUN_SEED!=true — amorçage ignoré."
fi

echo "[zapata-migrate] Terminé avec succès."
