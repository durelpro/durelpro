import { z } from "zod";

export const SHIPPING_METHODS = [
  "PICKUP_DOUALA",
  "CAMEROON_MAJOR",
  "CAMEROON_CEMAC",
  "EUROPE_INTL",
] as const;

export type ShippingMethodCode = (typeof SHIPPING_METHODS)[number];

export const PAYMENT_PROVIDERS = [
  "ORANGE_MONEY",
  "MTN_MOMO",
  "CARD",
  "CASH_ON_DELIVERY",
  "OTHER",
] as const;

export type PaymentProviderCode = (typeof PAYMENT_PROVIDERS)[number];

export const addCartItemSchema = z.object({
  variantId: z.string().cuid(),
  quantity: z.number().int().min(1).max(20).default(1),
});

export const updateCartItemSchema = z.object({
  variantId: z.string().cuid(),
  quantity: z.number().int().min(0).max(20),
});

export const removeCartItemSchema = z.object({
  variantId: z.string().cuid(),
});

export const createOrderSchema = z.object({
  customerName: z.string().trim().min(2, "Nom complet requis.").max(100),
  customerEmail: z
    .string()
    .trim()
    .toLowerCase()
    .email("Adresse e-mail invalide.")
    .optional()
    .or(z.literal("")),
  customerPhone: z
    .string()
    .trim()
    .min(8, "Numéro de téléphone valide requis (Cameroun/International).")
    .max(24),
  country: z.string().trim().min(2).max(60).default("Cameroun"),
  city: z.string().trim().min(2, "Ville requise.").max(80),
  neighborhood: z
    .string()
    .trim()
    .min(2, "Quartier requis.")
    .max(120),
  landmark: z.string().trim().max(200).optional().or(z.literal("")),
  customerLat: z.number().finite().min(-90).max(90).nullable().optional(),
  customerLng: z.number().finite().min(-180).max(180).nullable().optional(),
  shippingMethod: z.enum(SHIPPING_METHODS),
  paymentProvider: z.enum(PAYMENT_PROVIDERS),
  promoCode: z.string().trim().max(32).optional().or(z.literal("")),
  displayCurrency: z.enum(["XAF", "EUR", "USD"]).default("XAF"),
  notes: z.string().trim().max(500).optional().or(z.literal("")),
});

export const updatePaymentSettingsSchema = z.object({
  paymentMode: z.enum(["SANDBOX", "PRODUCTION"]).optional(),
  enabledPaymentProviders: z.array(z.enum(PAYMENT_PROVIDERS)).min(1).optional(),
});

export const cancelOrderSchema = z.object({
  reason: z.string().trim().min(3).max(300).default("Annulation demandée"),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;
export type UpdatePaymentSettingsInput = z.infer<
  typeof updatePaymentSettingsSchema
>;
