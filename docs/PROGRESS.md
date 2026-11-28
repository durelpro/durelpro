# ZAPATA SHOP — SUIVI DE PROGRESSION

**Dernière mise à jour :** 28 novembre 2026  
**Phase actuelle :** Prêt pour Phase 4 — Fiches produits, promotions et favoris  
**Dernière phase validée :** Phase 3 — Gestion des images et vitrine

---

## Historique des phases

- [x] **Phase 0 — Audit et préparation** *(VALIDÉE)*
- [x] **Phase 1 — Fondations, identité et Design System** *(VALIDÉE À 100 %)*
- [x] **Phase 2 — Base de données, authentification et catalogue** *(VALIDÉE)*
- [x] **Phase 3 — Gestion des images et vitrine** *(VALIDÉE À 100 %)*
  - Adaptateurs HTTP REST complets des 5 fournisseurs IA (`src/lib/media/providers.ts` : Gemini/Imagen, OpenAI Images, Replicate, fal.ai, Stability) + repli procédural studio automatique sans blocage, script `scripts/generate-images.ts` enregistrant les 8 visuels illustratifs dans `/articles/generes/` (`isAiGenerated = true`).
  - Module de préparation au détourage (`src/lib/media/cutout.ts` : Remove.bg, Photoroom + évaluation locale `cutoutProfile`) intégré au pipeline `scripts/optimize-images.ts` (déduplication SHA-256 des 10 doublons, préservation intégrale des 10 originaux `/articles/*.jpg`, encodage AVIF + WebP responsives + LQIP).
  - Seed PostgreSQL synchronisé (10 articles réels prioritaires + 8 pièces illustratives isolées via `isDemoData = true`).
  - Vitrine complète : Accueil éditorial priorité photos réelles, **Présentoir Interactif 4 modes** (`InteractiveShowcase` avec animations au scroll `useScroll`/`useTransform`/`whileInView` + dégradation adaptative `useAdaptiveMotion` sur appareils peu puissants / Save-Data / `prefers-reduced-motion`), `ProductCard`, `/catalogue`, `/categories/[slug]` (14 routes SSG bilingues FR/EN), `/collections`, `/nouveautes`, `/tendances`, `/promotions`, ainsi que les pages de contenu essentielles (`/livraison-et-retours`, `/guide-des-tailles`, `/mentions-legales`, `/contact`).
  - Vérifications exécutées : `pnpm media:optimize`, `pnpm typecheck` (0 erreur), `pnpm lint` (0 erreur), `pnpm test` (**8 fichiers, 36/36 tests**), `pnpm build` (**38/38 pages statiques/SSG**).
- [ ] **Phase 4 — Fiches produits, promotions et favoris** *(Prochaine étape)*
- [ ] **Phase 5 — Panier, checkout et paiements**
- [ ] **Phase 6 — Recherche, IA et Bot ZAPATA**
- [ ] **Phase 7 — Administration complète**
- [ ] **Phase 8 — Livraison et suivi**
- [ ] **Phase 9 — Expériences innovantes, fidélité et IA**
- [ ] **Phase 10 — Qualité, performance, accessibilité et sécurité**
- [ ] **Phase 11 — Documentation et déploiement**

---

## Dépendances externes manquantes (non bloquantes en Phase 3)

- Clés API fournisseurs d'images IA (`GEMINI_API_KEY`, `OPENAI_API_KEY`, `REPLICATE_API_TOKEN`, `FAL_KEY`, `STABILITY_API_KEY`) : intégration abstraite et documentée dans `.env.example` ; le générateur utilise des compositions studio SVG procédurales balisées `isAiGenerated = true` en l'absence de clé.
- Paiements live, WhatsApp Business, SMTP, Cloudinary : préparés pour les Phases 4–6.

---

## Prochaine action exacte

Démarrer la **Phase 4 — Fiches produits, promotions et favoris** : page fiche produit complète `/produit/[slug]` (galerie zoomable, sélecteur de couleurs pro mettant à jour images/variantes/tailles/stock par taille, guide des tailles, livraison estimée Cameroun/Afrique/Europe, avis, Q&R, produits similaires, complète le look, favoris persistants PostgreSQL, partage, contact WhatsApp administrable) et moteur de promotions calculé exclusivement côté serveur (codes promo, remises produit/catégorie, dates & limites d'utilisation).
