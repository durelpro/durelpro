# ZAPATA SHOP — SUIVI DE PROGRESSION

**Dernière mise à jour :** 28 novembre 2026  
**Phase actuelle :** Prêt pour Phase 8 — Livraison et suivi  
**Dernière phase validée :** Phase 7 — Administration complète

---

## Historique des phases

- [x] **Phase 0 — Audit et préparation** *(VALIDÉE)*
- [x] **Phase 1 — Fondations, identité et Design System** *(VALIDÉE À 100 %)*
- [x] **Phase 2 — Base de données, authentification et catalogue** *(VALIDÉE)*
- [x] **Phase 3 — Gestion des images et vitrine** *(VALIDÉE À 100 %)*
- [x] **Phase 4 — Fiches produits, promotions et favoris** *(VALIDÉE À 100 %)*
  - Finitions 100 % appliquées : réinitialisation auto du code promo lors d'un changement de variante/prix, tableau prêt-à-porter + chaussures dans la modale Guide des tailles, et affichage détaillé de la portée/expiration/utilisations restantes sur `/promotions`.
- [x] **Phase 5 — Panier, checkout et paiements** *(VALIDÉE À 100 %)*
  - Panier persistant PostgreSQL (`src/services/cart.ts`, `/api/cart`, `/panier`, cookie invité `HttpOnly`/`SameSite=Lax` + compte utilisateur + fusion automatique du panier invité à la connexion `mergeGuestCartIntoUserCart`, bouton « Ajouter au panier » sur `/produit/[slug]`), vérification stricte du stock réel et calcul des totaux/remises (y compris promotions automatiques sans code promo)/livraison exclusivement côté serveur.
  - Parcours Checkout complet en **7 étapes** (`/checkout` : Client → Adresse Cameroun/Afrique/Europe → Livraison → Paiement administrable → Récapitulatif → Confirmation → Création atomique de commande).
  - Architecture paiements administrable (`src/services/payments.ts`, `/api/payments/methods` protégé RBAC `settings:manage`) : Orange Money, MTN MoMo, Carte bancaire (zéro stockage de carte), Paiement à la livraison, Autre ; distinction stricte et transparente `SANDBOX` vs `PRODUCTION` (blocage explicite en `PRODUCTION` si clés absentes — aucun paiement fictif présenté comme réel).
  - Gestion des commandes (`src/services/orders.ts`, `/api/orders`, `/api/orders/[orderNumber]`, `/commandes/[orderNumber]`, historique réel dans `/compte`) : numéro unique `ZPT-YYYYMMDD-XXXXXX`, historique d'événements, facture HTML imprimable (`/invoice`), annulation sécurisée (`/cancel`) avec restitution atomique du stock.
  - Webhooks paiements sécurisés (`/api/webhooks/payments/[provider]`) : vérification signature HMAC-SHA256 en temps constant (`timingSafeEqual`) + idempotence.
- [x] **Phase 6 — Recherche, IA et Bot ZAPATA** *(VALIDÉE)*
  - Moteur de recherche multi-critères PostgreSQL (`src/services/search.ts`, `/api/search`, `/recherche`) : recherche textuelle, catégorie, couleur, taille, budget XAF min/max, disponibilité en stock, filtre photos réelles uniquement, tri (pertinence, prix, nouveautés, note).
  - Recherche par image réelle (`/api/search/image`, `sharp` côté serveur) : extraction de la couleur dominante RGB + appariement perceptuel avec les variantes réelles du catalogue (JPEG/PNG/WebP/AVIF ≤ 5 Mo).
  - Recherche vocale sur `/recherche` via Web Speech API lorsque supportée par le navigateur (`Permissions-Policy: microphone=(self)`).
  - Bot conversationnel ZAPATA (`src/services/zapata-bot.ts`, `/api/bot/chat`, widget flottant global `ZapataBotWidget.tsx` dans `layout.tsx`) : connecté 100 % aux vraies données PostgreSQL (produits, tailles/stocks par variante, promotions actives, zones/frais de livraison, suivi de commande `ZPT-...`, demandes sur-mesure/commandes spéciales, propositions de tenues, persistance `Conversation`/`Message`), zéro invention de prix/stock/statut, et couche IA générative optionnelle (`GEMINI_API_KEY` / `OPENAI_API_KEY`) avec repli déterministe fiable.
  - Escalade WhatsApp contextuelle et respectueuse de la vie privée (résumé préparé sans fuite de données personnelles non consenties, numéro administrable via `StoreSettings.whatsappNumber`).
- [x] **Phase 7 — Administration complète** *(VALIDÉE)*
  - Console d'administration RBAC complète (`/admin`, `src/services/admin.ts`, `src/lib/validation/phase7.ts`, 23 routes `/api/admin/*`, `AdminWorkspace` + `AdminCatalogSection` + `AdminOrdersFinanceSection` + `AdminPeopleGovernanceSection`, lien direct depuis `/compte`).
  - Modules 100 % connectés PostgreSQL : Tableau de bord KPI réels & alertes stock faible, CRUD Produits (avec archivage sûr si historique commande), Variantes & Prix XAF, Stocks atomiques, Images produit (`isAiGenerated`), Catégories, Commandes & changements de statut avec notification client, Paiements, Livraisons & attribution livreurs `COURIER`, Promotions, Clients/Utilisateurs & matrice des 5 rôles RBAC (protection dernier `OWNER`), Modération Avis & Réponses Q&A, Conversations Bot & Notifications, Rapports commerciaux + export CSV anti-injection de formules, Journal d'audit (`AuditLog`), et Paramètres Boutique / Devises / IA / WhatsApp / Paiements (diagnostic réel des clés env sans exposer aucun secret).
  - Sécurité serveur stricte : chaque route `/api/admin/*` valide `requirePermission(...)` côté serveur, valide ses payloads via Zod et journalise toute action sensible dans `AuditLog`.
  - Vérifications exécutées : `pnpm test` (**17 fichiers, 59/59 tests** incluant intégration PostgreSQL CRUD + audit + garde-fou dernier `OWNER`), `pnpm typecheck` (0 erreur), `pnpm lint` (0 erreur), `pnpm build` (**61/61 pages**, 15,4 s).
- [ ] **Phase 8 — Livraison et suivi** *(Prochaine étape)*
- [ ] **Phase 9 — Expériences innovantes, fidélité et IA**
- [ ] **Phase 10 — Qualité, performance, accessibilité et sécurité**
- [ ] **Phase 11 — Documentation et déploiement**

---

## Dépendances externes manquantes (non bloquantes en Sandbox/déterministe, requises pour Production live)

- Clés API paiements live : `ORANGE_MONEY_MERCHANT_KEY`, `MTN_MOMO_API_KEY`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `PAYMENT_WEBHOOK_SECRET`.
- Clé IA live pour enrichissement rédactionnel du Bot ZAPATA : `GEMINI_API_KEY` ou `OPENAI_API_KEY` (le bot fonctionne déjà en mode déterministe ancré PostgreSQL sans clé).
- Numéro WhatsApp officiel configuré en base (`StoreSettings.whatsappNumber`) ou via `NEXT_PUBLIC_WHATSAPP_NUMBER`.

---

## Prochaine action exacte

Démarrer la **Phase 8 — Livraison et suivi** : suivi client détaillé étape par étape, espace dédié livreur (`/livreur` protégé `COURIER`), carte interactive Leaflet + OpenStreetMap (zones de livraison Cameroun, position GPS uniquement si réellement transmise — jamais simulée), confirmation de livraison, signalement d'incident et abstraction temps réel (SSE/WebSocket/Pusher/Ably).
