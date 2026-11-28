import { z } from "zod";

export const createPromotionSchema = z
  .object({
    code: z
      .string()
      .trim()
      .toUpperCase()
      .min(3)
      .max(32)
      .regex(/^[A-Z0-9_-]+$/, "Code promo invalide (lettres, chiffres, - et _).")
      .optional()
      .nullable(),
    name: z.string().trim().min(2).max(120),
    description: z.string().trim().max(500).optional().nullable(),
    type: z.enum(["PERCENTAGE", "FIXED_XAF"]),
    value: z.number().int().positive("La valeur de remise doit être positive."),
    minOrderXaf: z.number().int().min(0).optional().nullable(),
    maxUses: z.number().int().positive().optional().nullable(),
    startsAt: z.coerce.date().optional().nullable(),
    endsAt: z.coerce.date().optional().nullable(),
    isActive: z.boolean().default(true),
    productId: z.string().cuid().optional().nullable(),
    categoryId: z.string().cuid().optional().nullable(),
  })
  .refine(
    (data) => data.type !== "PERCENTAGE" || (data.value >= 1 && data.value <= 95),
    {
      message: "Une remise en pourcentage doit être comprise entre 1 % et 95 %.",
      path: ["value"],
    }
  )
  .refine(
    (data) => !data.startsAt || !data.endsAt || data.endsAt > data.startsAt,
    {
      message: "La date de fin doit être postérieure à la date de début.",
      path: ["endsAt"],
    }
  );

export const evaluatePromotionSchema = z.object({
  subtotalXaf: z.number().int().min(0),
  code: z.string().trim().max(32).optional(),
  productId: z.string().cuid().optional(),
  categoryId: z.string().cuid().optional(),
});

export const toggleWishlistSchema = z.object({
  productId: z.string().cuid(),
});

export const createReviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  title: z.string().trim().max(120).optional(),
  comment: z
    .string()
    .trim()
    .min(10, "Votre avis doit contenir au moins 10 caractères.")
    .max(1500),
});

export const createQuestionSchema = z.object({
  authorName: z.string().trim().min(2).max(80).optional(),
  question: z
    .string()
    .trim()
    .min(8, "Veuillez formuler une question d'au moins 8 caractères.")
    .max(600),
});

export const answerQuestionSchema = z.object({
  questionId: z.string().cuid(),
  answer: z.string().trim().min(3).max(1500),
});

export type CreatePromotionInput = z.infer<typeof createPromotionSchema>;
export type EvaluatePromotionInput = z.infer<typeof evaluatePromotionSchema>;
export type CreateReviewInput = z.infer<typeof createReviewSchema>;
export type CreateQuestionInput = z.infer<typeof createQuestionSchema>;
