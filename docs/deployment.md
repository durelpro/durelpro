# ZAPATA SHOP — GUIDE DE DÉPLOIEMENT, MONITORING & ROLLBACK

**Statut :** Prêt pour déploiement après fourniture des secrets de production et autorisation explicite du propriétaire.  
*(Aucun déploiement en production n'est effectué automatiquement sans validation explicite.)*

---

## 1. Environnements cibles

| Environnement | Base de données | Paiements | IA / WhatsApp | Objectif |
| --- | --- | --- | --- | --- |
| **Développement** | PostgreSQL local (`127.0.0.1:5433` via `scripts/with-local-pg.sh` ou local `5432`) | `SANDBOX` | Déterministe (clés optionnelles) | Développement rapide & tests locaux |
| **Test / Pré-production** | PostgreSQL dédié staging (SSL activé) | `SANDBOX` / Clés test | Clés staging | Validation E2E, Lighthouse, Playwright, recette client |
| **Production** | PostgreSQL managé haute disponibilité (Neon, Supabase, RDS ou VPS sécurisé) avec sauvegardes automatiques quotidiennes | `PRODUCTION` (clés réelles requises) | Clés live + n° WhatsApp officiel | Exploitation commerciale Cameroun / Afrique / Europe |

---

## 2. Préparation et vérification avant déploiement

Exécuter systématiquement la chaîne de validation complète avant toute mise en ligne :

```bash
# 1. Vérification des prérequis, fichiers critiques, schéma Prisma et absence de secrets
pnpm predeploy:check

# 2. Contrôles statiques stricts
pnpm typecheck
pnpm lint

# 3. Suite complète de tests unitaires et intégration PostgreSQL
pnpm test

# 4. Build de production propre
rm -rf .next tsconfig.tsbuildinfo && pnpm build

# 5. Smoke test E2E HTTP réel contre le serveur compilé
pnpm e2e:smoke
```

---

## 3. Procédure de déploiement Production (Node / VPS / Docker / Vercel)

1. **Provisionner les secrets** dans le coffre sécurisé de l'hébergeur (jamais dans Git) : voir [ENVIRONMENT.md](./ENVIRONMENT.md).
2. **Effectuer une sauvegarde préalable** de la base de production avant toute migration :
   ```bash
   pg_dump "$DATABASE_URL" --format=custom --no-owner --no-privileges -f "backup_pre_deploy_$(date +%Y%m%d_%H%M%S).dump"
   ```
3. **Appliquer les migrations versionnées** (sans réinitialisation) :
   ```bash
   pnpm db:generate
   pnpm db:migrate:deploy
   ```
4. **Amorcer les rôles & paramètres initiaux** (1re mise en ligne uniquement, idempotent) :
   ```bash
   SEED_OWNER_EMAIL="owner@zapatashop.cm" SEED_OWNER_PASSWORD="<mot-de-passe-fort>" pnpm db:seed
   ```
5. **Construire et démarrer l'application** :
   ```bash
   pnpm build
   NODE_ENV=production PORT=3000 pnpm start
   ```
6. **Reverse proxy HTTPS obligatoire** (Nginx / Caddy / Cloudflare / Vercel) avec certificat TLS valide, redirection HTTP → HTTPS et transmission des en-têtes `Host`, `X-Forwarded-Host`, `X-Forwarded-For`, `X-Forwarded-Proto`.
7. **Configurer la boutique dans `/admin`** :
   - Saisir les prix XAF réels et stocks réels des 10 articles d'origine dans `/articles/` et passer leur statut de `DRAFT` à `ACTIVE`.
   - Renseigner `StoreSettings.whatsappNumber`.
   - Vérifier les tarifs de livraison par zone.
   - Basculer `paymentMode` vers `PRODUCTION` uniquement après test des webhooks signés de chaque fournisseur activé.

---

## 4. Logs, Monitoring & Sauvegardes

- **Logs applicatifs** : sortie structurée stdout/stderr (à collecter via systemd/journald, Docker logs, Datadog ou Logtail). Aucun mot de passe, secret ou payload bancaire sensible n'est loggué.
- **Audit métier** : table PostgreSQL `AuditLog` consultable en temps réel dans `/admin` (onglet *Rapports & Audit*).
- **Monitoring recommandé** :
  - Sonde HTTP de disponibilité toutes les 60 s sur `/` et `/api/categories` (attendu `200`).
  - Alerte sur erreurs `5xx`, taux de `429` (rate limit), latence DB et espace disque PostgreSQL.
  - Intégration Sentry optionnelle via `SENTRY_DSN`.
- **Sauvegardes** : `pg_dump` quotidien automatisé (rétention 30 jours) + test mensuel de restauration sur base isolée (procédure dans [database.md](./database.md)).

---

## 5. Procédure de Rollback

En cas d'anomalie critique détectée après un déploiement :

1. **Rollback applicatif immédiat** : redéployer le commit Git validé précédent (`git checkout <sha-stable> && pnpm install --frozen-lockfile && pnpm build && systemctl restart zapata-shop`, ou rollback instantané depuis le tableau de bord Vercel/hébergeur).
2. **Rollback base de données (uniquement si une migration destructive ou corruption est en cause)** :
   - Mettre l'application en maintenance.
   - Restaurer le dump `backup_pre_deploy_*.dump` réalisé à l'étape 2 (`pg_restore`).
   - Vérifier `pnpm prisma migrate status`.
   - Redémarrer l'application sur le commit précédent et vérifier les parcours critiques (`/`, `/catalogue`, `/panier`, `/admin`).
