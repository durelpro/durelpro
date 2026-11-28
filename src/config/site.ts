export interface CategoryDefinition {
  readonly slug: string;
  readonly nameFr: string;
  readonly nameEn: string;
  readonly group: "vetements" | "chaussures" | "accessoires";
}

export interface AuditedArticleRecord {
  readonly id: string;
  readonly sourceFile: string;
  readonly sha256Short: string;
  readonly modelName: string;
  readonly brand: string;
  readonly categorySlug: string;
  readonly styleNoteFr: string;
  readonly styleNoteEn: string;
  readonly colorways: ReadonlyArray<{
    readonly name: string;
    readonly hex: string;
  }>;
  readonly qualityAlertFr?: string;
  readonly qualityAlertEn?: string;
  readonly dimensions: string;
  readonly isAiGenerated: false;
}

export const SITE_CONFIG = {
  name: "ZAPATA Shop",
  taglineFr: "L'Or dans la Nuit — Mode Premium Africaine",
  taglineEn: "Gold in the Night — African Premium Fashion",
  baseCountry: "Cameroun",
  markets: ["Cameroun", "Afrique", "Europe"] as const,
  defaultLocale: "fr" as const,
  defaultCurrency: "XAF" as const,
};

export const CATALOG_CATEGORIES: readonly CategoryDefinition[] = [
  { slug: "baskets", nameFr: "Baskets & Sneakers", nameEn: "Sneakers", group: "chaussures" },
  { slug: "chaussures-luxe", nameFr: "Chaussures & Mocassins", nameEn: "Luxury Footwear", group: "chaussures" },
  { slug: "boots-sandales", nameFr: "Boots & Sandales", nameEn: "Boots & Sandals", group: "chaussures" },
  { slug: "hommes", nameFr: "Vêtements Hommes", nameEn: "Menswear", group: "vetements" },
  { slug: "femmes", nameFr: "Vêtements Femmes", nameEn: "Womenswear", group: "vetements" },
  { slug: "enfants", nameFr: "Vêtements Enfants", nameEn: "Kidswear", group: "vetements" },
  { slug: "unisexe", nameFr: "Unisexe", nameEn: "Unisex", group: "vetements" },
  { slug: "streetwear", nameFr: "Streetwear", nameEn: "Streetwear", group: "vetements" },
  { slug: "sportswear", nameFr: "Sportswear", nameEn: "Sportswear", group: "vetements" },
  { slug: "formalwear", nameFr: "Formalwear", nameEn: "Formalwear", group: "vetements" },
  { slug: "traditionnel-moderne", nameFr: "Tenues Traditionnelles Modernes", nameEn: "Modern Traditional Attire", group: "vetements" },
  { slug: "parfums", nameFr: "Parfums", nameEn: "Fragrances", group: "accessoires" },
  { slug: "bijoux-montres", nameFr: "Bijoux & Montres", nameEn: "Jewelry & Watches", group: "accessoires" },
  { slug: "accessoires-lifestyle", nameFr: "Accessoires & Lifestyle", nameEn: "Accessories & Lifestyle", group: "accessoires" },
] as const;

/**
 * Accurate catalog inventory audited from /articles during Phase 0.
 * Original photos remain untouched in /articles (no prices or stock invented).
 */
export const AUDITED_ARTICLES: readonly AuditedArticleRecord[] = [
  {
    id: "art-01",
    sourceFile: "articles/1.jpg",
    sha256Short: "5eae0fefa0b3",
    modelName: "Nike V5 RNR (Multi-Coloris)",
    brand: "Nike",
    categorySlug: "baskets",
    styleNoteFr: "Runner rétro-tech Y2K présentée en 3 coloris (Vert Sapin, Blanc/Rouge/Bleu, Mauve). Référence exacte à reconfirmer sur étiquette.",
    styleNoteEn: "Y2K retro-tech runner shown in 3 colorways (Pine Green, White/Red/Royal, Mauve). Exact SKU to be confirmed on box label.",
    colorways: [
      { name: "Vert Sapin", hex: "#2E5A4C" },
      { name: "Blanc / Rouge / Bleu", hex: "#E6E8EE" },
      { name: "Mauve Poudré", hex: "#9E8292" },
    ],
    dimensions: "384 × 512",
    isAiGenerated: false,
  },
  {
    id: "art-02",
    sourceFile: "articles/2.jpg",
    sha256Short: "80a7f1d3790d",
    modelName: "Supreme × Nike Air Max Dn « Black »",
    brand: "Nike × Supreme",
    categorySlug: "baskets",
    styleNoteFr: "Collaboration streetwear noire à 4 capsules Dynamic Air, lettrage tonal réfléchissant et lacets verts supplémentaires.",
    styleNoteEn: "Black streetwear collaboration featuring 4 Dynamic Air tubes, tonal reflective branding and extra green laces.",
    colorways: [
      { name: "Noir Obsidienne", hex: "#141416" },
      { name: "Vert Forêt (Lacets)", hex: "#2D5A3D" },
    ],
    dimensions: "512 × 450",
    isAiGenerated: false,
  },
  {
    id: "art-03",
    sourceFile: "articles/3.jpg",
    sha256Short: "f741d4269fe8",
    modelName: "Nike Air Max Dn « All White / Pure Platinum »",
    brand: "Nike",
    categorySlug: "baskets",
    styleNoteFr: "Silhouette Dynamic Air immaculée à tige texturée haptique et renfort médio-pied gris argent.",
    styleNoteEn: "Triple-white Dynamic Air silhouette with haptic textured upper and metallic silver midfoot shank.",
    colorways: [
      { name: "Blanc Pur", hex: "#F7F7F7" },
      { name: "Platine Argent", hex: "#C5C9CE" },
    ],
    qualityAlertFr: "Badge carrousel « 2/2 » présent sur la photo d'origine — recadrage ou reprise HD recommandé.",
    qualityAlertEn: "Original image contains a '2/2' carousel overlay — cropping or HD reshoot recommended.",
    dimensions: "512 × 510",
    isAiGenerated: false,
  },
  {
    id: "art-04",
    sourceFile: "articles/4.jpg",
    sha256Short: "d66b57dbb29f",
    modelName: "Nike Air Max Dn « Midnight Navy / Wolf Grey »",
    brand: "Nike",
    categorySlug: "baskets",
    styleNoteFr: "Version bleu nuit texturée sur semelle gris loup et contrefort noir contrasté.",
    styleNoteEn: "Midnight navy textured mesh edition on wolf grey midsole with black midfoot support.",
    colorways: [
      { name: "Bleu Nuit", hex: "#2B3A5C" },
      { name: "Gris Loup", hex: "#9AA0A8" },
    ],
    qualityAlertFr: "Badge carrousel « 2/5 » présent sur la photo d'origine.",
    qualityAlertEn: "Original image contains a '2/5' carousel overlay.",
    dimensions: "512 × 499",
    isAiGenerated: false,
  },
  {
    id: "art-05",
    sourceFile: "articles/5.jpg",
    sha256Short: "a127eaf4d362",
    modelName: "NUMERIŚ Atelier « Acrylic Black »",
    brand: "NUMERIŚ",
    categorySlug: "baskets",
    styleNoteFr: "Sneaker basse luxe urbaine noire, bout renforcé cuir grainé, surpiqûres blanches contrastées et lacets larges.",
    styleNoteEn: "Urban luxury low-top black sneaker with pebbled leather toe cap, contrast white stitching and wide laces.",
    colorways: [{ name: "Noir / Surpiqûres Blanches", hex: "#161618" }],
    dimensions: "376 × 512",
    isAiGenerated: false,
  },
  {
    id: "art-06",
    sourceFile: "articles/6.jpg",
    sha256Short: "4c1d2d4f7daf",
    modelName: "J.M. Weston Mocassin 180 Bi-matière Cuir & Veau Velours",
    brand: "J.M. Weston",
    categorySlug: "chaussures-luxe",
    styleNoteFr: "Iconique mocassin de luxe parisien en cuir lisse et veau velours (daim), photographié en Bleu Marine et Noir.",
    styleNoteEn: "Iconic Parisian luxury penny loafer in smooth calfskin and suede, photographed in Navy Blue and Black.",
    colorways: [
      { name: "Bleu Marine", hex: "#1A2947" },
      { name: "Noir", hex: "#111113" },
    ],
    dimensions: "384 × 512",
    isAiGenerated: false,
  },
  {
    id: "art-07",
    sourceFile: "articles/7.jpg",
    sha256Short: "3bef79010e81",
    modelName: "Travis Scott × Air Jordan 1 Retro Low OG « Canary »",
    brand: "Jordan × Travis Scott",
    categorySlug: "baskets",
    styleNoteFr: "Édition collector jaune canari et gris argent à Swoosh inversé bleu royal et semelle gomme.",
    styleNoteEn: "Collector edition in canary yellow and light silver featuring racer blue reverse Swoosh and gum sole.",
    colorways: [
      { name: "Jaune Canari", hex: "#F0CB35" },
      { name: "Bleu Royal", hex: "#1D4ED8" },
    ],
    qualityAlertFr: "Alerte critique : sticker boutique tiers (« Barrio Shop ») + badge « 3/10 » — à remplacer avant mise en vente publique.",
    qualityAlertEn: "Critical alert: third-party shop sticker ('Barrio Shop') + '3/10' badge — must be replaced before live commercial launch.",
    dimensions: "512 × 495",
    isAiGenerated: false,
  },
  {
    id: "art-08",
    sourceFile: "articles/8.jpg",
    sha256Short: "8d393eedc2bc",
    modelName: "Kobe Bryant × Nike Air Force 1 Low Protro « Soft Yellow »",
    brand: "Nike × Kobe",
    categorySlug: "baskets",
    styleNoteFr: "Édition Protro (HV9408-700) cuir jaune doux, liserés contrastés, semelle violette Dusty Amethyst et jeu de lacets multiples.",
    styleNoteEn: "Protro edition (HV9408-700) in soft yellow tumbled leather, Dusty Amethyst outsole and multiple lace sets.",
    colorways: [
      { name: "Jaune Doux", hex: "#F5DF78" },
      { name: "Violet Améthyste", hex: "#63558C" },
    ],
    dimensions: "512 × 371",
    isAiGenerated: false,
  },
  {
    id: "art-09",
    sourceFile: "articles/9.jpg",
    sha256Short: "3377abf98242",
    modelName: "ASICS GEL-Kayano 14 « Pink Glo / Metallic Silver »",
    brand: "ASICS",
    categorySlug: "baskets",
    styleNoteFr: "Runner technique iconique (1201A019-700) associant mesh rose fuchsia vif, empiècements argent métallisé et capsules GEL.",
    styleNoteEn: "Iconic technical runner (1201A019-700) pairing hot fuchsia open mesh, metallic silver overlays and visible GEL cushioning.",
    colorways: [
      { name: "Rose Fuchsia", hex: "#E61B85" },
      { name: "Argent Métallisé", hex: "#B9BFC7" },
    ],
    dimensions: "384 × 512",
    isAiGenerated: false,
  },
  {
    id: "art-10",
    sourceFile: "articles/10.jpg",
    sha256Short: "5b28ec51af0c",
    modelName: "adidas Running « Shadow Navy / Cloud White »",
    brand: "adidas",
    categorySlug: "baskets",
    styleNoteFr: "Basket de running bleu marine et blanc à semelle intermédiaire sculptée épaisse (lignée Questar 3 / Duramo SL — référence exacte à confirmer).",
    styleNoteEn: "Navy blue and white mesh runner with thick sculpted midsole (Questar 3 / Duramo SL line — exact SKU to confirm).",
    colorways: [
      { name: "Bleu Marine", hex: "#1B2B4B" },
      { name: "Blanc Nuage", hex: "#F4F5F7" },
    ],
    dimensions: "384 × 512",
    isAiGenerated: false,
  },
] as const;
