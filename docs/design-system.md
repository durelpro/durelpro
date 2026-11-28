# ZAPATA SHOP — DESIGN SYSTEM « L'OR DANS LA NUIT »

**Version :** 1.0  
**Dernière mise à jour :** 28 novembre 2026  
**Conformité cible :** WCAG 2.2 AA · Mobile-First · Performance Afrique & Europe

---

## 1. Direction Artistique : « L'Or dans la Nuit »

ZAPATA Shop incarne une maison de mode premium ancrée au Cameroun et ouverte sur l'Afrique et l'Europe. Son esthétique repose sur la tension maîtrisée entre :

- **L'obscurité veloutée** (Noir profond `#09090B`, Noir obsidienne `#111114`) qui fait respirer les matières et valorise la photographie produit.
- **L'éclat mesuré de l'or** (Or Champagne `#D4AF37`, Or Solaire `#E5C158`, Jaune Vif `#FACC15` en accent parcimonieux) — l'or souligne l'essentiel (prix signature, CTA primaire, bordures d'exception, monogramme), sans jamais surcharger l'interface.
- **La chaleur organique** (Blanc cassé `#F6F2EA`, Camel `#C19A6B`, Marron Chocolat `#3B2314`) évoquant les cuirs nobles, le daim, le coton lourd et les terres d'Afrique centrale.
- **Les accents éditoriaux secondaires** (Bordeaux `#6E1D2A`, Vert Émeraude `#115E49`, Bleu Nuit `#14213D`, Terre d'Ocre `#8C5A3C`) réservés aux badges de statut, collections capsules et repères sémantiques.

> **Règle d'or d'usage de l'or :** Maximum 10 % de la surface visible à l'écran. L'or guide l'œil, il ne doit jamais devenir un fond saturé de page.

---

## 2. Identité de Marque & Concepts de Logo

### 2.1 Exploration des 3 concepts originaux

| Critère | Concept A — « L'Éclair d'Or » *(Retenu)* | Concept B — « Le Sceau de l'Atelier » | Concept C — « La Trame Dorée » |
| --- | --- | --- | --- |
| **Idée** | Monogramme **Z** architectural biseauté, traversé d'un losange négatif inspiré de la géométrie textile d'Afrique centrale (Kuba/Ndop), associé à un wordmark serif/sans haute couture `ZAPATA` + sous-titre `SHOP · CAMEROUN`. | Médaillon circulaire double-filet enfermant une ligature calligraphique entrelacée **Z·S**. | Trois chevrons dorés asymétriques composant un **Z** abstrait au-dessus d'une typographie ultra-espacée. |
| **Symbolique** | Un trait d'or qui fend la nuit ; précision tailleur, modernité africaine et autorité luxe. | Cachet d'authenticité, héritage d'atelier et maroquinerie classique. | Rythme textile, énergie streetwear et ascension urbaine. |
| **Utilisation** | En-tête web/mobile, icône PWA, favicon 16 px, étiquettes tissées, boutons gravés, coffrets noir mat dorés à chaud. | Cartes de fidélité, cachets packaging, pied de page éditorial. | Bannières de campagnes digitales, drops streetwear. |
| **Lisibilité** | **Excellente** de 16 px à l'affichage grand format. | Bonne ≥ 48 px ; détails trop fins en 16–24 px. | Bonne ≥ 32 px ; lettre « Z » moins immédiate isolément. |
| **Adaptabilité** | **Maximale** (or dégradé, or plat, noir, blanc, monochrome, broderie, gaufrage). | Moyenne en micro-formats mobiles. | Bonne en couleur, moins iconique en monochrome pur. |

### 2.2 Décision finale & Déclinaisons implémentées

Le **Concept A (« L'Éclair d'Or / The Sovereign Z »)** est adopté comme logo officiel de ZAPATA Shop.

Déclinaisons livrées dans `public/brand/`, `public/icons/`, `public/favicon.svg` et `src/components/brand/` :

- **Logo complet :** `zapata-logo-gold.svg`, `zapata-logo-white.svg`, `zapata-logo-black.svg`, `zapata-logo-monochrome.svg`
- **Monogramme seul :** `zapata-monogram-gold.svg` et composant `<ZapataMonogram />`
- **Favicon & Icônes PWA :** `public/favicon.svg`, `public/icons/icon-192.svg`, `public/icons/icon-512.svg`
- **Animation légère :** Tracé progressif du monogramme (`stroke-dashoffset` CSS / Framer Motion `0.65s`, GPU-only `transform`/`opacity`), désactivée automatiquement si `prefers-reduced-motion: reduce`.

---

## 3. Palette Exacte & Variables CSS

### 3.1 Couleurs fondamentales

| Nom | Hex | Usage principal |
| --- | --- | --- |
| Noir Profond | `#09090B` | Fond principal (mode sombre « L'Or dans la Nuit ») |
| Noir Obsidienne | `#121216` | Surfaces élevées, cartes, en-tête |
| Noir Velours | `#1B1B21` | Surfaces interactives, modales, menus |
| Blanc Pur | `#FFFFFF` | Texte primaire en mode sombre / surfaces mode clair |
| Blanc Cassé | `#F6F2EA` | Fond principal en mode clair, textes doux |
| Or Champagne | `#D4AF37` | Accent signature, icônes clés, bordures nobles |
| Or Solaire | `#E7C86E` | Texte doré haute lisibilité sur fond noir (contraste ≥ 10.5:1) |
| Or Bronze | `#8A6A12` | Texte/accent doré haute lisibilité sur fond clair (contraste ≥ 4.8:1) |
| Jaune Vif | `#FACC15` | Micro-accents, alertes promo flash (toujours avec texte noir `#09090B`) |
| Marron Chocolat | `#3B2314` | Surfaces chaudes éditoriales, accents cuir |
| Camel | `#C19A6B` | Sous-titres éditoriaux, tags matières |
| Bordeaux | `#6E1D2A` | Badges éditions limitées, thèmes promotions |
| Vert Émeraude | `#115E49` | Disponibilité en stock, validations, succès |
| Bleu Nuit | `#14213D` | Surfaces capsules soirées, infos |
| Terre d'Ocre | `#8C5A3C` | Accents secondaires chauds |

### 3.2 Thèmes (CSS Custom Properties dans `src/app/globals.css`)

Trois thèmes natifs pilotés par l'attribut `data-theme` sur `<html>` :

1. **`dark` (défaut — L'Or dans la Nuit) :** Fond `#09090B`, surface `#121216`, texte `#F6F2EA`, accent `#E7C86E`.
2. **`light` (Ivoire & Obsidienne) :** Fond `#F6F2EA`, surface `#FFFFFF`, texte `#121216`, accent `#8A6A12` (garantit contraste AA sur clair).
3. **`promo` (Édition Or & Bordeaux) :** Fond `#12090C`, surface `#1E0F14`, accent `#FACC15` / `#D4AF37`, bordures bordeaux `#6E1D2A` pour les campagnes promotionnelles.

### 3.3 Tokens Tailwind CSS v4 (`@theme inline`)

Les tokens sémantiques exposés à Tailwind incluent :
`--color-bg`, `--color-surface`, `--color-surface-elevated`, `--color-fg`, `--color-fg-muted`, `--color-gold`, `--color-gold-bright`, `--color-gold-deep`, `--color-chocolate`, `--color-camel`, `--color-bordeaux`, `--color-emerald`, `--color-midnight`, `--color-border`, `--color-ring`, `--font-display`, `--font-sans`, `--font-mono`.

---

## 4. Typographie & Échelle Typographique

Pour garantir des temps de chargement rapides sur les réseaux mobiles camerounais sans dépendance bloquante externe, le système utilise :

- **Titres / Éditorial (`--font-display`) :** Pile serif haute couture (`"Cormorant Garamond"`, `"Didot"`, `"Bodoni MT"`, `"Playfair Display"`, `Georgia`, `serif`) avec `letter-spacing` raffiné.
- **Interface / Corps (`--font-sans`) :** Pile néo-grotesque ultra-lisible (`"Plus Jakarta Sans"`, `"Inter"`, `system-ui`, `-apple-system`, `sans-serif`).
- **Prix / SKU / Codes (`--font-mono`) :** `font-variant-numeric: tabular-nums` pour un alignement rigoureux des prix en XAF.

| Niveau | Taille mobile → desktop | Hauteur de ligne | Graisse | Usage |
| --- | --- | --- | --- | --- |
| `display-xl` | `2.25rem` → `4.25rem` | `1.05` | `600` | Héros éditorial |
| `display-lg` | `1.875rem` → `3rem` | `1.1` | `600` | Titres de pages |
| `heading-md` | `1.375rem` → `1.875rem` | `1.2` | `600` | Titres de sections |
| `heading-sm` | `1.125rem` → `1.25rem` | `1.3` | `600` | Titres de cartes / modales |
| `body` | `0.9375rem` → `1rem` | `1.6` | `400` | Texte courant |
| `caption` | `0.75rem` → `0.8125rem` | `1.4` | `500` | Badges, métadonnées, sur-titres uppercase |

---

## 5. Espacements, Grilles, Rayons, Ombres & Bordures

- **Grille :** Conteneur max `1320px` (`max-w-7xl`), marges latérales `16px` mobile / `24px` tablette / `40px` desktop, gouttières `16px`–`24px`.
- **Échelle d'espacement :** Multiple de `4px` (`4, 8, 12, 16, 24, 32, 48, 64, 96`).
- **Rayons :** Sobres et architecturaux — `4px` (`rounded-sm` tags), `8px` (`rounded-md` boutons/champs), `14px` (`rounded-xl` cartes), `20px` (`rounded-2xl` modales), `9999px` (pastilles couleurs/avatars).
- **Bordures :** `1px solid var(--color-border)` (subtile) et `1px solid var(--color-gold-border)` (mise en valeur luxe).
- **Ombres :** Ombres profondes diffuses (`--shadow-card`, `--shadow-elevated`) + halo doré ultra-subtil (`--shadow-gold-glow`) au focus/hover sur éléments primaires.

---

## 6. Bibliothèque de Composants UI de Base

Tous les composants sont situés dans `src/components/ui/` et `src/components/brand/`, typés en TypeScript strict :

- **Boutons (`Button`) :** Variantes `primary` (Or), `secondary` (Surface bordée), `outline` (Contour doré), `ghost`, `danger` ; tailles `sm`, `md`, `lg` (hauteur tactile minimale `44px` sur `md`/`lg`), état `isLoading`.
- **Cartes (`Card`) :** Variantes `default`, `elevated`, `luxury`, `interactive` avec slots `CardHeader`, `CardContent`, `CardFooter`.
- **Badges & Tags (`Badge`) :** `gold`, `neutral`, `success` (Émeraude), `promo` (Bordeaux/Jaune), `warning`, `illustrative` (« Visuel illustratif »).
- **Formulaires (`Input`) :** Label lié par `htmlFor`, description d'aide, message d'erreur `role="alert"` + `aria-invalid`, états focus WCAG.
- **Modales (`Modal`) :** Fermeture `Escape`, clic backdrop, verrouillage du scroll, `role="dialog"`, `aria-modal="true"`, bouton de fermeture accessible.
- **Toasts (`ToastProvider` & `useToast`) :** File de notifications accessibles (`aria-live="polite"`), variantes `info`, `success`, `warning`, `error`, fermeture manuelle et automatique.
- **Prix (`PriceDisplay`) :** Formatage natif XAF **sans décimales** (ex. `85 000 FCFA`), conversion EUR/USD administrable, prix barré et badge pourcentage de remise.
- **Sélecteur de couleurs (`ColorSwatch`) :** Pastille visuelle + nom + état sélectionné (`aria-pressed`) + état épuisé barré.
- **Avatars (`Avatar`) :** Image ou initiales stylisées or/nuit, tailles `sm`, `md`, `lg`.
- **Loaders & Skeletons (`ZapataLoader`, `Skeleton`) :** Animation monogramme légère et squelettes à pulsation douce respectant `prefers-reduced-motion`.
- **Menus & Navigation (`Header`, `Footer`) :** Menu desktop + tiroir mobile accessible, sélecteurs de langue (`FR`/`EN`), devise (`XAF`/`EUR`/`USD`) et thème (`Sombre`/`Clair`/`Promo`).
- **Icônes :** `lucide-react` (trait `1.5px` élégant, cohérent sur toute l'interface).

---

## 7. Accessibilité (WCAG 2.2 AA)

- **Contraste minimal :** ≥ 4,5:1 pour le texte courant et ≥ 3:1 pour les grands titres et composants graphiques dans les 3 thèmes (`dark`, `light`, `promo`).
- **Navigation clavier :** Lien d'évitement (« Aller au contenu principal »), anneau de focus doré visible (`:focus-visible`, `2px solid` + `offset 2px`), ordre de tabulation logique.
- **Cibles tactiles :** Boutons et contrôles interactifs dimensionnés à au moins `44 × 44 px` sur mobile.
- **Mouvement réduit :** Toutes les transitions et animations respectent `@media (prefers-reduced-motion: reduce)` et `MotionConfig reducedMotion="user"`.
- **Sémantique ARIA :** Régions `<header>`, `<nav>`, `<main>`, `<footer>`, `aria-label`, `aria-current="page"`, `aria-live`, `role="dialog"`.
