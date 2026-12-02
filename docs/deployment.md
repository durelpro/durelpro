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

## 3. Déploiement Docker (VPS / Serveur dédié / Local Production)

Le projet inclut un `Dockerfile` multi-stage (mode Next.js `standalone`, utilisateur non-root `nextjs`, healthcheck `/api/health`) ainsi qu'un `docker-compose.yml` complet (`db` PostgreSQL 16 + `migrate` + `app`).

```bash
# 1. Préparer le fichier d'environnement
cp .env.example .env
# Renseigner obligatoirement :
#   POSTGRES_PASSWORD=<mot-de-passe-fort>
#   AUTH_SECRET=$(openssl rand -base64 32)
#   NEXT_PUBLIC_APP_URL=https://votre-domaine.com
#   SEED_OWNER_EMAIL=owner@zapatashop.cm
#   SEED_OWNER_PASSWORD=<mot-de-passe-admin-fort>

# 2. Construire et démarrer toute la stack (PostgreSQL -> Migrations/Seed -> App)
docker compose up -d --build

# 3. Vérifier l'état de santé
curl -fsS http://localhost:3000/api/health
docker compose logs -f app
```

- Pour redéployer sans relancer le seed : `RUN_SEED=false docker compose up -d --build`.
- Pour arrêter proprement (données conservées dans le volume `zapata_pgdata`) : `docker compose down`.

---

## 4. Déploiement Public sur Vercel

Le fichier `vercel.json` préconfigure le build Next.js + Prisma (`pnpm db:generate && pnpm build`) ainsi que la région **Paris (`cdg1`)** pour une latence optimale entre le Cameroun, l'Afrique et l'Europe.

### Prérequis obligatoire : Base PostgreSQL managée
Vercel exécute l'application en Serverless (sans conteneur PostgreSQL local). Provisionner une base PostgreSQL managée compatible SSL (ex. **Neon**, **Supabase**, ou **Vercel Marketplace Postgres**) et récupérer sa chaîne `DATABASE_URL`.

### Étapes de mise en ligne
1. **Importer le dépôt GitHub** (`durelpro/durelpro`) dans Vercel (ou exécuter `vercel --prod` depuis le CLI / plugin Vercel).
2. **Configurer les variables d'environnement dans Vercel** (*Project Settings → Environment Variables*) :
   - `DATABASE_URL` : URL PostgreSQL managée (avec `?sslmode=require`)
   - `AUTH_SECRET` : secret aléatoire (`openssl rand -base64 32`)
   - `AUTH_TRUST_HOST` : `true`
   - `NEXT_PUBLIC_APP_URL` : `https://<votre-projet>.vercel.app` (ou votre domaine personnalisé)
   - `PAYMENT_MODE` : `sandbox` (puis `production` une fois les clés marchandes configurées)
   - **E-mails transactionnels (obligatoire pour « Mot de passe oublié »)** — choisir **une** option :
     - *Option A — SMTP Gmail (le plus rapide sans nom de domaine)* : `SMTP_HOST=smtp.gmail.com`, `SMTP_PORT=465`, `SMTP_SECURE=true`, `SMTP_USER=votre-email@gmail.com`, `SMTP_PASS=<mot-de-passe-application-google-16-caracteres>`, `EMAIL_FROM=ZAPATA Shop <votre-email@gmail.com>`
     - *Option B — Brevo* : `BREVO_API_KEY=<votre-cle-brevo>`, `EMAIL_FROM=ZAPATA Shop <votre-email-verifie>`
     - *Option C — Resend* : `RESEND_API_KEY=<votre-cle-resend>`, `EMAIL_FROM=ZAPATA Shop <no-reply@votre-domaine.com>`
   - Variables optionnelles : `NEXT_PUBLIC_WHATSAPP_NUMBER`, `GEMINI_API_KEY` / `OPENAI_API_KEY`, clés paiements (`ORANGE_MONEY_*`, `MTN_MOMO_*`, `STRIPE_*`), `CLOUDINARY_*`, `SENTRY_DSN`.
3. **Garantir un accès toujours public sur Vercel** :
   - Ouvrir *Project Settings → Deployment Protection* sur Vercel.
   - Vérifier que **Vercel Authentication** est désactivé pour la production (ou mis sur *Only Preview Deployments* / *Disabled*) afin que tout visiteur accède directement au site public sans écran de connexion Vercel.
   - Utiliser l'URL de production (`https://<votre-projet>.vercel.app` ou votre domaine personnalisé) plutôt qu'une URL de preview temporaire.
4. **Appliquer les migrations et amorcer la base distante** (une seule fois depuis votre poste ou CI) :
   ```bash
   DATABASE_URL="postgresql://..." pnpm db:migrate:deploy
   DATABASE_URL="postgresql://..." SEED_OWNER_EMAIL="owner@zapatashop.cm" SEED_OWNER_PASSWORD="<mot-de-passe-fort>" pnpm db:seed
   ```
5. **Déployer en production** : chaque push sur `main` déclenche automatiquement un déploiement HTTPS public sur Vercel.
6. **Vérifier après déploiement** :
   - `GET https://<votre-domaine>/api/health` → `200 OK` (`database: "connected"`, `email.configured: true`)
   - `GET https://<votre-domaine>/api/articles/1.jpg` → `200 OK` (photos originales incluses via `outputFileTracingIncludes`)
   - Tester `/mot-de-passe-oublie` → réception de l'e-mail puis ouverture de `/reinitialiser-mot-de-passe?token=...`
   - Connexion sur `/connexion` puis configuration boutique dans `/admin` (tarifs réels des 10 articles originaux, numéro WhatsApp, livraison, paiements).

---

## 5. Procédure de déploiement Production manuelle (Node / VPS sans Docker)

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

## 6. Logs, Monitoring & Sauvegardes

- **Logs applicatifs** : sortie structurée stdout/stderr (à collecter via systemd/journald, Docker logs, Datadog ou Logtail). Aucun mot de passe, secret ou payload bancaire sensible n'est loggué.
- **Audit métier** : table PostgreSQL `AuditLog` consultable en temps réel dans `/admin` (onglet *Rapports & Audit*).
- **Monitoring recommandé** :
  - Sonde HTTP de disponibilité toutes les 60 s sur `/api/health`, `/` et `/api/categories` (attendu `200`).
  - Alerte sur erreurs `5xx`, taux de `429` (rate limit), latence DB et espace disque PostgreSQL.
  - Intégration Sentry optionnelle via `SENTRY_DSN`.
- **Sauvegardes** : `pg_dump` quotidien automatisé (rétention 30 jours) + test mensuel de restauration sur base isolée (procédure dans [database.md](./database.md)).

---

## 7. Procédure de Rollback

En cas d'anomalie critique détectée après un déploiement :

1. **Rollback applicatif immédiat** : redéployer le commit Git validé précédent (`git checkout <sha-stable> && pnpm install --frozen-lockfile && pnpm build && systemctl restart zapata-shop`, ou rollback instantané depuis le tableau de bord Vercel/hébergeur).
2. **Rollback base de données (uniquement si une migration destructive ou corruption est en cause)** :
   - Mettre l'application en maintenance.
   - Restaurer le dump `backup_pre_deploy_*.dump` réalisé à l'étape 2 (`pg_restore`).
   - Vérifier `pnpm prisma migrate status`.
   - Redémarrer l'application sur le commit précédent et vérifier les parcours critiques (`/`, `/catalogue`, `/panier`, `/admin`).
