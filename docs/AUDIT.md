# ZAPATA SHOP — AUDIT INITIAL (PHASE 0)

**Date :** 28 novembre 2026  
**Workspace :** `/home/durel/Téléchargements/shopp`  
**Statut :** Audit complet exécuté et vérifié sur le système de fichiers local.

---

## 1. État du projet et arborescence actuelle

Le projet démarre sur un espace de travail vierge (aucune application web, aucun `package.json`, aucun dépôt Git initialisé).

```text
/home/durel/Téléchargements/shopp/
├── MASTER_EXECUTION_PROMPT.md    # Cahier des charges & protocole d'exécution V2.0 (29,5 Ko)
└── articles/                     # 20 fichiers JPEG (10 originaux uniques + 10 doublons exacts)
    ├── 1.jpg .. 10.jpg
    └── RobinSharedImage0.jpg .. RobinSharedImage9.jpg
```

---

## 2. Environnement système et outillage vérifié

| Outil / Service | État vérifié | Détail |
| --- | --- | --- |
| **Node.js** | Disponible | `v24.21.0` |
| **npm** | Disponible | `12.0.2` |
| **pnpm** | Disponible | `12.10.1` (`/usr/bin/pnpm`) |
| **Git** | Disponible (non initialisé dans le dossier) | `git version 2.35.1` — aucun `.git` détecté |
| **PostgreSQL CLI** | Client installé, serveur **arrêté** | `psql (PostgreSQL) 14.4` ; `pg_isready` → `/var/run/postgresql:5432 - pas de réponse` |
| **Docker** | Installé | `Docker version 28.5.2` |
| **Python** | Installé | `Python 3.14.7` |
| **Framework existant** | Aucun | À initialiser en Phase 1 (Next.js App Router + TypeScript strict + Tailwind CSS) |
| **Tests existants** | Aucun | À configurer (Vitest + Playwright) |
| **Variables d'environnement** | Aucun fichier `.env*` | Aucune clé API, base de données ou secret configuré |

---

## 3. Audit forensique et visuel du dossier `/articles`

> **Note d'arborescence :** Le cahier des charges mentionne `/article/originaux` et `/article/generes`, tandis que le propriétaire a créé `/articles` à la racine. Conformément aux règles de préservation (Section 1.4 & 6), **aucun fichier original n'a été déplacé ou supprimé**. Les futurs visuels générés ou enrichis seront enregistrés dans `/articles/generes` (et les métadonnées/catalogue isoleront clairement `isAiGenerated = true`).

### 3.1 Doublons détectés par empreinte SHA-256

Sur les **20 fichiers** présents dans `/articles`, **10 sont des doublons strictement identiques octet par octet** :

| Fichier original | Doublon exact | Empreinte SHA-256 (12 car.) | Taille | Dimensions | Orientation |
| --- | --- | --- | --- | --- | --- |
| `1.jpg` | `RobinSharedImage0.jpg` | `5eae0fefa0b3` | 91,7 Ko | 384 × 512 | Portrait |
| `2.jpg` | `RobinSharedImage1.jpg` | `80a7f1d3790d` | 35,9 Ko | 512 × 450 | Paysage |
| `3.jpg` | `RobinSharedImage2.jpg` | `f741d4269fe8` | 56,8 Ko | 512 × 510 | Paysage (quasi carré) |
| `4.jpg` | `RobinSharedImage3.jpg` | `d66b57dbb29f` | 57,1 Ko | 512 × 499 | Paysage (quasi carré) |
| `5.jpg` | `RobinSharedImage4.jpg` | `a127eaf4d362` | 47,9 Ko | 376 × 512 | Portrait |
| `6.jpg` | `RobinSharedImage5.jpg` | `4c1d2d4f7daf` | 31,6 Ko | 384 × 512 | Portrait |
| `7.jpg` | `RobinSharedImage6.jpg` | `3bef79010e81` | 56,7 Ko | 512 × 495 | Paysage (quasi carré) |
| `8.jpg` | `RobinSharedImage7.jpg` | `8d393eedc2bc` | 67,6 Ko | 512 × 371 | Paysage |
| `9.jpg` | `RobinSharedImage8.jpg` | `3377abf98242` | 70,4 Ko | 384 × 512 | Portrait |
| `10.jpg` | `RobinSharedImage9.jpg` | `5b28ec51af0c` | 60,3 Ko | 384 × 512 | Portrait |

### 3.2 Identification authentique des 10 articles uniques

Chaque photo a été inspectée visuellement et recoupée afin de déterminer les **vrais noms de modèles** (les noms de fichiers actuels `1.jpg`–`10.jpg` et `RobinSharedImage*` étant génériques) :

| Fichier | Nom commercial identifié | Catégorie | Couleurs visibles | Observations qualité & commerciales |
| --- | --- | --- | --- | --- |
| `1.jpg` | **Nike V5 RNR** *(ou série Nike V2K Run — à confirmer sur étiquette)* | Baskets / Running Y2K | Vert Sapin, Blanc/Rouge/Bleu Royal, Mauve | Photo de groupe (5 paires / 3 coloris) en extérieur sur gazon. Excellente pour présenter une collection multi-coloris, moins adaptée comme photo principale d'une seule variante. |
| `2.jpg` | **Supreme × Nike Air Max Dn « Black »** | Baskets / Streetwear Premium | Noir / Détails vert sapin (lacets bonus) | Photo studio propre sur boîte noire Supreme. Très exploitable. |
| `3.jpg` | **Nike Air Max Dn « All White / Pure Platinum »** | Baskets / Streetwear | Blanc pur / Gris argent | **Problème :** capture d'écran avec badge carrousel `2/2` en haut à droite. À recadrer légèrement ou remplacer par une photo originale. |
| `4.jpg` | **Nike Air Max Dn « Midnight Navy / Wolf Grey »** | Baskets / Streetwear | Bleu marine / Gris loup / Noir | **Problème :** capture d'écran avec badge `2/5` en haut à droite. |
| `5.jpg` | **NUMERIŚ Atelier « Acrylic Black »** | Baskets / Mode Urbaine Luxe | Noir / Surpiqûres blanches | Photo portée sur tapis gris. Identification lisible directement sur la languette (« NUMERIŚ »). |
| `6.jpg` | **J.M. Weston Mocassin 180 Bi-matière Cuir & Veau Velours** | Chaussures / Formalwear Luxe | Bleu Marine et Noir (2 paires) | Excellente photo studio sur présentoir acrylique. Marquage doré « J.M. WESTON PARIS » visible. |
| `7.jpg` | **Travis Scott × Air Jordan 1 Retro Low OG « Canary »** | Baskets / Édition Collector | Jaune Canari / Blanc / Bleu Royal / Gomme | **Alerte critique :** contient le logo/sticker d'une boutique tierce (« Barrio Shop ») et un badge `3/10`. Ne pas utiliser telle quelle en production commerciale sans remplacement/nettoyage autorisé. |
| `8.jpg` | **Kobe Bryant × Nike Air Force 1 Low Protro « Soft Yellow »** *(HV9408-700)* | Baskets / Collector | Jaune Pâle / Violet Dusty Amethyst | Photo sur boîte Kobe blanche avec lacets supplémentaires visibles. |
| `9.jpg` | **ASICS GEL-Kayano 14 « Pink Glo / Metallic Silver »** *(1201A019-700)* | Baskets / Running Lifestyle | Rose Fuchsia / Argent Métallisé / Noir | Photo prise à la main en boutique (arrière-plan encombré). Authentique, mais gagnerait à être associée à une vue studio propre. |
| `10.jpg` | **adidas Running « Shadow Navy / Cloud White »** *(gamme Questar 3 / Duramo SL — référence exacte à confirmer)* | Baskets / Sportswear | Bleu Marine / Blanc | Prise devant un rideau métallique avec attache plastique blanche sur le lacet. |

### 3.3 Diagnostic technique des images

- **Résolution limitée :** Toutes les images plafonnent à **512 px** sur leur plus grand côté (`376×512` à `512×510`). Sur écrans haute densité (Retina 2x/3x) ou grands héros plein écran, un agrandissement naïf provoquerait du flou.
  - **Stratégie :** Encadrement éditorial maîtrisé, conteneurs proportionnés (`aspect-[4/5]` et `aspect-square`), conversion WebP/AVIF + génération LQIP en Phase 3, et conservation intacte des originaux.
- **Couverture catalogue actuelle :** Les 10 photos couvrent uniquement la catégorie **Chaussures** (9 baskets + 1 mocassin de luxe). Aucune photo réelle n'existe encore pour les vêtements (hommes, femmes, enfants, tenues traditionnelles modernes), parfums, montres, bijoux et accessoires.
  - **Stratégie :** En Phase 3, enrichir `/articles/generes` avec des visuels illustratifs clairement balisés `isAiGenerated = true` (« Visuel illustratif ») pour les catégories manquantes, tout en donnant **priorité absolue** aux vraies photos du propriétaire.

---

## 4. Fonctionnalités existantes vs manquantes

| Domaine | Existant | Manquant (à construire) |
| --- | --- | --- |
| **Architecture Next.js / TS / Tailwind** | Aucun | Scaffold complet, TypeScript strict, Tailwind CSS, linting, tests |
| **Identité visuelle & Design System** | Cahier des charges « L'Or dans la Nuit » | 3 concepts de logo + logo final + variantes + animation + `/docs/design-system.md` + thèmes clair/sombre/promo |
| **i18n & Devises** | Aucun | Structure FR/EN, formatage XAF sans décimales, EUR/USD administrables |
| **PWA** | Aucun | `manifest.webmanifest`, Service Worker, icônes, offline |
| **Base de données & Auth** | Aucun (PostgreSQL arrêté) | Schéma Prisma complet, migrations, Auth.js + RBAC (5 rôles) |
| **Catalogue & Vitrine** | 10 photos brutes (chaussures) | Pipeline d'images, vitrine éditoriale, présentoir interactif, fiches produits & variantes couleurs/tailles |
| **Panier, Checkout & Paiements** | Aucun | Panier persistant, checkout 7 étapes, Mobile Money / Orange / MTN / CB / COD administrables |
| **Recherche, IA & Bot ZAPATA** | Aucun | Recherche multi-critères, bot catalogue réel, escalade WhatsApp |
| **Administration & Livraison** | Aucun | Back-office complet CRUD/RBAC, suivi de livraison + carte Leaflet/OSM |
| **Innovation & Fidélité** | Aucun | Outfit Builder, Styliste IA, Tinder du style, Fidélité & Parrainage |
| **Qualité, Sécurité & Déploiement** | Aucun | Audits WCAG 2.2 AA, sécurité, Lighthouse, documentation complète |

---

## 5. Risques de sécurité et d'exécution identifiés (synthèse)

1. **Absence de dépôt Git :** Aucun historique ni filet de sauvegarde — initialisation Git recommandée avant les modifications applicatives.
2. **Droits & artefacts visuels :** Présence d'un logo de boutique tierce (« Barrio Shop » sur `7.jpg`) et de badges Instagram (`3.jpg`, `4.jpg`).
3. **Dépendances externes non configurées :** PostgreSQL non démarré ; aucune clé API (IA, paiements Mobile Money/Stripe, Cloudinary, WhatsApp Business) fournie à ce stade → ces intégrations seront architecturées proprement derrière des abstractions sécurisées et marquées `BLOQUÉ` pour la vérification live tant que les identifiants manquent.
4. **Contraintes réseau Cameroun :** Connexions mobiles parfois lentes et coûteuses → budget JS/CSS strict, polices optimisées, images WebP/AVIF, animations allégées (`prefers-reduced-motion` + détection matérielle).

Voir `/docs/risks.md` pour l'analyse détaillée et les plans de mitigation.
