import { z } from "zod";

export const stylistRequestSchema = z.object({
  occasion: z
    .enum(["soiree", "bureau", "streetwear", "ceremonie", "sport", "weekend"])
    .default("weekend"),
  style: z
    .enum(["luxe", "urbain", "traditionnel-moderne", "minimaliste", "audacieux"])
    .default("luxe"),
  preferredColors: z.array(z.string().trim().min(1).max(40)).max(5).default([]),
  budgetMaxXaf: z.number().int().min(10000).max(50_000_000).nullable().optional(),
  sizeHint: z.string().trim().max(20).optional(),
});

export const swipeActionSchema = z.object({
  productId: z.string().trim().min(1),
  decision: z.enum(["LIKE", "PASS"]),
  likedProductIds: z.array(z.string().trim().min(1)).max(100).default([]),
  passedProductIds: z.array(z.string().trim().min(1)).max(200).default([]),
  saveToWishlist: z.boolean().default(false),
});

export const redeemPointsSchema = z.object({
  points: z
    .number()
    .int()
    .min(200, "Minimum 200 points requis pour un échange.")
    .max(50_000)
    .refine((n) => n % 100 === 0, "Les points doivent être échangés par tranche de 100."),
});

export const birthdayBonusSchema = z.object({
  birthDate: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Date de naissance attendue au format AAAA-MM-JJ.")
    .optional(),
  claimBonus: z.boolean().default(false),
});

export const applyReferralCodeSchema = z.object({
  code: z
    .string()
    .trim()
    .min(4, "Code de parrainage trop court.")
    .max(32)
    .transform((v) => v.toUpperCase()),
});

export type StylistRequestInput = z.infer<typeof stylistRequestSchema>;
export type SwipeActionInput = z.infer<typeof swipeActionSchema>;
export type RedeemPointsInput = z.infer<typeof redeemPointsSchema>;
export type BirthdayBonusInput = z.infer<typeof birthdayBonusSchema>;
export type ApplyReferralCodeInput = z.infer<typeof applyReferralCodeSchema>;
