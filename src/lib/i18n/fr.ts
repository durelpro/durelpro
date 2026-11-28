import type { Dictionary } from "./types";

export const frDictionary: Dictionary = {
  meta: {
    title: "ZAPATA Shop — Mode Premium Africaine | Cameroun · Afrique · Europe",
    description:
      "Maison de mode premium basée au Cameroun : sneakers rares, chaussures de luxe, prêt-à-porter, tenues traditionnelles modernes, parfums et accessoires.",
  },
  skipToContent: "Aller au contenu principal",
  nav: {
    home: "Accueil",
    catalogue: "Catalogue",
    search: "Recherche",
    collections: "Collections",
    newArrivals: "Nouveautés",
    trending: "Tendances",
    promotions: "Promotions",
    wishlist: "Favoris",
    cart: "Panier",
    about: "La Maison",
    designSystem: "Identité & Design",
    account: "Compte",
    openMenu: "Ouvrir le menu",
    closeMenu: "Fermer le menu",
  },
  controls: {
    themeLabel: "Thème visuel",
    themeDark: "Nuit & Or",
    themeLight: "Ivoire",
    themePromo: "Édition Promo",
    languageLabel: "Langue",
    currencyLabel: "Devise",
  },
  hero: {
    eyebrow: "MAISON DE MODE PREMIUM · CAMEROUN",
    titleLine1: "L'Or dans",
    titleAccent: "la Nuit.",
    subtitle:
      "Une sélection exigeante de sneakers d'exception, chaussures artisanales, prêt-à-porter contemporain et créations africaines modernes — conçue pour le Cameroun, l'Afrique et l'Europe.",
    ctaCatalogue: "Explorer les pièces auditées",
    ctaDesignSystem: "Découvrir l'identité",
    marketsLabel: "Zones desservies",
    marketsValue: "Cameroun · Afrique · Europe",
    currencyNote: "Prix natifs en FCFA (XAF sans décimales) · Conversion EUR/USD administrable",
  },
  pillars: {
    heading: "Pensée pour les réalités du commerce camerounais",
    subheading:
      "Chaque détail technique et esthétique est pensé pour offrir le raffinement d'une maison internationale sur un réseau mobile réel.",
    items: [
      {
        badge: "MOBILE-FIRST",
        title: "Rapide même sur connexion mobile modeste",
        description:
          "Architecture légère, images optimisées WebP/AVIF, cache hors-ligne PWA et animations calibrées pour économiser les données mobiles.",
      },
      {
        badge: "TRANSPARENCE",
        title: "Zéro visuel trompeur, zéro stock inventé",
        description:
          "Priorité absolue aux photographies réelles du propriétaire. Tout futur visuel illustratif généré par IA sera explicitement signalé.",
      },
      {
        badge: "EXCELLENCE",
        title: "Luxe africain contemporain",
        description:
          "Une direction artistique signature « L'Or dans la Nuit », conforme WCAG 2.2 AA, loin des templates génériques.",
      },
    ],
  },
  categoriesSection: {
    eyebrow: "UNIVERS EXTENSIBLE",
    heading: "Un vestiaire complet, du streetwear au formel",
    description:
      "Le socle ZAPATA Shop est structuré pour accueillir l'ensemble des lignes de mode et lifestyle, administrables sans limite dès la Phase 2.",
    note: "Taxonomie prête pour la base de données PostgreSQL / Prisma (Phase 2).",
  },
  statusSection: {
    eyebrow: "AVANCEMENT VÉRIFIÉ",
    heading: "Fondations Phase 1 opérationnelles",
    phase1Label: "Livré en Phase 1",
    phase1Desc:
      "Design System « L'Or dans la Nuit », 3 concepts de logo et identité retenue, composants UI accessibles, thèmes sombre/clair/promo, i18n FR/EN, devises XAF/EUR/USD et PWA hors-ligne.",
    nextPhaseLabel: "Étape suivante : Phase 2",
    nextPhaseDesc:
      "Base de données PostgreSQL + Prisma, authentification Auth.js (5 rôles RBAC), gestion complète des produits, variantes couleur/taille et stocks réels.",
    auditVerified: "10 modèles uniques identifiés et vérifiés dans /articles",
  },
  cataloguePage: {
    eyebrow: "INVENTAIRE AUDITÉ · PHASE 1",
    heading: "Catalogue fondationnel",
    intro:
      "Aperçu structuré des 10 modèles réels identifiés lors de l'audit visuel de /articles, avec leurs véritables appellations commerciales. Les prix réels et stocks persistés seront connectés à PostgreSQL en Phase 2.",
    demoBannerTitle: "Mode fondationnel (avant connexion base de données Phase 2)",
    demoBannerBody:
      "Aucun stock ni prix commercial fictif n'est affiché comme réel. Les tarifs définitifs en FCFA et disponibilités par pointure seront renseignés par le propriétaire via l'administration.",
    auditedTitle: "Pièces identifiées dans /articles",
    auditedSubtitle: "Noms commerciaux vérifiés visuellement · Doublons SHA-256 exclus automatiquement",
    verifiedPhoto: "Photo originale auditée",
    qualityAlert: "Vérification qualité requise",
    allCategories: "Toutes les lignes",
    filterByCategory: "Filtrer par univers",
    resultsCount: "pièce(s) répertoriée(s)",
    colorsLabel: "Coloris observés",
    priceOnRequest: "Tarif FCFA à définir en Phase 2",
  },
  aboutPage: {
    eyebrow: "LA MAISON ZAPATA",
    heading: "L'audace du Cameroun, les standards du luxe mondial.",
    lead: "ZAPATA Shop naît d'une ambition claire : élever l'expérience e-commerce de mode en Afrique centrale vers un niveau d'exigence, de fiabilité et de raffinement irréprochable.",
    manifestoTitle: "Notre signature : L'Or dans la Nuit",
    manifestoBody:
      "Le noir profond met en valeur la matière, la coupe et la couleur réelle de chaque pièce. L'or souligne l'essentiel avec retenue. Chaque interaction est fluide, lisible et respectueuse du temps et des données mobiles de nos clients.",
    marketsTitle: "Ancrage Cameroun, rayonnement Afrique & Europe",
    marketsBody:
      "De Douala et Yaoundé jusqu'aux capitales africaines et européennes, ZAPATA Shop prépare une expérience unifiée : paiement local Mobile Money (Orange Money, MTN MoMo), carte bancaire, paiement à la livraison et suivi transparent.",
    commitmentsTitle: "Nos engagements techniques et commerciaux",
    commitments: [
      "Authenticité des appellations modèles et transparence sur l'origine de chaque visuel.",
      "Tarification claire en FCFA (XAF sans décimales), avec conversion transparente EUR et USD.",
      "Accessibilité WCAG 2.2 AA, navigation clavier complète et confort sur tous les écrans mobiles.",
      "Sécurité serveur stricte pour les commandes, promotions, paiements et données clients.",
    ],
  },
  offlinePage: {
    eyebrow: "MODE HORS-LIGNE PWA",
    heading: "Connexion momentanément interrompue",
    description:
      "Vous êtes actuellement hors ligne. Les pages déjà visitées restent consultables en cache. Dès le retour du réseau, actualisez pour retrouver les disponibilités en direct.",
    retry: "Réessayer la connexion",
    goHome: "Retour à l'accueil",
  },
  errors: {
    notFoundCode: "404",
    notFoundTitle: "Cette pièce ou cette page est introuvable",
    notFoundDescription:
      "Le lien suivi n'existe plus ou a été déplacé. Revenez à l'accueil ou explorez le catalogue ZAPATA Shop.",
    backHome: "Retour à l'accueil",
    genericTitle: "Une erreur inattendue est survenue",
    genericDescription:
      "L'application a intercepté une anomalie. Vous pouvez relancer l'affichage ou revenir à l'accueil.",
    retry: "Réessayer",
  },
  loading: {
    label: "Chargement de ZAPATA Shop…",
  },
  footer: {
    tagline:
      "Maison de mode premium basée au Cameroun. Élégance contemporaine, transparence commerciale et exigence technique.",
    navigationTitle: "Navigation",
    marketsTitle: "Marchés & Devises",
    marketsList: [
      "Cameroun (FCFA / XAF)",
      "Afrique Centrale & de l'Ouest",
      "Europe (EUR)",
      "International (USD)",
    ],
    legalNote: "Architecture Phase 1 · Fondations, Identité & Design System",
    copyright: "ZAPATA Shop. Tous droits réservés.",
  },
};
