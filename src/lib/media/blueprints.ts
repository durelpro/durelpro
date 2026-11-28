import type { ImageGenerationRequest } from "./providers";

export interface IllustrativeCatalogBlueprint extends ImageGenerationRequest {
  readonly slug: string;
  readonly descriptionFr: string;
  readonly descriptionEn: string;
  readonly indicativePriceXaf: number;
  readonly colorways: ReadonlyArray<{
    readonly name: string;
    readonly hex: string;
  }>;
  readonly sizes: readonly string[];
}

/**
 * Curated illustrative catalog expansion items for categories not yet covered
 * by the owner's 10 original shoe photographs in /articles.
 * Saved in /articles/generes/ and strictly marked isAiGenerated = true & isDemoData = true.
 */
export const ILLUSTRATIVE_BLUEPRINTS: readonly IllustrativeCatalogBlueprint[] = [
  {
    id: "gen-01",
    slug: "ensemble-boubou-tailleur-ndop-royal",
    filename: "boubou-tailleur-ndop-royal.svg",
    modelName: "Ensemble Boubou Tailleur Ndop Royal",
    brand: "ZAPATA Atelier",
    categorySlug: "traditionnel-moderne",
    presentationMode: "invisible-mannequin",
    prompt: "Contemporary Cameroonian tailored royal boubou in midnight obsidian cotton with gold Ndop geometric embroidery, studio dark background",
    palette: ["#15161D", "#D4AF37", "#E7C86E"],
    silhouette: "boubou",
    descriptionFr:
      "Tunique ample structurée en coton lourd noir obsidienne rehaussée de broderies géométriques dorées inspirées du textile Ndop camerounais. Visuel illustratif.",
    descriptionEn:
      "Structured obsidian heavyweight cotton tunic accented with gold geometric embroidery inspired by Cameroonian Ndop textile heritage. Illustrative visual.",
    indicativePriceXaf: 145000,
    colorways: [
      { name: "Noir Obsidienne & Or", hex: "#141419" },
      { name: "Bleu Nuit Royal", hex: "#14213D" },
    ],
    sizes: ["M", "L", "XL"],
  },
  {
    id: "gen-02",
    slug: "costume-croise-obsidienne-douala",
    filename: "costume-croise-obsidienne-douala.svg",
    modelName: "Costume Croisé Obsidienne Douala",
    brand: "ZAPATA Tailoring",
    categorySlug: "formalwear",
    presentationMode: "hanger",
    prompt: "Double-breasted obsidian black tropical wool suit with subtle gold buttons and camel pocket square on luxury brass hanger",
    palette: ["#121216", "#D4AF37", "#C19A6B"],
    silhouette: "suit",
    descriptionFr:
      "Coupe croisée architecturale en laine froide respirante adaptée aux climats tropicaux et aux soirées de gala. Visuel illustratif.",
    descriptionEn:
      "Architectural double-breasted suit in breathable tropical wool crafted for warm climates and gala evenings. Illustrative visual.",
    indicativePriceXaf: 220000,
    colorways: [
      { name: "Noir Profond", hex: "#09090B" },
      { name: "Marron Chocolat", hex: "#3B2314" },
    ],
    sizes: ["48", "50", "52", "54"],
  },
  {
    id: "gen-03",
    slug: "robe-drapee-soie-or-champagne",
    filename: "robe-drapee-soie-or-champagne.svg",
    modelName: "Robe Drapée Soie & Or Champagne",
    brand: "ZAPATA Couture",
    categorySlug: "femmes",
    presentationMode: "invisible-mannequin",
    prompt: "Evening draped silk gown in deep bordeaux and champagne gold highlights, invisible mannequin luxury studio lighting",
    palette: ["#4A141E", "#D4AF37", "#F5DF99"],
    silhouette: "dress",
    descriptionFr:
      "Silhouette fluide drapée à la taille, déclinée en bordeaux profond avec finitions dorées discrètes pour cérémonies et galas. Visuel illustratif.",
    descriptionEn:
      "Fluid waist-draped evening silhouette in deep bordeaux with subtle gold trim for ceremonies and galas. Illustrative visual.",
    indicativePriceXaf: 165000,
    colorways: [
      { name: "Bordeaux Impérial", hex: "#6E1D2A" },
      { name: "Vert Émeraude", hex: "#115E49" },
    ],
    sizes: ["S", "M", "L"],
  },
  {
    id: "gen-04",
    slug: "hoodie-heavyweight-zapata-nuit",
    filename: "hoodie-heavyweight-zapata-nuit.svg",
    modelName: "Hoodie Heavyweight ZAPATA Nuit",
    brand: "ZAPATA Street",
    categorySlug: "streetwear",
    presentationMode: "hanger",
    prompt: "Oversized 480gsm jet black streetwear hoodie with tonal embroidered gold Z monogram on dark rack",
    palette: ["#18181D", "#D4AF37", "#C19A6B"],
    silhouette: "hoodie",
    descriptionFr:
      "Molleton lourd 480 g/m² coupe boxy contemporaine avec monogramme ZAPATA brodé fil d'or sur la poitrine. Visuel illustratif.",
    descriptionEn:
      "480gsm heavyweight boxy-cut hoodie featuring gold-thread embroidered ZAPATA chest monogram. Illustrative visual.",
    indicativePriceXaf: 65000,
    colorways: [
      { name: "Noir Velours", hex: "#18181D" },
      { name: "Camel Sable", hex: "#C19A6B" },
    ],
    sizes: ["S", "M", "L", "XL"],
  },
  {
    id: "gen-05",
    slug: "eau-de-parfum-oud-ambre-cameroun",
    filename: "parfum-oud-ambre-cameroun.svg",
    modelName: "Eau de Parfum Oud & Ambre 100 ml",
    brand: "ZAPATA Parfums",
    categorySlug: "parfums",
    presentationMode: "flat-lay",
    prompt: "Luxury faceted dark glass perfume flacon with brushed gold cap, oud wood and amber lighting, editorial flat-lay",
    palette: ["#2A1910", "#D4AF37", "#F5DF99"],
    silhouette: "perfume",
    descriptionFr:
      "Sillage boisé ambré mêlant oud profond, épices chaudes et cèdre d'Afrique centrale dans un flacon noir et or. Visuel illustratif.",
    descriptionEn:
      "Woody amber signature blending deep oud, warm spices and Central African cedar in a black-and-gold flacon. Illustrative visual.",
    indicativePriceXaf: 75000,
    colorways: [{ name: "Flacon 100 ml Noir & Or", hex: "#3B2314" }],
    sizes: ["100 ml"],
  },
  {
    id: "gen-06",
    slug: "chronographe-acier-or-solaire",
    filename: "chronographe-acier-or-solaire.svg",
    modelName: "Chronographe Acier & Or Solaire",
    brand: "ZAPATA Horlogerie",
    categorySlug: "bijoux-montres",
    presentationMode: "flat-lay",
    prompt: "Luxury minimalist chronograph watch with obsidian dial, brushed gold bezel and dark leather strap on dark slate",
    palette: ["#15151A", "#D4AF37", "#E7C86E"],
    silhouette: "watch",
    descriptionFr:
      "Boîtier architectural finition or brossé, cadran noir profond et bracelet cuir noir surpiqué. Visuel illustratif.",
    descriptionEn:
      "Architectural brushed-gold case, deep obsidian dial and hand-stitched black leather strap. Illustrative visual.",
    indicativePriceXaf: 185000,
    colorways: [
      { name: "Or Solaire / Cadran Noir", hex: "#D4AF37" },
      { name: "Noir Mat Intégral", hex: "#141419" },
    ],
    sizes: ["41 mm"],
  },
  {
    id: "gen-07",
    slug: "chelsea-boot-cuir-chocolat",
    filename: "chelsea-boot-cuir-chocolat.svg",
    modelName: "Chelsea Boot Cuir Pleine Fleur Chocolat",
    brand: "ZAPATA Souliers",
    categorySlug: "boots-sandales",
    presentationMode: "footwear-pedestal",
    prompt: "Luxury chocolate brown full-grain leather Chelsea boot on dark stone pedestal, studio rim light",
    palette: ["#3B2314", "#D4AF37", "#C19A6B"],
    silhouette: "boot",
    descriptionFr:
      "Bottine Chelsea en cuir pleine fleur marron chocolat, montage cousu robuste et ligne affinée. Visuel illustratif.",
    descriptionEn:
      "Full-grain chocolate leather Chelsea boot with stitched welt construction and sleek silhouette. Illustrative visual.",
    indicativePriceXaf: 115000,
    colorways: [
      { name: "Marron Chocolat", hex: "#3B2314" },
      { name: "Noir Patiné", hex: "#141416" },
    ],
    sizes: ["41", "42", "43", "44"],
  },
  {
    id: "gen-08",
    slug: "sac-weekender-cuir-camel-or",
    filename: "sac-weekender-cuir-camel-or.svg",
    modelName: "Sac Weekender Cuir Grainé Camel",
    brand: "ZAPATA Maroquinerie",
    categorySlug: "accessoires-lifestyle",
    presentationMode: "flat-lay",
    prompt: "Luxury camel pebbled leather weekender travel bag with brushed gold clasp on dark obsidian surface",
    palette: ["#7D5432", "#D4AF37", "#F5DF99"],
    silhouette: "bag",
    descriptionFr:
      "Sac de voyage cabine en cuir grainé camel et fermoirs dorés mats, pensé pour les déplacements Douala–Paris. Visuel illustratif.",
    descriptionEn:
      "Cabin travel bag in pebbled camel leather with matte gold hardware, designed for Douala–Paris journeys. Illustrative visual.",
    indicativePriceXaf: 135000,
    colorways: [
      { name: "Camel Cuir", hex: "#C19A6B" },
      { name: "Noir Obsidienne", hex: "#141419" },
    ],
    sizes: ["Unique"],
  },
] as const;
