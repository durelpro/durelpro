# ZAPATA Shop — Plateforme E-Commerce de Mode Premium Africaine

**Concept artistique : « L'Or dans la Nuit »**  
Boutique de mode premium basée au **Cameroun**, conçue mobile-first pour les clients du **Cameroun, d'Afrique et d'Europe** (Français principal + structure i18n Anglais, devise principale **XAF sans décimales** + EUR/USD administrables).

---

## Fonctionnalités implémentées (Phases 0 à 11)

- **Identité visuelle & Design System** ([docs/design-system.md](./docs/design-system.md)) : 3 thèmes WCAG 2.2 AA (`dark`, `light`, `promo`), logo original « L'Éclair d'Or » (complet, monogramme, favicons, icônes PWA), PWA complète (`manifest.webmanifest`, `sw.js`, `/offline`).
- **Base de données & Auth.js RBAC** ([docs/database.md](./docs/database.md)) : PostgreSQL + Prisma ORM (26 modèles, 3 migrations), 5 rôles (`OWNER`, `MANAGER`, `SUPPORT`, `COURIER`, `CUSTOMER`), bcrypt coût 12, réinitialisation mot de passe SHA-256.
- **Catalogue & Médias honnêtes** ([docs/AUDIT.md](./docs/AUDIT.md)) : 10 photos originales préservées dans `/articles/` avec noms commerciaux vérifiés + visuels illustratifs générés dans `/articles/generes/` systématiquement balisés `isAiGenerated = true` (« Visuel illustratif ») + pipeline AVIF/WebP + LQIP (`public/media/optimized/`).
- **Fiches produits, Promotions & Favoris** : `/produit/[slug]` avec synchronisation dynamique Couleur → Images/Tailles/SKU/Stock, guide des tailles, évaluateur de promotions 100 % serveur, avis vérifiés, Q&A, favoris persistants `/favoris`.
- **Panier, Checkout 7 étapes & Paiements administrables** : `/panier`, fusion panier invité → utilisateur, `/checkout` (7 étapes), moyens de paiement administrables (Orange Money, MTN MoMo, Carte, Paiement à la livraison, Autre) avec séparation stricte `SANDBOX` vs `PRODUCTION`, factures imprimables, annulation avec restitution atomique du stock, webhooks HMAC-SHA256 en temps constant.
- **Recherche avancée, IA & Bot ZAPATA** : `/recherche` (multi-critères PostgreSQL, recherche par image RGB `sharp`, recherche vocale Web Speech API), Bot ZAPATA global ancré PostgreSQL (produits, stocks, promos, livraison, suivi `ZPT-...`, sur-mesure) + escalade WhatsApp respectueuse de la vie privée.
- **Console d'administration complète `/admin`** : KPI réels, CRUD Produits/Variantes/Prix/Stocks/Images/Catégories, Commandes, Paiements, Livraisons & attribution livreurs, Promotions, Utilisateurs & Matrice 5 rôles (protection dernier `OWNER`), Modération Avis/Q&A, Bot/Notifications, Rapports + export CSV sécurisé, Journal d'audit `AuditLog`, Paramètres Boutique/Devises/Livraison/IA/WhatsApp.
- **Livraison, Portail Livreur & Carte Leaflet/OSM** : `/livreur` (isolation stricte par livreur `COURIER`, incidents, confirmation réception, GPS réel optionnel jamais simulé), `/suivi` & `/commandes/[orderNumber]` (7 statuts officiels, Leaflet + OpenStreetMap derrière abstraction, temps réel SSE).
- **Expériences innovantes, Fidélité & Parrainage** : Outfit Builder `/tenues` (6 emplacements, glisser-déposer, partage URL/WhatsApp, ajout global au panier), Styliste IA `/styliste-ia`, Tinder du style `/style-swipe`, programme Fidélité Bronze/Argent/Or `/fidelite` (points idempotents côté serveur, échange en codes promo XAF, cadeau anniversaire, parrainage anti-abus `/inscription?parrain=...`).
- **Sécurité & Qualité** ([docs/security.md](./docs/security.md)) : CSP, HSTS, CSRF Origin/Host, rate limiting `429`, SEO (`robots.txt`, `sitemap.xml`), tests unitaires, d'intégration PostgreSQL et E2E HTTP réel.

---

## Prérequis

- **Node.js** `>= 20` (vérifié sur `v24.21.0`)
- **pnpm** `>= 10` (vérifié sur `12.10.1`)
- **PostgreSQL** `>= 14` (vérifié sur `14.4`, avec utilitaire local sans root `scripts/with-local-pg.sh`)

---

## Installation rapide (Développement)

```bash
# 1. Installer les dépendances
pnpm install

# 2. Copier le modèle de variables d'environnement
cp .env.example .env
# Renseigner DATABASE_URL et AUTH_SECRET (générer avec : openssl rand -base64 32)

# 3. Générer le client Prisma, appliquer les migrations et amorcer la base
pnpm db:generate
pnpm db:migrate
pnpm db:seed

# 4. Lancer le serveur de développement
pnpm dev
```

> **Mode PostgreSQL local sans root (Linux) :** si vous utilisez le cluster local `.pgdata`, préfixez les commandes nécessitant PostgreSQL par `bash scripts/with-local-pg.sh "<commande>"`.

---

## Commandes disponibles

| Commande | Description |
| --- | --- |
| `pnpm dev` | Lance Next.js en mode développement (Turbopack) |
| `pnpm typecheck` | Vérification TypeScript strict (`tsc --noEmit`) |
| `pnpm lint` | Analyse statique ESLint |
| `pnpm test` | Exécute les suites Vitest unitaires + intégration PostgreSQL |
| `pnpm build` | Compile le build de production Next.js |
| `pnpm start` | Démarre le serveur de production compilé |
| `pnpm e2e:smoke` | Exécute le smoke test E2E HTTP réel contre `next start` + PostgreSQL |
| `pnpm predeploy:check` | Vérifie la conformité pré-déploiement (fichiers, schéma, secrets, `.env.example`) |
| `pnpm db:migrate` | Applique les migrations en développement (`prisma migrate dev`) |
| `pnpm db:migrate:deploy` | Applique les migrations en production (`prisma migrate deploy`) |
| `pnpm db:seed` | Amorce les rôles, catégories, paramètres et catalogue (idempotent) |
| `pnpm media:generate` | Génère les visuels illustratifs (`/articles/generes/`) |
| `pnpm media:optimize` | Optimise le catalogue en AVIF/WebP + LQIP (`public/media/optimized/`) |

---

## Documentation complète

- [docs/PLAN.md](./docs/PLAN.md) — Plan directeur et feuille de route des 12 phases
- [docs/PROGRESS.md](./docs/PROGRESS.md) — Journal d'avancement vérifié
- [docs/AUDIT.md](./docs/AUDIT.md) — Audit initial et inventaire vérifié des articles
- [docs/design-system.md](./docs/design-system.md) — Design system « L'Or dans la Nuit » et 3 concepts de logo
- [docs/architecture.md](./docs/architecture.md) — Architecture technique et abstractions
- [docs/database.md](./docs/database.md) — Schéma Prisma, migrations, sauvegardes et restauration
- [docs/security.md](./docs/security.md) — Audit sécurité, WCAG 2.2 AA et performance
- [docs/ENVIRONMENT.md](./docs/ENVIRONMENT.md) — Référence exhaustive des variables d'environnement
- [docs/deployment.md](./docs/deployment.md) — Guide de déploiement (Dev / Test / Production), monitoring et rollback
- [docs/risks.md](./docs/risks.md) — Registre des risques et prérequis live

---

## Limites connues & Prérequis avant mise en production commerciale

1. **Tarification réelle des 10 articles originaux (`/articles/1.jpg`–`10.jpg`)** : enregistrés volontairement en `DRAFT` tant que le propriétaire n'a pas saisi ses prix de vente et stocks réels depuis `/admin`.
2. **Clés API externes (non inventées)** : paiements live (`ORANGE_MONEY_MERCHANT_KEY`, `MTN_MOMO_API_KEY`, `STRIPE_SECRET_KEY`, `PAYMENT_WEBHOOK_SECRET`), IA live optionnelle (`GEMINI_API_KEY` ou `OPENAI_API_KEY`), numéro WhatsApp officiel (`StoreSettings.whatsappNumber`).
3. **Rate limiting distribué** : store mémoire prêt pour mono-instance ; prévoir Redis/Upstash en architecture multi-instances serverless.
4. **Audits Lighthouse / Playwright Chromium headless** : à exécuter en pré-production sur une instance déployée avec Chromium disponible (aucun score chiffré n'est revendiqué sans mesure réelle).
