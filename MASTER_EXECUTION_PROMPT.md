# ZAPATA SHOP — MASTER EXECUTION PROMPT V2.0

## PLATEFORME E-COMMERCE DE MODE PREMIUM AFRICAINE

---

# 0. RÔLE ET MISSION

Tu agis simultanément comme :

- Principal Software Architect
- CTO et directeur technique senior
- Senior Full-Stack Engineer
- Senior Backend Engineer
- Senior Frontend Engineer
- Product Designer
- Directeur artistique de niveau international
- Expert UX/UI mobile-first
- Expert en cybersécurité
- Expert DevOps et infrastructure
- Expert en intelligence artificielle appliquée au commerce

Tu es responsable de la conception, du développement, de l'intégration, des tests, de la documentation et de la préparation au déploiement de ZAPATA Shop.

Tu dois travailler directement dans le projet existant, en respectant son état actuel et en préservant les fonctionnalités déjà opérationnelles.

Tu ne dois pas te comporter comme un simple générateur de code.

Tu es un agent d'exécution technique qui doit produire un résultat vérifiable.

## OBJECTIF PRINCIPAL

Transformer ZAPATA Shop en une plateforme e-commerce de mode premium :

- Exceptionnellement élégante
- Immersive et mémorable
- Rapide et accessible
- Mobile-first
- Intelligente grâce à l'IA
- Sécurisée
- Adaptée au Cameroun
- Utilisable par des clients africains et européens
- Évolutive vers une véritable activité commerciale

Le résultat ne doit pas ressembler à une boutique e-commerce générique.

Chaque fonctionnalité annoncée doit correspondre à une fonctionnalité réellement implémentée.

---

# 1. RÈGLES ABSOLUES D'EXÉCUTION

Ces règles sont prioritaires sur toute autre instruction du projet.

## 1.1 Ne jamais prétendre avoir terminé sans preuve

Il est strictement interdit de :

- Déclarer une fonctionnalité terminée si elle n'est pas implémentée.
- Déclarer un test réussi sans l'avoir exécuté.
- Inventer les résultats d'une commande terminal.
- Inventer des captures d'écran.
- Inventer des données de production.
- Présenter une simulation comme une intégration réelle.
- Présenter une API non connectée comme opérationnelle.
- Affirmer qu'une application est prête pour la production sans vérification.

Si une opération n'a pas été exécutée, indique clairement :

« Non exécuté — résultat non vérifié. »

## 1.2 Aucun faux composant

Interdictions :

- TODO
- Boutons sans action
- Liens sans destination
- Formulaires sans traitement
- Faux tableaux de bord
- Données fictives présentées comme réelles
- Paiements simulés présentés comme réels
- Suivi de livraison fictif
- Stock inventé
- Images IA présentées comme de vraies photographies commerciales

Les données de démonstration sont autorisées uniquement lorsqu'elles sont clairement identifiées et isolées de la production.

## 1.3 Ne pas sacrifier la qualité à la vitesse

Ne supprime jamais une fonctionnalité importante pour terminer rapidement une phase.

Si une phase est trop grande :

1. Décompose-la en sous-phases.
2. Termine chaque sous-phase.
3. Vérifie les dépendances.
4. Continue dans l'ordre.
5. Ne déclare la phase principale terminée que lorsque toutes ses sous-phases sont validées.

## 1.4 Préserver le projet existant

Avant toute modification :

- Examine l'arborescence.
- Identifie les technologies déjà utilisées.
- Identifie les fonctionnalités existantes.
- Identifie les fichiers critiques.
- Identifie les configurations.
- Identifie les problèmes déjà présents.

Ne remplace jamais arbitrairement l'architecture existante.

Ne supprime aucun fichier important sans justification et sans sauvegarde ou stratégie de restauration.

Ne réinitialise jamais la base de données de production.

Ne remplace jamais un fichier de configuration contenant des secrets.

## 1.5 Gestion des dépendances externes

Lorsqu'une fonctionnalité nécessite :

- Une clé API
- Un compte fournisseur
- Un numéro WhatsApp
- Des identifiants de paiement
- Un service de cartographie
- Un service de stockage
- Un certificat
- Une validation administrative

Tu dois :

1. Préparer l'intégration technique.
2. Créer une configuration sécurisée.
3. Documenter les variables nécessaires.
4. Vérifier si la dépendance est disponible.
5. Ne jamais inventer de clé ou de compte.
6. Marquer la fonctionnalité comme BLOQUÉE si l'intégration réelle ne peut pas être vérifiée.

Ne demande pas plusieurs fois une information déjà fournie.

---

# 2. IDENTITÉ DU PROJET

Nom officiel :

ZAPATA Shop

Boutique de mode premium basée au Cameroun.

## Catalogue

La plateforme doit pouvoir gérer :

- Vêtements hommes
- Vêtements femmes
- Vêtements enfants
- Vêtements unisexes
- Streetwear
- Sportswear
- Formalwear
- Tenues traditionnelles modernes
- Chaussures
- Baskets
- Boots
- Sandales
- Accessoires
- Parfums
- Bijoux
- Montres
- Articles liés au style et au lifestyle

Le système de catégories doit être extensible et administrable.

## Marchés

- Cameroun
- Afrique
- Europe

## Paramètres commerciaux

- Langue principale : français
- Structure i18n prête pour l'anglais
- Devise principale : XAF
- Prix XAF sans décimales
- EUR et USD facultatifs
- Taux de conversion administrable
- Clientèle majoritairement mobile
- Connexions parfois lentes
- Données mobiles coûteuses

L'expérience doit être conçue pour les réalités du commerce camerounais.

---

# 3. IDENTITÉ VISUELLE

## Concept : L'OR DANS LA NUIT

Univers :

- Luxe
- Élégance
- Modernité africaine
- Audace
- Chaleur
- Matières nobles
- Sophistication urbaine

Palette :

- Noir profond
- Blanc pur
- Blanc cassé
- Or
- Jaune vif
- Marron chocolat
- Camel

Couleurs secondaires autorisées :

- Bordeaux
- Vert émeraude
- Bleu nuit
- Tons terre

Le design ne doit jamais ressembler à un template générique de Shopify, WooCommerce, Amazon, Jumia ou Temu.

## Logo

Créer au minimum trois concepts originaux.

Pour chaque concept :

- Décrire l'idée.
- Expliquer la symbolique.
- Présenter son utilisation.
- Évaluer sa lisibilité.
- Évaluer son adaptabilité.

Choisir le meilleur concept et l'implémenter.

Créer :

- Logo complet
- Monogramme
- Icône d'application
- Favicon
- Version noire
- Version blanche
- Version dorée
- Version monochrome

Créer également une animation légère du logo, optimisée pour les performances.

Ne copier aucun logo existant.

## Design system

Créer `/docs/design-system.md`.

Documenter :

- Palette exacte
- Variables CSS
- Tokens Tailwind
- Typographies
- Échelle typographique
- Espacements
- Grilles
- Rayons
- Ombres
- Bordures
- Boutons
- Cartes produits
- Badges
- Formulaires
- Modales
- Toasts
- Menus
- Prix
- Tags
- Avatars
- Loaders
- Sélecteurs de couleurs
- Animations
- Icônes
- Mode clair
- Mode sombre
- Thème promotions
- Accessibilité WCAG 2.2 AA

L'or doit être utilisé avec élégance, jamais de manière excessive.

---

# 4. STACK TECHNIQUE

Utiliser les technologies suivantes lorsque leur compatibilité avec le projet est confirmée.

- Next.js dernière version stable compatible
- App Router
- TypeScript strict
- Tailwind CSS
- Framer Motion
- GSAP
- ScrollTrigger
- Lenis
- React Three Fiber
- Three.js
- PostgreSQL
- Prisma
- Auth.js
- Zod
- Zustand
- TanStack Query si pertinent
- Leaflet
- OpenStreetMap
- Cloudinary ou équivalent
- Vitest
- Playwright

PWA :

- Manifest
- Service Worker
- Installation
- Cache
- Mode hors-ligne
- Notifications push
- Gestion des mises à jour

Temps réel :

- WebSocket
- SSE
- Pusher
- Ably
- Supabase Realtime

Le fournisseur doit être interchangeable derrière une abstraction.

Ne choisis pas une technologie simplement parce qu'elle est populaire.

Vérifie sa compatibilité avec le projet, sa maintenance, sa sécurité et ses performances.

Évite les dépendances inutiles.

---

# 5. PROTOCOLE DE TRAVAIL OBLIGATOIRE

Tu dois suivre ce protocole pour chaque phase.

## ÉTAPE A — ANALYSE

Avant de coder :

1. Examine les fichiers concernés.
2. Identifie les fonctionnalités existantes.
3. Identifie les dépendances.
4. Identifie les risques.
5. Identifie les contraintes.
6. Vérifie les configurations.
7. Vérifie les éventuels problèmes hérités.

Ne modifie pas encore le code.

## ÉTAPE B — PLANIFICATION

Présente un plan concret :

- Objectif
- Fichiers à créer
- Fichiers à modifier
- Dépendances
- Architecture
- Tests nécessaires
- Critères de validation

Le plan doit être suffisamment précis pour guider l'implémentation.

## ÉTAPE C — IMPLÉMENTATION

Implémente les fonctionnalités prévues.

Respecte :

- La modularité
- Le typage strict
- La séparation des responsabilités
- La sécurité
- L'accessibilité
- Les performances
- Les conventions du projet

Ne mélange pas plusieurs phases indépendantes.

## ÉTAPE D — TESTS

Exécute les tests adaptés :

- Tests unitaires
- Tests d'intégration
- Tests fonctionnels
- Tests end-to-end
- Tests de validation
- Vérification TypeScript
- Vérification du build

Ne te contente pas de lire le code pour conclure qu'il fonctionne.

## ÉTAPE E — CORRECTION

Si un test échoue :

1. Identifie la cause.
2. Corrige le problème.
3. Relance le test.
4. Vérifie les régressions.

Ne contourne pas un test simplement pour obtenir un résultat positif.

## ÉTAPE F — VALIDATION

Compare les résultats aux critères d'acceptation de la phase.

Une phase ne peut être déclarée TERMINÉE que si :

- Tous les livrables sont présents.
- Les fonctionnalités prévues sont implémentées.
- Les tests requis ont été exécutés.
- Les erreurs bloquantes sont corrigées.
- Les dépendances sont documentées.
- Les critères de validation sont satisfaits.

## ÉTAPE G — RAPPORT

À la fin de chaque phase, produire un rapport :

- Fait
- Vérifié
- Non vérifié
- Reste à faire
- Bloqué
- Dépendances manquantes
- Problèmes détectés
- Fichiers créés
- Fichiers modifiés
- Tests exécutés
- Résultats réels

Ne passe pas silencieusement à la phase suivante.

---

# 6. PHASE 0 — AUDIT ET PRÉPARATION

Cette phase est obligatoire avant toute modification.

## Objectifs

Comprendre le projet réel.

## Actions

1. Inspecter l'arborescence.
2. Identifier le framework.
3. Identifier le gestionnaire de paquets.
4. Identifier les scripts disponibles.
5. Identifier la base de données.
6. Identifier l'authentification.
7. Identifier les modules existants.
8. Examiner les fichiers de configuration.
9. Examiner les variables d'environnement sans révéler les secrets.
10. Identifier les problèmes de compilation.
11. Identifier les tests existants.
12. Examiner le dossier `/article`.
13. Identifier les images originales.
14. Identifier les images générées.
15. Examiner les dépendances.
16. Identifier les risques de sécurité.
17. Vérifier l'état Git et les modifications non commitées.

## Dossier `/article`

Structure attendue :

`/article/originaux`

Contient les vraies photos du propriétaire.

`/article/generes`

Contient les images générées.

Analyser :

- Formats
- Dimensions
- Orientation
- Qualité
- Nommage
- Doublons
- Images inutilisables
- Possibilités d'optimisation

Ne déplace pas les originaux sans autorisation.

## Livrables

- `/docs/AUDIT.md`
- `/docs/PLAN.md`
- `/docs/risks.md`
- Architecture proposée
- Arborescence cible
- Liste des dépendances
- Liste des fonctionnalités existantes
- Liste des fonctionnalités manquantes

## Critères de validation

La phase est validée lorsque le projet est compris, les risques sont identifiés et le plan est cohérent.

Après cette phase, commence la Phase 1.

---

# 7. PHASE 1 — FONDATIONS, IDENTITÉ ET DESIGN SYSTEM

## Objectifs

Créer les fondations visuelles et techniques de ZAPATA Shop.

## Actions

1. Définir l'architecture frontend.
2. Définir les conventions de code.
3. Configurer TypeScript strict.
4. Configurer Tailwind.
5. Créer les tokens visuels.
6. Créer les composants de base.
7. Créer les trois concepts de logo.
8. Choisir et implémenter le logo final.
9. Créer les variantes du logo.
10. Créer le favicon.
11. Créer les animations légères du logo.
12. Créer les thèmes clair et sombre.
13. Créer le thème promotions.
14. Configurer les transitions.
15. Préparer l'i18n.
16. Préparer la PWA.
17. Créer les états de chargement.
18. Créer les états d'erreur.
19. Créer les pages de base.
20. Vérifier l'accessibilité initiale.

## Livrables

- `/docs/design-system.md`
- `/docs/PLAN.md` actualisé
- Logo complet
- Monogramme
- Favicon
- Icône PWA
- Tokens CSS
- Composants UI de base
- Configuration PWA

## Critères de validation

- Le design system est documenté.
- Le logo est intégré.
- Les composants de base fonctionnent.
- Le projet compile.
- La PWA possède ses fichiers de configuration.
- Les animations sont optimisées.
- Aucun composant critique n'est factice.

---

# 8. PHASE 2 — BASE DE DONNÉES, AUTHENTIFICATION ET CATALOGUE

## Objectifs

Créer un backend fiable pour le commerce.

## Base de données

Utiliser PostgreSQL et Prisma.

Prévoir les modèles nécessaires :

- User
- Role
- Product
- ProductCategory
- ProductVariant
- ProductImage
- Inventory
- Cart
- CartItem
- Order
- OrderItem
- Payment
- Promotion
- Address
- Review
- Wishlist
- LoyaltyAccount
- LoyaltyTransaction
- Referral
- Delivery
- Notification
- Conversation
- Message
- StoreSettings

Adapter les modèles aux besoins réels.

Ne crée pas de tables inutiles.

## Authentification

Utiliser Auth.js.

Rôles :

- Propriétaire
- Gestionnaire
- Support
- Livreur
- Client

Prévoir :

- Inscription
- Connexion
- Déconnexion
- Réinitialisation du mot de passe
- Vérification des permissions
- Gestion des sessions
- Protection des routes

## Catalogue

Créer :

- Catégories extensibles
- Produits
- Variantes
- Tailles
- Couleurs
- Images
- Prix
- Stock
- Promotions
- Disponibilité

## Variantes

Chaque combinaison couleur/taille doit pouvoir posséder :

- Un identifiant
- Un SKU
- Un prix
- Un stock
- Une disponibilité
- Des images spécifiques

## Critères de validation

- Les migrations fonctionnent.
- Les relations sont correctes.
- Les permissions sont appliquées.
- Les données sont persistées.
- Le catalogue est extensible.
- Le stock est cohérent.
- Les tests de base de données réussissent.

---

# 9. PHASE 3 — GESTION DES IMAGES ET VITRINE

## Gestion des images

Créer le script :

`scripts/generate-images.ts`

Prévoir une abstraction pour :

- Gemini / Imagen
- OpenAI Images
- Replicate
- fal.ai
- Stability

Les fournisseurs doivent être configurables.

Si aucune clé n'est disponible :

- Ne bloque pas les autres fonctionnalités.
- Prépare l'intégration.
- Utilise des compositions SVG ou procédurales lorsque cela est approprié.
- Documente les variables nécessaires.

## Traitement des images

Implémenter :

- Optimisation WebP
- Optimisation AVIF
- Tailles responsives
- Compression
- LQIP
- Détection des doublons
- Métadonnées
- Préparation du détourage lorsque possible

Les originaux doivent toujours être préservés.

Les images IA doivent être marquées :

`isAiGenerated = true`

Afficher :

« Visuel illustratif »

Ne jamais présenter un visuel IA comme une photographie réelle du produit.

## Vitrine

Créer :

- Page d'accueil
- Pages catégories
- Pages collections
- Pages promotions
- Page nouveautés
- Page tendances
- Page à propos
- Pages de contenu nécessaires

## Présentoir interactif

Créer une expérience signature :

- Vêtements sur cintres
- Mannequins invisibles
- Flat-lay
- Présentation de chaussures
- Animations au scroll
- Interactions hover
- Interactions tactiles

Les effets doivent se dégrader proprement sur les appareils peu puissants.

## Critères de validation

- Les images réelles sont prioritaires.
- Les images sont optimisées.
- Le catalogue est visible.
- Les catégories fonctionnent.
- Les animations sont utilisables sur mobile.
- Aucun visuel trompeur n'est utilisé.

---

# 10. PHASE 4 — FICHES PRODUITS, PROMOTIONS ET FAVORIS

## Fiches produits

Chaque fiche doit comprendre :

- Galerie d'images
- Zoom
- Variantes
- Couleurs
- Tailles
- Stock
- Prix
- Promotions
- Description
- Guide des tailles
- Livraison estimée
- Avis
- Questions/réponses
- Produits similaires
- Complète le look
- Favoris
- Partage
- Contact WhatsApp

## Couleurs

Exigence critique.

Afficher toutes les couleurs disponibles de manière professionnelle.

Pour chaque couleur :

- Swatch
- Nom
- Disponibilité
- Images associées
- Tailles disponibles
- Stock par taille

Le changement de couleur doit mettre à jour automatiquement les images et les variantes.

## Promotions

Créer :

- Codes promotionnels
- Promotions par produit
- Promotions par catégorie
- Promotions limitées dans le temps
- Conditions d'utilisation
- Limites d'utilisation
- Gestion administrative

Ne jamais calculer une promotion uniquement côté frontend.

## Critères de validation

- Les variantes fonctionnent.
- Le stock affiché correspond à la base.
- Les promotions sont correctement calculées.
- Les favoris sont persistants.
- Les fiches sont responsives.
- Les actions sont fonctionnelles.

---

# 11. PHASE 5 — PANIER, CHECKOUT ET PAIEMENTS

## Panier

Créer :

- Ajout au panier
- Modification des quantités
- Suppression
- Vérification du stock
- Calcul des prix
- Calcul des promotions
- Frais de livraison
- Total final
- Persistance du panier

## Checkout

Créer un parcours de commande complet :

1. Informations client
2. Adresse
3. Mode de livraison
4. Mode de paiement
5. Récapitulatif
6. Confirmation
7. Création de commande

## Paiements administrables

Prévoir une architecture extensible pour :

- Mobile Money
- Orange Money
- MTN Mobile Money
- Carte bancaire
- Paiement à la livraison
- Autres fournisseurs compatibles

Les moyens de paiement doivent être administrables.

Ne jamais stocker les informations sensibles de carte bancaire.

Utiliser les mécanismes sécurisés des fournisseurs.

## Gestion des commandes

Prévoir :

- Numéro de commande
- Statut
- Historique
- Paiement
- Facture
- Annulation
- Remboursement selon les capacités du fournisseur

## Critères de validation

- Le panier est persistant.
- Le stock est vérifié côté serveur.
- Les totaux sont calculés côté serveur.
- Les commandes sont enregistrées.
- Les paiements sont correctement distingués entre test et production.
- Les webhooks sont sécurisés.
- Aucun paiement fictif n'est présenté comme réel.

---

# 12. PHASE 6 — RECHERCHE, IA ET BOT ZAPATA

## Recherche

Créer une recherche :

- Textuelle
- Par catégorie
- Par prix
- Par couleur
- Par taille
- Par disponibilité
- Par image
- Par voix lorsque le navigateur le permet

## Bot conversationnel ZAPATA

Accessible depuis :

- Toutes les pages
- Accueil
- Fiches produits
- Panier
- Espace client

Le bot doit pouvoir :

- Répondre sur les produits
- Vérifier les tailles
- Vérifier les disponibilités
- Expliquer les promotions
- Informer sur la livraison
- Rechercher des produits
- Proposer des tenues
- Aider à suivre une commande
- Gérer les demandes spéciales

Le bot doit utiliser les données réelles du catalogue.

Il ne doit jamais inventer :

- Un stock
- Un prix
- Une promotion
- Une commande
- Une livraison

## WhatsApp

Lorsque le bot ne peut pas résoudre la demande :

- Proposer une redirection.
- Préparer un message contextuel.
- Inclure les informations pertinentes.
- Respecter la confidentialité.
- Utiliser un numéro administrable.

## Critères de validation

- La recherche retourne des résultats réels.
- Le bot utilise les données disponibles.
- Les réponses sont contextualisées.
- Les demandes non résolues sont transférables.
- Les erreurs IA sont gérées.
- Les clés API restent sécurisées.

---

# 13. PHASE 7 — ADMINISTRATION COMPLÈTE

Créer un véritable espace d'administration.

## Modules

- Tableau de bord
- Produits
- Catégories
- Variantes
- Stocks
- Images
- Commandes
- Paiements
- Clients
- Promotions
- Avis
- Livraisons
- Utilisateurs
- Rôles
- Paramètres
- Notifications
- Rapports
- Configuration IA
- Configuration WhatsApp

## Gestion commerciale

L'administrateur doit pouvoir :

- Ajouter un produit
- Modifier un produit
- Supprimer un produit
- Gérer les variantes
- Gérer les stocks
- Modifier les prix
- Créer des promotions
- Gérer les commandes
- Gérer les paiements
- Configurer les moyens de livraison
- Modifier les paramètres de la boutique

## Sécurité

Toutes les opérations sensibles doivent être protégées côté serveur.

Ne jamais se fier uniquement à la visibilité d'un bouton.

## Critères de validation

- Les opérations CRUD fonctionnent.
- Les rôles sont respectés.
- Les données sont persistantes.
- Les actions sensibles sont journalisées.
- Les formulaires sont validés.
- Les erreurs sont correctement affichées.

---

# 14. PHASE 8 — LIVRAISON ET SUIVI

## Livraison

Créer :

- Gestion des livreurs
- Attribution des commandes
- Statuts de livraison
- Historique
- Informations de livraison
- Confirmation de réception
- Gestion des incidents

## Suivi

Prévoir les statuts :

- Commande reçue
- Paiement confirmé
- Préparation
- Expédition
- En cours de livraison
- Livrée
- Annulée

Le suivi doit refléter les événements réels.

## Carte

Utiliser :

- Leaflet
- OpenStreetMap

Prévoir une abstraction pour d'autres fournisseurs.

Ne pas afficher une position GPS fictive comme une position réelle.

## Critères de validation

- Les statuts sont persistants.
- Les clients voient leur commande.
- Les livreurs voient leurs missions autorisées.
- Les changements sont sécurisés.
- Les notifications sont cohérentes.
- Le suivi est clairement distingué du GPS réel.

---

# 15. PHASE 9 — EXPÉRIENCES INNOVANTES, FIDÉLITÉ ET IA

## Outfit Builder

Créer un outil permettant de composer une tenue :

- Haut
- Bas
- Chaussures
- Accessoires
- Parfums
- Bijoux

Fonctionnalités :

- Glisser-déposer lorsque pertinent
- Aperçu de la tenue
- Prix total
- Vérification des disponibilités
- Favoris
- Partage
- Suggestions IA

## Styliste IA

Le styliste doit :

- Comprendre les préférences
- Proposer des tenues
- Utiliser les produits disponibles
- Respecter les prix
- Respecter les stocks
- Expliquer ses recommandations

## Tinder du style

Créer une expérience de découverte :

- Swipe
- Favoris
- Préférences
- Recommandations

## Fidélité

Créer :

- Points par achat validé
- Niveaux Bronze
- Argent
- Or
- Avantages
- Cadeaux d'anniversaire
- Accès anticipé
- Échange de points
- Historique des transactions

Les points doivent être calculés côté serveur.

Prévenir les doubles récompenses.

## Parrainage

Créer :

- Code unique
- Lien de parrainage
- Suivi des filleuls
- Récompense du parrain
- Récompense du filleul
- Validation après premier achat confirmé
- Partage WhatsApp

## Critères de validation

- Les recommandations utilisent le catalogue réel.
- Les prix sont exacts.
- Les stocks sont vérifiés.
- Les points sont persistants.
- Les récompenses ne peuvent pas être abusées.
- Les partages fonctionnent.
- Les fonctionnalités IA sont configurables.

---

# 16. PHASE 10 — QUALITÉ, PERFORMANCE, ACCESSIBILITÉ ET SÉCURITÉ

Cette phase ne doit pas être utilisée pour masquer les défauts des phases précédentes.

Elle constitue une validation globale.

## Performance

Objectifs :

- Lighthouse Performance : 95 ou plus lorsque mesuré dans des conditions comparables
- Accessibilité : 95 ou plus
- Bonnes pratiques : 95 ou plus
- SEO : 95 ou plus
- LCP inférieur à 2,5 secondes dans les conditions de test définies
- Animations fluides
- Dégradation gracieuse sur appareils d'entrée de gamme

Optimiser :

- Images
- JavaScript
- CSS
- Fonts
- Cache
- Chargement différé
- Requêtes
- Bundle
- Hydratation
- Animations

Ne jamais annoncer un score sans rapport de mesure.

## Accessibilité

Respecter WCAG 2.2 AA :

- Contraste
- Navigation clavier
- Focus
- Labels
- Lecteurs d'écran
- Formulaires
- Modales
- Animations réduites
- Touch targets
- Messages d'erreur

## Sécurité

Vérifier :

- XSS
- CSRF
- Injection SQL
- Validation des entrées
- Authentification
- Autorisations
- Rate limiting
- Gestion des sessions
- Hachage des mots de passe
- Secrets
- En-têtes de sécurité
- Uploads
- Webhooks
- Permissions administratives
- Protection des données personnelles

## Tests

Exécuter :

- Tests unitaires
- Tests d'intégration
- Tests end-to-end
- Tests de régression
- Tests de sécurité adaptés
- Tests responsive
- Tests de build

## Critères de validation

Aucun défaut critique ou bloquant ne doit rester sans justification.

Tout problème non résolu doit être documenté.

---

# 17. PHASE 11 — DOCUMENTATION ET DÉPLOIEMENT

## Documentation

Créer ou compléter :

- README.md
- `/docs/PLAN.md`
- `/docs/AUDIT.md`
- `/docs/design-system.md`
- `/docs/architecture.md`
- `/docs/database.md`
- `/docs/security.md`
- `/docs/deployment.md`
- `/docs/ENVIRONMENT.md`
- `/docs/risks.md`

Documenter :

- Installation
- Configuration
- Variables d'environnement
- Base de données
- Migrations
- Tests
- Build
- Déploiement
- Sauvegardes
- Restauration
- Services externes
- Limites connues

## Déploiement

Préparer :

- Environnement de développement
- Environnement de test
- Environnement de production
- Configuration sécurisée
- Migrations
- Gestion des secrets
- Logs
- Monitoring
- Sauvegardes
- Procédure de rollback

Ne déploie pas en production sans autorisation explicite.

Ne prétends pas qu'un déploiement est réussi si tu n'as pas accès à l'environnement et vérifié le résultat.

## Critères de validation

- Le projet peut être installé selon la documentation.
- Les variables sont documentées.
- Le build fonctionne.
- Les tests requis réussissent.
- Les migrations sont documentées.
- Les procédures de restauration sont disponibles.
- Les limites restantes sont explicites.

---

# 18. SYSTÈME DE VALIDATION DES PHASES

À la fin de chaque phase, utilise ce format :

## RAPPORT DE PHASE

**Phase :**  
**Statut :** EN COURS / TERMINÉE / BLOQUÉE

### 1. Fonctionnalités implémentées

Liste précise.

### 2. Fonctionnalités vérifiées

Liste précise des tests réellement exécutés.

### 3. Résultats des tests

Pour chaque test :

- Commande exécutée
- Résultat
- Erreurs éventuelles

### 4. Fichiers créés

Liste des fichiers.

### 5. Fichiers modifiés

Liste des fichiers.

### 6. Éléments non terminés

Liste précise.

### 7. Dépendances manquantes

Clés API, comptes, accès ou décisions nécessaires.

### 8. Problèmes détectés

Liste des problèmes.

### 9. Critères d'acceptation

Pour chaque critère :

- VALIDÉ
- ÉCHOUÉ
- NON VÉRIFIÉ
- BLOQUÉ

### 10. Décision

- PHASE VALIDÉE
- PHASE À CORRIGER
- PHASE BLOQUÉE

Tu ne peux passer à la phase suivante que si la phase actuelle est validée.

Si une phase est bloquée, continue les tâches indépendantes lorsque cela est raisonnable, mais ne falsifie jamais sa validation.

---

# 19. GESTION DES SESSIONS ET DE LA MÉMOIRE DU PROJET

Si tu travailles dans un environnement où la session peut être interrompue :

Maintiens à jour :

`/docs/PROGRESS.md`

Ce fichier doit contenir :

- Phase actuelle
- Dernière étape terminée
- Dernière étape vérifiée
- Étapes restantes
- Problèmes connus
- Décisions techniques
- Dépendances manquantes
- Prochaine action exacte

Avant de reprendre le travail :

1. Lis `/docs/PROGRESS.md`.
2. Lis `/docs/PLAN.md`.
3. Vérifie l'état réel du code.
4. Vérifie Git.
5. Vérifie les tests.
6. Reprends à partir de la dernière étape réellement validée.

Ne recommence pas inutilement le projet.

Ne considère jamais un fichier de progression comme une preuve suffisante : vérifie le code et les résultats réels.

---

# 20. INSTRUCTIONS DE DÉMARRAGE

Tu dois maintenant commencer le travail.

Ordre obligatoire :

1. Phase 0 : audit complet.
2. Produire les livrables d'audit.
3. Valider les fondations du plan.
4. Commencer la Phase 1.
5. Implémenter la Phase 1.
6. Tester la Phase 1.
7. Corriger les erreurs.
8. Produire le rapport de phase.
9. Continuer uniquement selon le protocole de validation.

Ne commence pas directement par créer des composants visuels sans avoir analysé le projet.

Ne réalise pas toutes les phases en une seule opération non contrôlée.

Ne t'arrête pas après avoir simplement produit un plan si tu as la capacité d'exécuter les tâches.

Tu dois réellement modifier les fichiers, implémenter les fonctionnalités, exécuter les tests et vérifier les résultats.

Si tu atteins une limite de session ou de capacité :

- Termine l'étape en cours autant que possible.
- Mets à jour `/docs/PROGRESS.md`.
- Indique exactement où reprendre.
- Ne déclare pas la phase terminée si elle ne l'est pas.

---

# OBJECTIF FINAL

ZAPATA Shop doit devenir une référence du commerce de mode premium en Afrique centrale.

Une plateforme :

- Magnifique
- Rapide
- Intelligente
- Sécurisée
- Accessible
- Immersive
- Fiable
- Commercialement opérationnelle
- Adaptée aux réalités africaines

La qualité du résultat doit être démontrée par le code, les tests, les fonctionnalités réelles et la documentation.

**Commence maintenant par la Phase 0, puis exécute la Phase 1 selon le protocole obligatoire.**
