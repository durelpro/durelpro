import {
  DeliveryStatus,
  NotificationChannel,
  OrderStatus,
  PaymentMode,
  PaymentProvider,
  PaymentStatus,
  ProductStatus,
  RoleCode,
} from "@prisma/client";
import { z } from "zod";

export const updateProductAdminSchema = z.object({
  name: z.string().trim().min(2).max(160).optional(),
  brand: z.string().trim().min(1).max(100).optional(),
  descriptionFr: z.string().trim().min(5).max(3000).optional(),
  descriptionEn: z.string().trim().max(3000).nullable().optional(),
  categoryId: z.string().trim().min(1).optional(),
  basePriceXaf: z.number().int().min(0).max(50_000_000).nullable().optional(),
  compareAtPriceXaf: z.number().int().min(0).max(50_000_000).nullable().optional(),
  status: z.nativeEnum(ProductStatus).optional(),
  isFeatured: z.boolean().optional(),
});

export const createVariantAdminSchema = z.object({
  sku: z.string().trim().min(2).max(64),
  colorName: z.string().trim().min(1).max(60),
  colorHex: z
    .string()
    .trim()
    .regex(/^#[0-9A-Fa-f]{6}$/, "Code couleur hexadécimal requis (#RRGGBB)."),
  size: z.string().trim().min(1).max(32),
  priceXaf: z.number().int().min(0).max(50_000_000),
  quantity: z.number().int().min(0).max(100_000).default(0),
  lowStockThreshold: z.number().int().min(0).max(1000).default(3),
  isAvailable: z.boolean().default(true),
});

export const updateVariantAdminSchema = z.object({
  priceXaf: z.number().int().min(0).max(50_000_000).optional(),
  colorName: z.string().trim().min(1).max(60).optional(),
  colorHex: z
    .string()
    .trim()
    .regex(/^#[0-9A-Fa-f]{6}$/, "Code couleur hexadécimal requis (#RRGGBB).")
    .optional(),
  size: z.string().trim().min(1).max(32).optional(),
  isAvailable: z.boolean().optional(),
  lowStockThreshold: z.number().int().min(0).max(1000).optional(),
});

export const createProductImageAdminSchema = z.object({
  url: z
    .string()
    .trim()
    .min(1)
    .max(700_000, "L'image encodée est trop volumineuse.")
    .refine(
      (v) =>
        v.startsWith("/") ||
        v.startsWith("https://") ||
        /^data:image\/(webp|jpeg|jpg|png|avif);base64,[A-Za-z0-9+/=]+$/.test(v),
      "L'URL de l'image doit commencer par /, https:// ou provenir de l'upload photo."
    ),
  alt: z.string().trim().min(2).max(200),
  colorName: z.string().trim().max(60).nullable().optional(),
  variantId: z.string().trim().min(1).nullable().optional(),
  width: z.number().int().positive().nullable().optional(),
  height: z.number().int().positive().nullable().optional(),
  sha256: z.string().trim().max(64).nullable().optional(),
  isPrimary: z.boolean().default(false),
  isAiGenerated: z.boolean().default(false),
  qualityAlert: z.string().trim().max(300).nullable().optional(),
});

export const updateCategoryAdminSchema = z.object({
  nameFr: z.string().trim().min(2).max(100).optional(),
  nameEn: z.string().trim().min(2).max(100).optional(),
  descriptionFr: z.string().trim().max(500).nullable().optional(),
  descriptionEn: z.string().trim().max(500).nullable().optional(),
  groupKey: z.string().trim().min(1).max(40).optional(),
  sortOrder: z.number().int().min(0).max(999).optional(),
  isActive: z.boolean().optional(),
});

export const updateOrderStatusAdminSchema = z.object({
  status: z.nativeEnum(OrderStatus),
  note: z.string().trim().max(500).optional(),
});

export const updatePaymentStatusAdminSchema = z.object({
  status: z.nativeEnum(PaymentStatus),
  externalRef: z.string().trim().max(120).optional(),
});

export const updateUserAdminSchema = z.object({
  roleCode: z.nativeEnum(RoleCode).optional(),
  isActive: z.boolean().optional(),
  name: z.string().trim().min(1).max(120).optional(),
  phone: z.string().trim().max(30).nullable().optional(),
});

export const moderateReviewAdminSchema = z.object({
  isPublished: z.boolean(),
});

export const answerQuestionAdminSchema = z.object({
  answer: z.string().trim().min(2).max(1500).optional(),
  isPublished: z.boolean().optional(),
});

export const updateDeliveryAdminSchema = z.object({
  status: z.nativeEnum(DeliveryStatus).optional(),
  courierId: z.string().trim().min(1).nullable().optional(),
  confirmationNote: z.string().trim().max(400).nullable().optional(),
  incidentNote: z.string().trim().max(400).nullable().optional(),
  estimatedAt: z.string().datetime().nullable().optional(),
});

const shippingMethodOverrideSchema = z.object({
  feeXaf: z.number().int().min(0).max(1_000_000).optional(),
  freeAboveXaf: z.number().int().min(0).max(50_000_000).nullable().optional(),
  etaFr: z.string().trim().min(2).max(120).optional(),
  etaEn: z.string().trim().min(2).max(120).optional(),
  enabled: z.boolean().optional(),
});

export const updateStoreSettingsAdminSchema = z.object({
  storeName: z.string().trim().min(2).max(100).optional(),
  defaultLocale: z.enum(["fr", "en"]).optional(),
  defaultCurrency: z.enum(["XAF", "EUR", "USD"]).optional(),
  fxEurToXaf: z.number().positive().max(100_000).optional(),
  fxUsdToXaf: z.number().positive().max(100_000).optional(),
  whatsappNumber: z
    .string()
    .trim()
    .max(30)
    .regex(/^(\+?[0-9\s-]{6,25})?$/, "Numéro WhatsApp invalide.")
    .nullable()
    .optional(),
  aiProvider: z.enum(["none", "gemini", "openai"]).optional(),
  paymentMode: z.nativeEnum(PaymentMode).optional(),
  enabledPaymentProviders: z
    .array(z.nativeEnum(PaymentProvider))
    .min(1, "Au moins un moyen de paiement doit rester actif.")
    .optional(),
  shippingConfig: z
    .object({
      PICKUP_DOUALA: shippingMethodOverrideSchema.optional(),
      CAMEROON_MAJOR: shippingMethodOverrideSchema.optional(),
      CAMEROON_CEMAC: shippingMethodOverrideSchema.optional(),
      EUROPE_INTL: shippingMethodOverrideSchema.optional(),
    })
    .optional(),
});

export const createNotificationAdminSchema = z.object({
  userId: z.string().trim().min(1),
  channel: z.nativeEnum(NotificationChannel).default(NotificationChannel.IN_APP),
  title: z.string().trim().min(2).max(140),
  body: z.string().trim().min(2).max(1000),
  linkUrl: z
    .string()
    .trim()
    .max(300)
    .refine(
      (v) => !v || v.startsWith("/"),
      "Le lien de notification doit être une route interne commençant par /."
    )
    .optional(),
});

export type UpdateProductAdminInput = z.infer<typeof updateProductAdminSchema>;
export type CreateVariantAdminInput = z.infer<typeof createVariantAdminSchema>;
export type UpdateVariantAdminInput = z.infer<typeof updateVariantAdminSchema>;
export type CreateProductImageAdminInput = z.infer<typeof createProductImageAdminSchema>;
export type UpdateCategoryAdminInput = z.infer<typeof updateCategoryAdminSchema>;
export type UpdateOrderStatusAdminInput = z.infer<typeof updateOrderStatusAdminSchema>;
export type UpdatePaymentStatusAdminInput = z.infer<typeof updatePaymentStatusAdminSchema>;
export type UpdateUserAdminInput = z.infer<typeof updateUserAdminSchema>;
export type ModerateReviewAdminInput = z.infer<typeof moderateReviewAdminSchema>;
export type AnswerQuestionAdminInput = z.infer<typeof answerQuestionAdminSchema>;
export type UpdateDeliveryAdminInput = z.infer<typeof updateDeliveryAdminSchema>;
export type UpdateStoreSettingsAdminInput = z.infer<typeof updateStoreSettingsAdminSchema>;
export type CreateNotificationAdminInput = z.infer<typeof createNotificationAdminSchema>;
