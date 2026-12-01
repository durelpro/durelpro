import { z } from "zod";

export const createCategorySchema = z.object({
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .min(2)
    .max(64)
    .regex(/^[a-z0-9-]+$/, "Le slug ne doit contenir que des lettres minuscules, chiffres et tirets."),
  nameFr: z.string().trim().min(2).max(100),
  nameEn: z.string().trim().min(2).max(100),
  descriptionFr: z.string().trim().max(500).optional(),
  descriptionEn: z.string().trim().max(500).optional(),
  groupKey: z.string().trim().min(2).max(40).default("general"),
  parentId: z.string().cuid().optional().nullable(),
  sortOrder: z.number().int().min(0).default(0),
});

export const variantInputSchema = z.object({
  sku: z
    .string()
    .trim()
    .toUpperCase()
    .min(3)
    .max(48)
    .regex(/^[A-Z0-9-]+$/, "SKU invalide (majuscules, chiffres et tirets uniquement)."),
  colorName: z.string().trim().min(2).max(60),
  colorHex: z
    .string()
    .trim()
    .regex(/^#[0-9A-Fa-f]{6}$/, "Code couleur hexadécimal requis (#RRGGBB)."),
  size: z.string().trim().min(1).max(32),
  priceXaf: z.number().int().min(0, "Le prix XAF doit être un entier positif ou nul."),
  isAvailable: z.boolean().default(true),
  quantity: z.number().int().min(0, "Le stock ne peut pas être négatif.").default(0),
  lowStockThreshold: z.number().int().min(0).default(3),
});

export const productImageUrlSchema = z
  .string()
  .trim()
  .min(1)
  .max(700_000, "L'image encodée est trop volumineuse (max 500 Ko après optimisation).")
  .refine(
    (v) =>
      v.startsWith("/") ||
      v.startsWith("https://") ||
      /^data:image\/(webp|jpeg|jpg|png|avif);base64,[A-Za-z0-9+/=]+$/.test(v),
    "L'URL de l'image doit commencer par /, https:// ou provenir de l'upload photo."
  );

export const productImageInputSchema = z.object({
  url: productImageUrlSchema,
  alt: z.string().trim().min(2).max(200),
  colorName: z.string().trim().max(60).nullable().optional(),
  width: z.number().int().positive().nullable().optional(),
  height: z.number().int().positive().nullable().optional(),
  sha256: z.string().trim().max(64).nullable().optional(),
  isPrimary: z.boolean().default(false),
  isAiGenerated: z.boolean().default(false),
});

export const createProductSchema = z.object({
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9-]+$/),
  name: z.string().trim().min(2).max(160),
  brand: z.string().trim().min(1).max(80),
  descriptionFr: z.string().trim().min(5).max(3000),
  descriptionEn: z.string().trim().max(3000).optional(),
  basePriceXaf: z.number().int().min(0).nullable().optional(),
  compareAtPriceXaf: z.number().int().min(0).nullable().optional(),
  status: z.enum(["DRAFT", "ACTIVE", "ARCHIVED"]).default("DRAFT"),
  isFeatured: z.boolean().default(false),
  categoryId: z.string().cuid(),
  variants: z.array(variantInputSchema).min(1, "Au moins une variante est requise."),
  images: z.array(productImageInputSchema).max(12).optional(),
});

export const adjustInventorySchema = z.object({
  delta: z.number().int().refine((v) => v !== 0, "Le delta doit être non nul."),
  reason: z.string().trim().min(2).max(200),
});

export type CreateCategoryInput = z.infer<typeof createCategorySchema>;
export type CreateProductInput = z.infer<typeof createProductSchema>;
export type AdjustInventoryInput = z.infer<typeof adjustInventorySchema>;
