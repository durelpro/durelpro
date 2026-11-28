import { z } from "zod";

export const searchQuerySchema = z.object({
  q: z.string().trim().max(120).optional(),
  category: z.string().trim().max(64).optional(),
  color: z.string().trim().max(60).optional(),
  size: z.string().trim().max(32).optional(),
  minPriceXaf: z.coerce.number().int().min(0).optional(),
  maxPriceXaf: z.coerce.number().int().min(0).optional(),
  inStock: z
    .union([z.boolean(), z.enum(["true", "false"])])
    .transform((v) => v === true || v === "true")
    .optional(),
  realPhotosOnly: z
    .union([z.boolean(), z.enum(["true", "false"])])
    .transform((v) => v === true || v === "true")
    .optional(),
});

export const botChatSchema = z.object({
  message: z
    .string()
    .trim()
    .min(1, "Veuillez saisir votre message.")
    .max(1000, "Message trop long (1000 caractères max)."),
  conversationId: z.string().cuid().optional().nullable(),
  currentPath: z.string().trim().max(200).optional(),
  productSlug: z.string().trim().max(160).optional(),
  locale: z.enum(["fr", "en"]).default("fr"),
});

export type SearchQueryInput = z.infer<typeof searchQuerySchema>;
export type BotChatInput = z.infer<typeof botChatSchema>;
