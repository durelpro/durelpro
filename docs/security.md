# ZAPATA SHOP — RAPPORT DE SÉCURITÉ, QUALITÉ, PERFORMANCE & ACCESSIBILITÉ (PHASE 10)

**Date d'audit :** 28 novembre 2026  
**Statut :** Vérifications applicatives, unitaires, d'intégration PostgreSQL et smoke E2E HTTP exécutées.

---

## 1. Sécurité applicative vérifiée

| Domaine | Mesure implémentée | Preuve / Fichier |
| --- | --- | --- |
| **En-têtes HTTP** | `Content-Security-Policy`, `Strict-Transport-Security` (2 ans + preload), `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy`, `Cross-Origin-Opener-Policy: same-origin`, `Cross-Origin-Resource-Policy: same-origin`, `X-Permitted-Cross-Domain-Policies: none`, `Permissions-Policy`, `poweredByHeader: false`, et `Cache-Control: private, no-store` sur `/api/(admin|courier|loyalty|orders|cart|wishlist)/*` | [next.config.ts](../next.config.ts) & vérifié par test E2E HTTP réel |
| **Anti-IDOR Commandes & Factures** | Vérification stricte de propriété sur `/commandes/[orderNumber]`, `/api/orders/[orderNumber]`, `/cancel`, `/invoice` ; cookie `zapata_guest_orders` signé HMAC-SHA256 (`timingSafeEqual`) pour commandes invitées ; CSP sandbox `default-src 'none'` sur factures HTML | [src/lib/security/order-access.ts](../src/lib/security/order-access.ts) |
| **Anti-IDOR Bot & Isolation Catalogue** | Vérification de propriété de `conversationId` dans le Bot ZAPATA, masquage des montants financiers aux non-propriétaires ; blocage `401` des produits `DRAFT`/`ARCHIVED` sur `GET /api/products` et `GET /api/products/[slug]` sans `admin:access` | [src/services/zapata-bot.ts](../src/services/zapata-bot.ts), [src/app/api/products/route.ts](../src/app/api/products/route.ts) |
| **Anti-Open Redirect & Brute-Force** | Validation stricte des `callbackUrl` (`/connexion`), rate limiting anti-brute-force par e-mail dans `Credentials.authorize` + limitation de débit sur inscription, reset password, promo evaluate, avis, questions, tracking, bot, commandes et upload image | [src/lib/security/redirect.ts](../src/lib/security/redirect.ts), [src/lib/auth/index.ts](../src/lib/auth/index.ts), [src/lib/security/rate-limit.ts](../src/lib/security/rate-limit.ts) |
| **Rate limiting** | Limitation de débit serveur avec en-têtes `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `Retry-After` (`429`) sur `/api/auth/register`, `/api/auth/forgot-password`, `/api/auth/reset-password`, `/api/bot/chat`, `/api/orders`, `/api/search/image` | [src/lib/security/rate-limit.ts](../src/lib/security/rate-limit.ts) |
| **Protection CSRF** | Cookies `SameSite=Lax` + contrôle `Origin`/`Host` dans le middleware edge (`403` sur requêtes cross-origin vers `/api/*`, hors webhooks signés HMAC) | [src/lib/security/csrf.ts](../src/lib/security/csrf.ts), [src/middleware.ts](../src/middleware.ts) |
| **Authentification & Sessions** | Auth.js v5 JWT, cookie signé `AUTH_SECRET`, mots de passe hachés `bcryptjs` (coût 12), jetons de réinitialisation hachés SHA-256 à usage unique | [src/lib/auth/password.ts](../src/lib/auth/password.ts), [src/lib/auth/index.ts](../src/lib/auth/index.ts) |
| **Autorisations RBAC** | Contrôle strict côté serveur (`requirePermission(...)` sur 100 % des routes `/api/admin/*`, isolation `courierId` sur `/api/courier/*`, garde-fou dernier `OWNER`) | [src/lib/auth/rbac.ts](../src/lib/auth/rbac.ts), audit automatisé dans `tests/unit/phase10-security-a11y.test.ts` |
| **Injection SQL & XSS** | Accès exclusif via Prisma ORM typé (0 `$queryRawUnsafe`, 0 `$executeRawUnsafe`), 0 `dangerouslySetInnerHTML`, 0 `eval()`, validation stricte Zod de tous les payloads, échappement anti-injection CSV (`=`, `+`, `-`, `@`) | Audit statique automatisé `tests/unit/phase10-security-a11y.test.ts` |
| **Webhooks paiements** | Vérification signature HMAC-SHA256 en temps constant (`crypto.timingSafeEqual`) + idempotence | [src/app/api/webhooks/payments/[provider]/route.ts](../src/app/api/webhooks/payments/%5Bprovider%5D/route.ts) |
| **Uploads images** | Liste blanche MIME stricte (`image/jpeg`, `image/png`, `image/webp`, `image/avif`) + limite 5 Mo + rate limiting | [src/app/api/search/image/route.ts](../src/app/api/search/image/route.ts) |
| **Anti-abus Fidélité & Parrainage** | Calcul exclusif côté serveur, clé unique d'idempotence `referenceKey` (0 double récompense), interdiction auto-parrainage et cumul | [src/services/loyalty.ts](../src/services/loyalty.ts) |
| **Gestion des secrets** | `.env` et `.pgdata` strictement gitignorés ; 0 clé ou jeton versionné dans Git | Vérifié avant chaque commit |

---

## 2. Accessibilité WCAG 2.2 AA

- **Navigation clavier & repères :** lien d'évitement « Aller au contenu principal » (`#main-content`), balise `<html lang="fr">`, landmarks `<header>`, `<nav>`, `<main>`, `<footer>`, focus visibles.
- **Formulaires & erreurs :** composant [Input.tsx](../src/components/ui/Input.tsx) exige un `label` associé via `htmlFor`/`useId()`, `aria-invalid`, `aria-describedby` et `role="alert"` sur les erreurs.
- **Cibles tactiles & animations réduites :** hauteur minimale `min-h-11` (44 px) sur les contrôles interactifs ; `useAdaptiveMotion` respecte `prefers-reduced-motion` et `Save-Data`.
- **Contrastes :** 3 thèmes (`dark`, `light`, `promo`) conçus selon le design system [design-system.md](./design-system.md).

---

## 3. Performance & Limites documentées honnêtement

- **Bundle partagé Next.js mesuré :** `102 kB` First Load JS partagé ; pages statiques/SSG générées avec images AVIF/WebP + LQIP (`public/media/optimized/`).
- **Rate limiting distribué (note production multi-instance) :** l'implémentation actuelle utilise un store en mémoire adapté à un déploiement mono-instance ; pour un déploiement multi-nœuds serverless, brancher Redis/Upstash derrière la même interface `checkRateLimit`.
- **Audits Lighthouse / Playwright Chromium headless :** *Non exécutés dans cet environnement — aucun binaire Chromium/Lighthouse installé dans le sandbox hors-ligne.* Aucun score Lighthouse chiffré n'est donc annoncé sans mesure réelle ; à exécuter en pré-production via `npx lighthouse <URL>` et Playwright.
