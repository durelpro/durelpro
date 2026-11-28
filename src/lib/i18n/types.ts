export type Locale = "fr" | "en";

export const SUPPORTED_LOCALES: readonly Locale[] = ["fr", "en"] as const;
export const DEFAULT_LOCALE: Locale = "fr";

export interface Dictionary {
  meta: {
    title: string;
    description: string;
  };
  skipToContent: string;
  nav: {
    home: string;
    catalogue: string;
    search: string;
    collections: string;
    newArrivals: string;
    trending: string;
    promotions: string;
    wishlist: string;
    cart: string;
    about: string;
    designSystem: string;
    account: string;
    openMenu: string;
    closeMenu: string;
  };
  controls: {
    themeLabel: string;
    themeDark: string;
    themeLight: string;
    themePromo: string;
    languageLabel: string;
    currencyLabel: string;
  };
  hero: {
    eyebrow: string;
    titleLine1: string;
    titleAccent: string;
    subtitle: string;
    ctaCatalogue: string;
    ctaDesignSystem: string;
    marketsLabel: string;
    marketsValue: string;
    currencyNote: string;
  };
  pillars: {
    heading: string;
    subheading: string;
    items: ReadonlyArray<{
      badge: string;
      title: string;
      description: string;
    }>;
  };
  categoriesSection: {
    eyebrow: string;
    heading: string;
    description: string;
    note: string;
  };
  statusSection: {
    eyebrow: string;
    heading: string;
    phase1Label: string;
    phase1Desc: string;
    nextPhaseLabel: string;
    nextPhaseDesc: string;
    auditVerified: string;
  };
  cataloguePage: {
    eyebrow: string;
    heading: string;
    intro: string;
    demoBannerTitle: string;
    demoBannerBody: string;
    auditedTitle: string;
    auditedSubtitle: string;
    verifiedPhoto: string;
    qualityAlert: string;
    allCategories: string;
    filterByCategory: string;
    resultsCount: string;
    colorsLabel: string;
    priceOnRequest: string;
  };
  aboutPage: {
    eyebrow: string;
    heading: string;
    lead: string;
    manifestoTitle: string;
    manifestoBody: string;
    marketsTitle: string;
    marketsBody: string;
    commitmentsTitle: string;
    commitments: readonly string[];
  };
  offlinePage: {
    eyebrow: string;
    heading: string;
    description: string;
    retry: string;
    goHome: string;
  };
  errors: {
    notFoundCode: string;
    notFoundTitle: string;
    notFoundDescription: string;
    backHome: string;
    genericTitle: string;
    genericDescription: string;
    retry: string;
  };
  loading: {
    label: string;
  };
  footer: {
    tagline: string;
    navigationTitle: string;
    marketsTitle: string;
    marketsList: readonly string[];
    legalNote: string;
    copyright: string;
  };
}
