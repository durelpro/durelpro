# ZAPATA SHOP — ARCHITECTURE TECHNIQUE

**Version :** 2.0 (Phases 0 à 11 validées)  
**Dernière mise à jour :** 28 novembre 2026

---

## 1. Vue d'ensemble

ZAPATA Shop est un monolithe modulaire **Next.js 15 (App Router) + React 19 + TypeScript strict + PostgreSQL / Prisma**, pensé pour des performances élevées sur réseaux mobiles africains tout en garantissant une sécurité et une intégrité financière strictement exécutées côté serveur.

```text
┌─────────────────────────────────────────────────────────────────────────┐
│                       NAVIGATEUR / PWA MOBILE-FIRST                     │
│  Next.js App Router · Tailwind CSS v4 · Framer Motion · Leaflet / OSM   │
│  Service Worker (sw.js) · 3 Thèmes WCAG · i18n FR/EN · XAF / EUR / USD  │
└────────────────────────────────────┬────────────────────────────────────┘
                                     │ HTTPS + CSP + HSTS + CSRF Origin
┌────────────────────────────────────▼────────────────────────────────────┐
│                    EDGE MIDDLEWARE (src/middleware.ts)                  │
│  Auth.js Edge JWT · RBAC /admin /livreur /compte /fidelite · CSRF /api  │
└────────────────────────────────────┬────────────────────────────────────┘
                                     │
┌────────────────────────────────────▼────────────────────────────────────┐
│                COUCHE MÉTIER & API (src/app/api + src/services)         │
│  catalog · product-detail · promotions · wishlist · cart · orders       │
│  payments (abstr.) · shipping · search · zapata-bot · admin · delivery  │
│  realtime (SSE abstr.) · styling · loyalty · rate-limit · Zod           │
└────────────────────────────────────┬────────────────────────────────────┘
                                     │ Prisma ORM (Transactions atomiques)
┌────────────────────────────────────▼────────────────────────────────────┐
│                       DONNÉES & SERVICES EXTERNES                       │
│  PostgreSQL 14+ (26 modèles) · Médias optimisés AVIF/WebP (Cloudinary)  │
│  Orange Money / MTN MoMo / Stripe · Gemini / OpenAI · WhatsApp · OSM    │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Séparation des couches

| Couche | Emplacement | Rôle |
| --- | --- | --- |
| **Routes Pages (SSR/SSG)** | `src/app/**/page.tsx` | Rendu serveur sécurisé, SEO (`robots.ts`, `sitemap.ts`), métadonnées |
| **Routes API REST & SSE** | `src/app/api/**/route.ts` | Validation Zod, contrôle RBAC serveur, rate limiting, codes HTTP stricts |
| **Services métier** | `src/services/*.ts` | Transactions atomiques Prisma, calculs XAF entiers, journalisation `AuditLog` |
| **Validation** | `src/lib/validation/*.ts` | Schémas Zod stricts partagés et typés |
| **Sécurité & Auth** | `src/lib/auth/*`, `src/lib/security/*` | Auth.js v5, RBAC 5 rôles, bcrypt coût 12, CSRF Origin, Rate Limiter |
| **Abstractions externes** | `src/services/payments.ts`, `src/services/realtime.ts`, `src/lib/maps/providers.ts`, `src/lib/media/*` | Découplage total des fournisseurs (paiements, temps réel, cartes, IA, médias) |
| **Composants UI** | `src/components/**` | Kit UI accessible, Vitrine, Produit, Checkout, Bot, Admin, Livreur, Expériences |

---

## 3. Abstractions interchangeables

1. **Paiements (`src/services/payments.ts`)** : registre multi-fournisseurs (`ORANGE_MONEY`, `MTN_MOMO`, `CARD`, `CASH_ON_DELIVERY`, `OTHER`) avec distinction stricte `SANDBOX` vs `PRODUCTION` (blocage explicite si mode `PRODUCTION` sans clés serveur).
2. **Temps réel (`src/services/realtime.ts`)** : interface `RealtimeTransport` implémentée en **SSE** (`/api/realtime/orders/[orderNumber]`), remplaçable sans impact sur les services par WebSocket, Pusher, Ably ou Supabase Realtime.
3. **Cartographie (`src/lib/maps/providers.ts`)** : tuiles **OpenStreetMap** par défaut via Leaflet, extensible vers `carto_dark` ou `mapbox` ; distinction stricte entre hub géographique de référence et coordonnée GPS réelle transmise par le livreur.
4. **IA & Bot (`src/services/zapata-bot.ts`, `src/services/styling.ts`)** : moteur déterministe 100 % ancré PostgreSQL (jamais d'hallucination de prix/stock/commande) + couche optionnelle Gemini / OpenAI configurable dans `StoreSettings`.
5. **Médias (`src/lib/media/providers.ts`, `src/lib/media/cutout.ts`)** : génération & détourage multi-fournisseurs (`gemini`, `openai`, `replicate`, `fal`, `stability`, `removebg`, `photoroom`, `procedural`) + optimisation locale `sharp` vers AVIF/WebP + LQIP.

---

## 4. Matrice RBAC (5 rôles)

- **`OWNER`** : accès complet (catalogue, stocks, commandes, livraisons, promotions, utilisateurs/rôles, paramètres critiques, finances). Protection anti-verrouillage empêchant la suppression/rétrogradation du dernier `OWNER` actif.
- **`MANAGER`** : exploitation quotidienne (catalogue, stocks, commandes, livraisons, promotions, admin).
- **`SUPPORT`** : consultation commandes, modération Q&A, suivi conversations Bot.
- **`COURIER`** : accès strictement restreint au portail `/livreur` et aux seules missions qui lui sont assignées (`courierId === userId`).
- **`CUSTOMER`** : boutique, panier, commandes personnelles, suivi, favoris, fidélité & parrainage.
