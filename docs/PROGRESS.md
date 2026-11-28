# ZAPATA SHOP — SUIVI DE PROGRESSION

**Dernière mise à jour :** 28 novembre 2026  
**Phase actuelle :** Prêt pour Phase 10 — Qualité, performance, accessibilité et sécurité  
**Dernière phase validée :** Phase 9 — Expériences innovantes, fidélité et IA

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
- [x] **Phase 7 — Administration complète** *(VALIDÉE À 100 %)*
  - Console d'administration RBAC complète (`/admin`, `src/services/admin.ts`, `src/lib/validation/phase7.ts`, 23 routes `/api/admin/*`, `AdminWorkspace` + `AdminCatalogSection` + `AdminOrdersFinanceSection` + `AdminPeopleGovernanceSection`, lien direct depuis `/compte`).
  - Finitions 100 % appliquées : formulaire d'édition inline produit (nom, marque, description, catégorie, prix de base / prix barré), édition inline catégorie (FR/EN), filtre par statut dans les commandes, et configuration persistante en base (`StoreSettings.shippingConfig`, migration `20261128140803_add_shipping_config_phase7`) des moyens, tarifs XAF et seuils de gratuité de livraison appliqués côté serveur au checkout.
- [x] **Phase 8 — Livraison et suivi** *(VALIDÉE)*
  - Portail dédié livreur (`/livreur`, `CourierPortalClient.tsx`, `/api/courier/deliveries`, `/api/courier/deliveries/[id]`) : isolation stricte côté serveur des missions assignées au livreur `COURIER`, changements de statut (`PICKED_UP`, `IN_TRANSIT`, `DELIVERED`, `INCIDENT`), confirmation de réception, signalement d'incident, notifications client cohérentes et journalisation `AuditLog`.
  - Suivi client complet (`/suivi`, `/commandes/[orderNumber]`, `OrderTrackingView.tsx`, `/api/tracking/[orderNumber]`, `/api/orders/[orderNumber]/confirm-receipt`) : timeline des 7 statuts officiels (`RECEIVED`, `PAYMENT_CONFIRMED`, `PREPARING`, `SHIPPED`, `OUT_FOR_DELIVERY`, `DELIVERED`, `CANCELLED`), événements réels uniquement, et confirmation de réception par le client propriétaire.
  - Carte interactive **Leaflet + OpenStreetMap** (`DeliveryLeafletMap.tsx`, abstraction multi-fournisseurs `src/lib/maps/providers.ts` prête pour Carto/Mapbox) avec **distinction honnête GPS** : marqueur GPS en direct uniquement si transmis volontairement par le livreur (`hasLiveGps === true`), sinon zone de référence Cameroun/Europe avec mention transparente (zéro GPS simulé).
  - Temps réel interchangeable (`src/services/realtime.ts`, flux SSE `/api/realtime/orders/[orderNumber]`) synchronisant instantanément les mises à jour admin/livreur/client.
  - Vérifications exécutées : `pnpm test` (**19 fichiers, 64/64 tests** incluant intégration PostgreSQL isolation livreur/GPS/incidents/confirmation), `pnpm typecheck` (0 erreur), `pnpm lint` (0 erreur), `pnpm build` (**62/62 pages**, 39,0 s).
- [x] **Phase 9 — Expériences innovantes, fidélité et IA** *(VALIDÉE)*
  - **Outfit Builder** (`/tenues`, `OutfitBuilderClient.tsx`, `/api/experiences/outfits`, `src/services/styling.ts`) : composition complète sur 6 emplacements (`Haut`, `Bas`, `Chaussures`, `Accessoires`, `Parfums`, `Bijoux`), glisser-déposer + sélection rapide, aperçu de tenue, total exact XAF, vérification des stocks réels, sauvegarde favoris, partage WhatsApp, suggestion IA et ajout global au panier.
  - **Styliste IA** (`/styliste-ia`, `AiStylistClient.tsx`, `/api/experiences/stylist`) : comprend occasion, style, palette, budget max XAF et pointure/taille, propose des tenues composées exclusivement de pièces disponibles en stock avec prix exacts et explication transparente ; respecte le fournisseur IA configuré dans `StoreSettings`.
  - **Tinder du style** (`/style-swipe`, `StyleSwipeClient.tsx`, `/api/experiences/swipe`) : deck interactif par swipe Framer Motion (Passer / J'aime), enregistrement direct en favoris PostgreSQL, détection en direct des préférences et recommandations sur-mesure issues du stock réel.
  - **Fidélité & Parrainage anti-abus** (`/fidelite`, `LoyaltyReferralClient.tsx`, `src/services/loyalty.ts`, `/api/loyalty`, `/api/loyalty/redeem`, `/api/loyalty/birthday`, `/api/referrals/apply`) : points par achat confirmé calculés serveur avec idempotence stricte (`referenceKey` unique empêchant toute double récompense), niveaux Bronze / Argent / Or, accès anticipé, cadeau anniversaire annuel, échange atomique de points contre vrai code promo XAF usage unique, code/lien parrain unique, partage WhatsApp, interdiction d'auto-parrainage et validation parrain/filleul au 1er achat confirmé.
  - Vérifications exécutées : `pnpm test` (**21 fichiers, 68/68 tests** incluant intégration PostgreSQL complète styling + fidélité idempotente + parrainage anti-abus), `pnpm typecheck` (0 erreur), `pnpm lint` (0 erreur), `pnpm build` (**70/70 pages**, 17,1 s).
- [ ] **Phase 10 — Qualité, performance, accessibilité et sécurité** *(Prochaine étape)*
- [ ] **Phase 11 — Documentation et déploiement**

---

## Dépendances externes manquantes (non bloquantes en Sandbox/déterministe, requises pour Production live)

- Clés API paiements live : `ORANGE_MONEY_MERCHANT_KEY`, `MTN_MOMO_API_KEY`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `PAYMENT_WEBHOOK_SECRET`.
- Clé IA live pour enrichissement rédactionnel du Bot ZAPATA / Styliste IA : `GEMINI_API_KEY` ou `OPENAI_API_KEY` (les deux fonctionnent déjà en mode déterministe ancré PostgreSQL sans clé).
- Numéro WhatsApp officiel configuré en base (`StoreSettings.whatsappNumber`) ou via `NEXT_PUBLIC_WHATSAPP_NUMBER`.

---

## Prochaine action exacte

Démarrer la **Phase 10 — Qualité, performance, accessibilité WCAG 2.2 AA et sécurité** : audit sécurité applicative (en-têtes CSP/HSTS/XSS/CSRF/rate-limiting), audit accessibilité WCAG 2.2 AA, revue performance bundles/images/mobile, suite complète de tests fonctionnels/E2E et rapport d'audit `/docs/security.md`.
