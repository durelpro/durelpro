import type { Dictionary } from "./types";

export const enDictionary: Dictionary = {
  meta: {
    title: "ZAPATA Shop — African Premium Fashion | Cameroon · Africa · Europe",
    description:
      "Cameroon-based premium fashion house: curated sneakers, luxury footwear, contemporary ready-to-wear, modern traditional attire, fragrances and accessories.",
  },
  skipToContent: "Skip to main content",
  nav: {
    home: "Home",
    catalogue: "Catalog",
    search: "Search",
    collections: "Collections",
    newArrivals: "New In",
    trending: "Trending",
    promotions: "Promotions",
    wishlist: "Wishlist",
    cart: "Cart",
    about: "The House",
    designSystem: "Identity & Design",
    account: "Account",
    openMenu: "Open menu",
    closeMenu: "Close menu",
  },
  controls: {
    themeLabel: "Visual theme",
    themeDark: "Night & Gold",
    themeLight: "Ivory",
    themePromo: "Promo Edition",
    languageLabel: "Language",
    currencyLabel: "Currency",
  },
  hero: {
    eyebrow: "PREMIUM FASHION HOUSE · CAMEROON",
    titleLine1: "Gold in",
    titleAccent: "the Night.",
    subtitle:
      "A curated selection of sought-after sneakers, artisanal footwear, contemporary ready-to-wear and modern African tailoring — crafted for Cameroon, Africa and Europe.",
    ctaCatalogue: "Explore audited pieces",
    ctaDesignSystem: "Explore brand identity",
    marketsLabel: "Markets served",
    marketsValue: "Cameroon · Africa · Europe",
    currencyNote: "Native XAF pricing (zero decimals) · Administrable EUR/USD conversion",
  },
  pillars: {
    heading: "Built for real Cameroonian & international commerce",
    subheading:
      "Every technical and visual choice delivers international luxury refinement over real-world mobile networks.",
    items: [
      {
        badge: "MOBILE-FIRST",
        title: "Fast even on constrained mobile networks",
        description:
          "Lean architecture, WebP/AVIF imagery, PWA offline caching and calibrated motion that respects mobile data budgets.",
      },
      {
        badge: "TRANSPARENCY",
        title: "No misleading visuals, no fabricated stock",
        description:
          "Owner photography always comes first. Any future AI-generated illustrative visuals are explicitly labeled.",
      },
      {
        badge: "EXCELLENCE",
        title: "Contemporary African luxury",
        description:
          "A signature 'Gold in the Night' art direction meeting WCAG 2.2 AA accessibility — never a generic template.",
      },
    ],
  },
  categoriesSection: {
    eyebrow: "EXTENSIBLE UNIVERSE",
    heading: "A complete wardrobe, from streetwear to formal",
    description:
      "ZAPATA Shop's taxonomy is structured to support every fashion and lifestyle line, fully administrable starting in Phase 2.",
    note: "Taxonomy prepared for PostgreSQL / Prisma schema (Phase 2).",
  },
  statusSection: {
    eyebrow: "VERIFIED PROGRESS",
    heading: "Phase 1 foundations live",
    phase1Label: "Delivered in Phase 1",
    phase1Desc:
      "'Gold in the Night' Design System, 3 original logo concepts + final identity, accessible UI kit, dark/light/promo themes, FR/EN i18n, XAF/EUR/USD formatting and PWA offline support.",
    nextPhaseLabel: "Next step: Phase 2",
    nextPhaseDesc:
      "PostgreSQL + Prisma database, Auth.js authentication (5 RBAC roles), full product catalog, color/size variants and real inventory.",
    auditVerified: "10 unique models identified and verified in /articles",
  },
  cataloguePage: {
    eyebrow: "AUDITED INVENTORY · PHASE 1",
    heading: "Foundational catalog",
    intro:
      "Structured preview of the 10 real items identified during the visual audit of /articles, using their verified model names. Real XAF pricing and live inventory connect to PostgreSQL in Phase 2.",
    demoBannerTitle: "Foundational mode (prior to Phase 2 database integration)",
    demoBannerBody:
      "No fabricated stock or fictional prices are presented as real. Official XAF prices and per-size availability will be entered by the store owner in the admin suite.",
    auditedTitle: "Pieces identified in /articles",
    auditedSubtitle: "Visually verified model names · SHA-256 duplicates automatically excluded",
    verifiedPhoto: "Audited original photo",
    qualityAlert: "Quality review required",
    allCategories: "All universes",
    filterByCategory: "Filter by universe",
    resultsCount: "item(s) cataloged",
    colorsLabel: "Observed colorways",
    priceOnRequest: "XAF price to be set in Phase 2",
  },
  aboutPage: {
    eyebrow: "HOUSE OF ZAPATA",
    heading: "Cameroonian boldness, global luxury standards.",
    lead: "ZAPATA Shop was created with a clear ambition: raising fashion e-commerce in Central Africa to an uncompromising level of craft, reliability and elegance.",
    manifestoTitle: "Our signature: Gold in the Night",
    manifestoBody:
      "Deep black highlights texture, cut and authentic colorway. Gold punctuates what matters with restraint. Every interaction is crisp, legible and respectful of our clients' mobile data.",
    marketsTitle: "Rooted in Cameroon, reaching Africa & Europe",
    marketsBody:
      "From Douala and Yaoundé to African and European capitals, ZAPATA Shop prepares a unified journey: local Mobile Money (Orange Money, MTN MoMo), bank cards, cash on delivery and transparent tracking.",
    commitmentsTitle: "Our technical and commercial commitments",
    commitments: [
      "Accurate model naming and complete transparency regarding every product visual.",
      "Clear XAF pricing (no decimals) alongside transparent EUR and USD conversion.",
      "WCAG 2.2 AA accessibility, full keyboard navigation and mobile-first ergonomics.",
      "Strict server-side security for orders, promotions, payments and personal data.",
    ],
  },
  offlinePage: {
    eyebrow: "PWA OFFLINE MODE",
    heading: "Connection temporarily unavailable",
    description:
      "You are currently offline. Previously visited pages remain available from cache. Once your connection returns, reload to see live availability.",
    retry: "Retry connection",
    goHome: "Back to home",
  },
  errors: {
    notFoundCode: "404",
    notFoundTitle: "This piece or page could not be found",
    notFoundDescription:
      "The link you followed no longer exists or has moved. Return home or explore the ZAPATA Shop catalog.",
    backHome: "Back to home",
    genericTitle: "An unexpected error occurred",
    genericDescription:
      "The application caught an error. You can retry loading this view or return to the homepage.",
    retry: "Try again",
  },
  loading: {
    label: "Loading ZAPATA Shop…",
  },
  footer: {
    tagline:
      "Cameroon-based premium fashion house. Contemporary elegance, commercial honesty and engineering rigor.",
    navigationTitle: "Navigation",
    marketsTitle: "Markets & Currencies",
    marketsList: [
      "Cameroon (FCFA / XAF)",
      "Central & West Africa",
      "Europe (EUR)",
      "International (USD)",
    ],
    legalNote: "Phase 1 Architecture · Foundations, Identity & Design System",
    copyright: "ZAPATA Shop. All rights reserved.",
  },
};
