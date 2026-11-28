# ZAPATA SHOP — REGISTRE DES RISQUES

**Date d'ouverture :** 28 novembre 2026  
**Dernière mise à jour :** Phase 11 (clôture technique)

| ID | Catégorie | Risque identifié | Statut actuel | Résolution / Action restante avant mise en ligne |
| --- | --- | --- | --- | --- |
| **R-01** | Visuels / Juridique | `articles/7.jpg` contient un sticker tiers (« Barrio Shop ») et `3/10`. | **Atténué (action propriétaire)** | Signalé par `qualityAlert` en base et maintenu en `DRAFT` ; à remplacer par une photo propre depuis `/admin` avant publication. |
| **R-02** | Qualité visuelle | Résolution max 512 px des 10 photos originales. | **Atténué** | Pipeline AVIF/WebP + LQIP (`public/media/optimized/`) ; remplacer par des clichés HD lorsque disponibles. |
| **R-03** | Catalogue | 10 photos originales limitées aux chaussures. | **Résolu honnêtement** | 8 visuels illustratifs générés dans `/articles/generes/` strictement balisés `isAiGenerated = true` (« Visuel illustratif »). |
| **R-04** | Données produit | Prix XAF et stocks réels des 10 articles d'origine à confirmer. | **Atténué (action propriétaire)** | Édition complète disponible dans `/admin` (produits, variantes, prix XAF, stocks atomiques). |
| **R-05** | Doublons médias | 10 doublons SHA-256 (`RobinSharedImage0.jpg`–`9.jpg`). | **Résolu** | Déduplication SHA-256 active dans `scripts/optimize-images.ts` ; originaux préservés. |
| **R-06** | Infrastructure | PostgreSQL arrêté et absence de Git en Phase 0. | **Résolu** | PostgreSQL local rootless opérationnel (`scripts/with-local-pg.sh`), 3 migrations Prisma, dépôt Git synchronisé sur `github.com/durelpro/durelpro`. |
| **R-07** | Dépendances externes | Clés API live (Orange Money, MTN MoMo, Stripe, Gemini/OpenAI, WhatsApp) non fournies. | **Prérequis Production** | Abstractions + mode `SANDBOX` transparent + `.env.example` + `docs/ENVIRONMENT.md` prêts ; blocage automatique en mode `PRODUCTION` si clés absentes. |
| **R-08** | Performance Cameroun | Connexions mobiles instables / appareils modestes. | **Atténué** | Bundle JS partagé `102 kB`, images AVIF/WebP + LQIP, PWA `sw.js` + `/offline`, `useAdaptiveMotion`, import dynamique Leaflet. |
| **R-09** | Sécurité e-commerce | Manipulation client prix/promos/points/RBAC/CSRF. | **Résolu & Vérifié** | Calculs 100 % serveur, idempotence `referenceKey`, RBAC serveur sur 100 % de `/api/admin/*`, CSRF Origin/Host, CSP/HSTS, rate limiting `429`, tests sécurité + E2E HTTP réel. |
| **R-10** | Audits navigateur headless | Lighthouse & Playwright Chromium non exécutables dans le sandbox hors-ligne. | **Action Pré-production** | Documenté explicitement dans `docs/security.md` ; exécuter Lighthouse et Playwright en pré-production sur instance staging. |
