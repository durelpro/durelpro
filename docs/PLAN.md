# ZAPATA SHOP — PLAN DIRECTEUR & ARCHITECTURE

**Version :** 1.0 (issu de la Phase 0)  
**Dernière mise à jour :** 28 novembre 2026

---

## 1. Architecture cible

ZAPATA Shop est conçu comme un monolithe modulaire **Next.js (App Router) + TypeScript strict**, optimisé mobile-first pour le marché camerounais, africain et européen.

```text
┌──────────────────────────────────────────────────────────────────────┐
│                         CLIENT (Mobile-First PWA)                    │
│  Next.js App Router · React · Tailwind CSS · Framer Motion · GSAP   │
│  Zustand (UI/Panier local) · Service Worker · i18n (FR/EN) · XAF    │
└───────────────────────────────┬──────────────────────────────────────┘
                                │ HTTPS / RSC / Server Actions / API
┌───────────────────────────────▼──────────────────────────────────────┐
│                      COUCHE APPLICATION (Next.js)                    │
│  src/lib/auth (Auth.js + RBAC)  │  src/lib/validation (Zod)         │
│  src/services/catalog           │  src/services/cart-orders         │
│  src/services/payments (abstr.) │  src/services/ai-bot (abstr.)     │
│  src/services/realtime (abstr.) │  src/services/delivery (Leaflet)  │
└───────────────────────────────┬──────────────────────────────────────┘
                                │ Prisma ORM (Transactions strictes)
┌───────────────────────────────▼──────────────────────────────────────┐
│                   DONNÉES & STOCKAGE & EXTERNES                      │
│  PostgreSQL · Stockage médias (local optimisé / Cloudinary abstr.)  │
│  Paiements (Orange Money, MTN MoMo, Stripe, COD) · WhatsApp · IA    │
└──────────────────────────────────────────────────────────────────────┘
```

### Principes architecturaux clés

1. **Sécurité serveur d'abord :** Prix, promotions, stocks, fidélité et permissions RBAC sont **toujours** calculés et vérifiés côté serveur.
2. **Abstractions propres :** Paiements, fournisseurs IA (génération d'images & bot), temps réel (SSE/WebSocket/Pusher/Ably), cartographie et stockage médias passent derrière des interfaces TypeScript strictes.
3. **Performance Afrique / Mobile-First :** Chargement progressif, zéro dépendance lourde dans le bundle initial, polices locales/optimisées, dégradation gracieuse des animations 3D/scroll sur appareils modestes.
4. **Honnêteté commerciale :** Priorité absolue aux vraies photos dans `/articles`, étiquetage explicite `isAiGenerated = true` (« Visuel illustratif ») pour les visuels générés dans `/articles/generes`.

### Conventions de code

- **TypeScript strict :** `strict: true`, `noUncheckedIndexedAccess: true`, `noImplicitOverride: true`, interdiction de `any` non justifié.
- **Nommage :** Composants React en `PascalCase`, hooks/utilitaires/services en `camelCase`, constantes en `SCREAMING_SNAKE_CASE`, routes App Router en `kebab-case` français cohérent (`/catalogue`, `/a-propos`, `/design-system`).
- **Séparation des responsabilités :** UI pure dans `src/components/ui/`, domaine métier dans `src/services/`, accès DB dans `src/lib/db/`, schémas Zod dans `src/lib/validation/`.
- **Qualité obligatoire :** Chaque livraison passe `pnpm typecheck`, `pnpm lint`, `pnpm test` et `pnpm build`.

---

## 2. Arborescence cible du projet

```text
/home/durel/Téléchargements/shopp/
├── MASTER_EXECUTION_PROMPT.md
├── articles/                         # Photos originales préservées + sous-dossier generes/
│   ├── 1.jpg .. 10.jpg               # Originaux propriétaires (non modifiés)
│   └── generes/                      # Futurs visuels enrichis (Phase 3+)
├── docs/
│   ├── AUDIT.md
│   ├── PLAN.md
│   ├── PROGRESS.md
│   ├── risks.md
│   ├── design-system.md              # Phase 1
│   ├── architecture.md               # Phase 11
│   ├── database.md                   # Phase 2 / 11
│   ├── security.md                   # Phase 10 / 11
│   ├── deployment.md                 # Phase 11
│   └── ENVIRONMENT.md                # Phase 2 / 11
├── prisma/                           # Phase 2 (schema.prisma, migrations, seed)
├── public/
│   ├── manifest.webmanifest          # PWA Manifest (Phase 1)
│   ├── sw.js                         # Service Worker (Phase 1)
│   ├── favicon.svg                   # Favicon vectoriel (Phase 1)
│   ├── icons/                        # Icônes PWA & Apple Touch (Phase 1)
│   └── brand/                        # Variantes SVG du logo ZAPATA (Phase 1)
├── scripts/
│   └── generate-images.ts            # Phase 3
├── src/
│   ├── app/
│   │   ├── layout.tsx                # Layout racine, thèmes, métadonnées, PWA
│   │   ├── globals.css               # Design tokens « L'Or dans la Nuit »
│   │   ├── page.tsx                  # Page d'accueil fondationnelle
│   │   ├── loading.tsx               # État de chargement global
│   │   ├── error.tsx                 # État d'erreur global
│   │   ├── not-found.tsx             # Page 404
│   │   ├── offline/page.tsx          # Page hors-ligne PWA
│   │   ├── catalogue/page.tsx        # Base catalogue (Phase 1 → enrichie Phase 3)
│   │   ├── a-propos/page.tsx         # Page Maison ZAPATA (Phase 1)
│   │   ├── design-system/page.tsx    # Vitrine interactive du design system & logos
│   │   └── (modules Phase 2-9 : auth, produit, panier, checkout, admin, etc.)
│   ├── components/
│   │   ├── brand/                    # ZapataLogo, ZapataMonogram, LogoLoader
│   │   ├── layout/                   # Header, Footer, ThemeToggle, LocaleSwitcher, CurrencySwitcher
│   │   ├── pwa/                      # ServiceWorkerRegistrar
│   │   └── ui/                       # Button, Badge, Card, Input, Modal, Toast, PriceDisplay, ColorSwatch, Skeleton, Avatar
│   ├── config/
│   │   ├── site.ts                   # Configuration marque, marchés, devises
│   │   └── navigation.ts             # Routes et menus
│   ├── lib/
│   │   ├── cn.ts                     # Utilitaire classes Tailwind
│   │   ├── currency.ts               # Formatage XAF (sans décimales), EUR, USD
│   │   ├── i18n/                     # Dictionnaires FR (principal) & EN (prêt)
│   │   └── theme.ts                  # Gestion thèmes sombre / clair / promotions
│   └── types/                        # Types partagés stricts
├── tests/                            # Tests unitaires Vitest + E2E Playwright
├── next.config.ts
├── tsconfig.json
├── vitest.config.ts
└── package.json
```

---

## 3. Feuille de route des phases

| Phase | Intitulé | Dépendances clés | Statut |
| --- | --- | --- | --- |
| **Phase 0** | Audit et préparation | Aucune | Validée |
| **Phase 1** | Fondations, identité et Design System | Phase 0 validée | Validée |
| **Phase 2** | Base de données, Auth.js & Catalogue | PostgreSQL actif + Prisma | Validée |
| **Phase 3** | Gestion des images (`/articles` + `/articles/generes`) & Vitrine interactive | Phase 1 & 2 | Validée |
| **Phase 4** | Fiches produits, sélecteur couleurs, promotions & favoris | Phase 2 & 3 | Validée |
| **Phase 5** | Panier, Checkout & Paiements administrables | Phase 2 & 4 (+ clés fournisseurs pour live) | Validée (100 %) |
| **Phase 6** | Recherche avancée, IA & Bot ZAPATA + WhatsApp | Phase 2 & 4 (+ clé IA & n° WhatsApp pour live) | Validée |
| **Phase 7** | Administration complète & RBAC | Phase 2–6 | Validée (100 %) |
| **Phase 8** | Livraison, suivi & carte Leaflet/OSM | Phase 5 & 7 | Validée |
| **Phase 9** | Outfit Builder, Styliste IA, Tinder du style, Fidélité & Parrainage | Phase 4–6 | Validée (100 %) |
| **Phase 10** | Qualité, Performance, Accessibilité WCAG 2.2 AA & Sécurité | Phases 1–9 | Validée |
| **Phase 11** | Documentation finale & Préparation déploiement | Phase 10 | Prochaine étape |

---

## 4. Plan détaillé d'exécution — Phase 1 (Fondations, Identité & Design System)

### Objectif
Établir les fondations techniques strictes (Next.js App Router, TypeScript strict, Tailwind CSS, Vitest), concevoir et documenter l'identité visuelle **« L'Or dans la Nuit »** (3 concepts originaux de logo, choix argumenté, implémentation et variantes), construire la bibliothèque de composants UI accessibles, la gestion des thèmes (sombre/clair/promotions), l'i18n FR/EN, le formatage monétaire XAF/EUR/USD et la configuration PWA complète.

### Dépendances à installer en Phase 1
- Production : `next`, `react`, `react-dom`, `lucide-react`, `clsx`, `tailwind-merge`, `framer-motion`
- Développement : `typescript`, `@types/node`, `@types/react`, `@types/react-dom`, `tailwindcss`, `@tailwindcss/postcss`, `eslint`, `eslint-config-next`, `vitest`, `@vitejs/plugin-react`, `@testing-library/react`, `@testing-library/jest-dom`, `jsdom`

*(Les bibliothèques lourdes des phases suivantes — Prisma, Auth.js, GSAP/Lenis, Three.js, Leaflet, Playwright — seront ajoutées au moment de leur phase respective pour éviter les dépendances inutiles en Phase 1.)*

### Fichiers à créer en Phase 1
- Configuration : `package.json`, `tsconfig.json`, `next.config.ts`, `postcss.config.mjs`, `eslint.config.mjs`, `vitest.config.ts`, `.gitignore`
- Documentation : `/docs/design-system.md` (incluant les 3 concepts de logo et la spécification complète)
- Assets marque & PWA : `public/manifest.webmanifest`, `public/sw.js`, `public/favicon.svg`, `public/icons/icon-192.svg`, `public/icons/icon-512.svg`, `public/brand/zapata-logo-*.svg`
- Core lib : `src/lib/cn.ts`, `src/lib/currency.ts`, `src/lib/i18n/{types,fr,en,index}.ts`, `src/lib/theme.ts`, `src/config/site.ts`
- Composants marque & UI : `ZapataLogo`, `ZapataMonogram`, `Button`, `Badge`, `Card`, `Input`, `Modal`, `Toast` (+ provider), `PriceDisplay`, `ColorSwatch`, `Avatar`, `Loader`, `Skeleton`
- Layout & PWA : `Header`, `Footer`, `ThemeProvider`, `LocaleCurrencyProvider`, `ServiceWorkerRegistrar`
- Pages de base : `/`, `/catalogue`, `/a-propos`, `/design-system`, `/offline`, `loading.tsx`, `error.tsx`, `not-found.tsx`
- Tests : `tests/unit/currency.test.ts`, `tests/unit/i18n.test.ts`, `tests/unit/ui-components.test.tsx`

### Critères de validation Phase 1
1. `/docs/design-system.md` complet (palette, tokens, typographie, composants, 3 concepts de logo, WCAG 2.2 AA).
2. Logo final + monogramme + variantes (noir, blanc, doré, monochrome) + favicon + icônes PWA + animation légère intégrés.
3. Composants de base fonctionnels, accessibles au clavier et sans aucun composant factice ou lien mort.
4. Thèmes sombre (par défaut « L'Or dans la Nuit »), clair et promotions fonctionnels avec persistance.
5. i18n FR/EN et devises XAF (sans décimales) / EUR / USD fonctionnels et testés.
6. Configuration PWA (`manifest.webmanifest`, `sw.js`, page `/offline`, enregistrement SW) valide.
7. Vérification réelle : `tsc --noEmit`, `vitest run`, `next build` réussis sans erreur.
