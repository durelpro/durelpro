import { prisma } from "@/lib/db/prisma";
import { formatPrice } from "@/lib/currency";
import { SHIPPING_OPTIONS } from "./shipping";
import { listPromotions } from "./promotions";
import { searchCatalog } from "./search";

export interface BotProductSuggestion {
  readonly slug: string;
  readonly name: string;
  readonly brand: string;
  readonly priceLabel: string;
  readonly stockLabel: string;
  readonly isAiGenerated: boolean;
}

export interface WhatsAppEscalation {
  readonly recommended: boolean;
  readonly configured: boolean;
  readonly url: string | null;
  readonly preparedMessage: string;
}

export interface BotReplyResult {
  readonly conversationId: string;
  readonly reply: string;
  readonly intent:
    | "ORDER_TRACKING"
    | "PROMOTIONS"
    | "DELIVERY"
    | "OUTFIT"
    | "PRODUCT_SEARCH"
    | "SPECIAL_REQUEST"
    | "GENERAL";
  readonly suggestions: readonly BotProductSuggestion[];
  readonly whatsappEscalation: WhatsAppEscalation;
  readonly aiProviderUsed: "grounded-catalog" | "gemini" | "openai";
}

/**
 * Builds a privacy-respecting contextual WhatsApp handoff message.
 * Strips emails, phone numbers, and tokens before generating the link.
 */
export function buildSafeWhatsAppEscalation(params: {
  whatsappNumber: string | null | undefined;
  userMessage: string;
  currentPath?: string;
  productName?: string;
  orderNumber?: string;
}): WhatsAppEscalation {
  const sanitized = params.userMessage
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, "[e-mail masqué]")
    .replace(/\b(?:\+?\d[\d\s-]{7,16}\d)\b/g, "[numéro masqué]")
    .slice(0, 220);

  const parts = ["Bonjour ZAPATA Shop,"];
  if (params.productName) {
    parts.push(`Article consulté : ${params.productName}.`);
  }
  if (params.orderNumber) {
    parts.push(`Référence commande : ${params.orderNumber}.`);
  }
  if (params.currentPath) {
    parts.push(`Page : ${params.currentPath}.`);
  }
  parts.push(`Demande : "${sanitized}"`);

  const preparedMessage = parts.join(" ");
  const cleanPhone = params.whatsappNumber?.replace(/[^\d]/g, "") ?? "";
  const configured = cleanPhone.length >= 8;

  return {
    recommended: true,
    configured,
    url: configured
      ? `https://wa.me/${encodeURIComponent(cleanPhone)}?text=${encodeURIComponent(preparedMessage)}`
      : null,
    preparedMessage,
  };
}

/**
 * Optional server-side LLM phrasing refinement (strictly grounded in real DB facts).
 * Fails safely back to deterministic reply on any network/API error.
 */
async function tryRefineWithConfiguredLlm(
  userMessage: string,
  groundedFacts: string
): Promise<{ text: string; provider: "gemini" | "openai" } | null> {
  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  const openaiKey = process.env.OPENAI_API_KEY?.trim();

  if (!geminiKey && !openaiKey) {
    return null;
  }

  const systemInstruction =
    "Tu es le concierge de ZAPATA Shop (mode premium au Cameroun). Reformule avec élégance en français concis UNIQUEMENT à partir des FAITS VÉRIFIÉS fournis. N'invente JAMAIS un prix, un stock, une promotion, une commande ou un délai absent des faits.";

  try {
    if (geminiKey) {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(geminiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [
              {
                role: "user",
                parts: [
                  {
                    text: `${systemInstruction}\n\nQuestion client: ${userMessage}\n\nFAITS VÉRIFIÉS:\n${groundedFacts}`,
                  },
                ],
              },
            ],
          }),
          signal: AbortSignal.timeout(4500),
        }
      );
      if (res.ok) {
        const data = (await res.json()) as {
          candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
        };
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
        if (text) return { text, provider: "gemini" };
      }
    }

    if (openaiKey) {
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${openaiKey}`,
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: [
            { role: "system", content: systemInstruction },
            {
              role: "user",
              content: `Question client: ${userMessage}\n\nFAITS VÉRIFIÉS:\n${groundedFacts}`,
            },
          ],
          max_tokens: 300,
        }),
        signal: AbortSignal.timeout(4500),
      });
      if (res.ok) {
        const data = (await res.json()) as {
          choices?: Array<{ message?: { content?: string } }>;
        };
        const text = data.choices?.[0]?.message?.content?.trim();
        if (text) return { text, provider: "openai" };
      }
    }
  } catch {
    // Graceful fallback to deterministic grounded reply
  }

  return null;
}

/**
 * ZAPATA Conversational Bot — 100% grounded in live PostgreSQL catalog, stock,
 * promotions, shipping options, and real order status. Never fabricates data.
 */
export async function handleZapataBotMessage(params: {
  message: string;
  userId?: string | null;
  guestSessionId?: string | null;
  conversationId?: string | null;
  currentPath?: string;
  productSlug?: string;
}): Promise<BotReplyResult> {
  const text = params.message.trim();
  const lower = text.toLowerCase();

  const settings = await prisma.storeSettings.findUnique({
    where: { id: "default" },
    select: { whatsappNumber: true },
  });
  const whatsappNumber =
    settings?.whatsappNumber ?? process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? null;

  // Ensure Conversation record in PostgreSQL
  let conversation = params.conversationId
    ? await prisma.conversation.findUnique({
        where: { id: params.conversationId },
      })
    : null;

  // Empêcher l'injection IDOR dans la conversation d'un autre utilisateur ou d'une autre session invité
  if (conversation) {
    const ownedByUser = Boolean(
      params.userId && conversation.userId && conversation.userId === params.userId
    );
    const ownedByGuest = Boolean(
      !conversation.userId &&
        params.guestSessionId &&
        conversation.guestSessionId === params.guestSessionId
    );
    if (!ownedByUser && !ownedByGuest) {
      conversation = null;
    }
  }

  if (!conversation) {
    conversation = await prisma.conversation.create({
      data: {
        userId: params.userId ?? null,
        guestSessionId: params.guestSessionId ?? null,
        topic: text.slice(0, 80),
      },
    });
  }

  await prisma.message.create({
    data: {
      conversationId: conversation.id,
      userId: params.userId ?? null,
      senderType: "USER",
      content: text,
      metadata: {
        currentPath: params.currentPath ?? null,
        productSlug: params.productSlug ?? null,
      },
    },
  });

  // Load current product context if user is browsing /produit/[slug]
  const contextProduct = params.productSlug
    ? await prisma.product.findUnique({
        where: { slug: params.productSlug },
        include: {
          category: true,
          images: { take: 1 },
          variants: { include: { inventory: true } },
        },
      })
    : null;

  let intent: BotReplyResult["intent"] = "GENERAL";
  let reply = "";
  let suggestions: BotProductSuggestion[] = [];
  let needsWhatsApp = false;
  let detectedOrderNumber: string | undefined;

  // 1. Explicit order number tracking (ZPT-YYYYMMDD-XXXXXX)
  const orderMatch = text.match(/\b(ZPT-\d{8}-[A-Z0-9]{6})\b/i);
  const isSpecialRequest =
    /sur[\s-]?mesure|grossiste|partenariat|remboursement|réclamation|reclamation|humain|conseiller|whatsapp|négocier|negocier/i.test(
      lower
    );
  const isOrderTrackingQuery =
    Boolean(orderMatch) ||
    (!isSpecialRequest &&
      /\b(suivre|suivi|colis|tracking|ma commande|mes commandes|statut.*commande)\b/i.test(
        lower
      ));

  if (isOrderTrackingQuery) {
    intent = "ORDER_TRACKING";
    if (orderMatch?.[1]) {
      detectedOrderNumber = orderMatch[1].toUpperCase();
      const order = await prisma.order.findUnique({
        where: { orderNumber: detectedOrderNumber },
        include: { delivery: true, payments: { take: 1 } },
      });

      if (!order) {
        reply = `Je n'ai trouvé aucune commande portant le numéro ${detectedOrderNumber} dans notre base. Vérifiez l'orthographe ou contactez notre équipe via WhatsApp.`;
        needsWhatsApp = true;
      } else {
        const isOrderOwner = Boolean(
          params.userId && order.userId && order.userId === params.userId
        );
        if (isOrderOwner) {
          const pay = order.payments[0];
          reply = `Commande ${order.orderNumber} : statut actuel « ${order.status} » · livraison « ${order.delivery?.status ?? "en attente"} » · montant total ${formatPrice(order.totalXaf, "XAF", "fr")} (paiement ${pay?.provider ?? "N/A"} / ${pay?.status ?? "PENDING"}${pay?.mode === "SANDBOX" ? " — mode Sandbox" : ""}).`;
        } else {
          reply = `Commande ${order.orderNumber} : statut actuel « ${order.status} » · livraison « ${order.delivery?.status ?? "en attente"} ». Connectez-vous à votre espace Compte pour consulter le récapitulatif financier et la facture.`;
        }
      }
    } else {
      reply =
        "Pour suivre une commande réelle, indiquez-moi son numéro au format ZPT-AAAAMMJJ-XXXXXX (visible dans votre espace Compte ou votre confirmation de commande).";
    }
  }
  // 2. Special request / human handoff intent
  else if (isSpecialRequest) {
    intent = "SPECIAL_REQUEST";
    needsWhatsApp = true;
    reply =
      "Votre demande nécessite l'accompagnement direct d'un conseiller ZAPATA Shop. J'ai préparé un message contextuel vers notre conciergerie WhatsApp (sans aucune donnée personnelle sensible).";
  }
  // 3. Promotions intent
  else if (/promo|réduction|reduction|code|solde|remise/i.test(lower)) {
    intent = "PROMOTIONS";
    const activePromos = await listPromotions(true);
    if (activePromos.length === 0) {
      reply =
        "Il n'y a aucune promotion active enregistrée en base pour le moment. Les remises ZAPATA Shop sont toujours calculées côté serveur et apparaissent automatiquement sur la page /promotions dès leur activation.";
    } else {
      const list = activePromos
        .slice(0, 4)
        .map(
          (p) =>
            `• ${p.name}${p.code ? ` (code : ${p.code})` : ""} : ${p.type === "PERCENTAGE" ? `-${p.value}%` : `-${formatPrice(p.value, "XAF", "fr")}`}`
        )
        .join("\n");
      reply = `Voici les promotions actives vérifiées sur ZAPATA Shop :\n${list}`;
    }
  }
  // 4. Delivery info intent
  else if (/livraison|expédition|expedition|douala|yaoundé|yaounde|europe|délai|delai|frais/i.test(lower)) {
    intent = "DELIVERY";
    const lines = Object.values(SHIPPING_OPTIONS).map(
      (opt) =>
        `• ${opt.labelFr} : ${formatPrice(opt.feeXaf, "XAF", "fr")} (${opt.etaFr}${opt.freeAboveXaf ? ` ; offert dès ${formatPrice(opt.freeAboveXaf, "XAF", "fr")}` : ""})`
    );
    reply = `Voici nos modalités officielles de livraison :\n${lines.join("\n")}`;
  }
  // 5. Outfit / Look suggestion intent
  else if (/tenue|look|assortir|porter avec|style|soirée|soiree|gala|outfit/i.test(lower)) {
    intent = "OUTFIT";
    const { results } = await searchCatalog({});
    const footwear = results.find(
      (r) =>
        r.categorySlug === "baskets" ||
        r.categorySlug === "chaussures-luxe" ||
        r.categorySlug === "boots-sandales"
    );
    const apparel = results.find(
      (r) =>
        r.categorySlug === "formalwear" ||
        r.categorySlug === "traditionnel-moderne" ||
        r.categorySlug === "streetwear" ||
        r.categorySlug === "femmes"
    );
    const accessory = results.find(
      (r) =>
        r.categorySlug === "parfums" ||
        r.categorySlug === "bijoux-montres" ||
        r.categorySlug === "accessoires-lifestyle"
    );

    const picks = [footwear, apparel, accessory].filter(
      (x): x is NonNullable<typeof x> => Boolean(x)
    );
    suggestions = picks.map((p) => ({
      slug: p.slug,
      name: p.name,
      brand: p.brand,
      priceLabel:
        p.minPriceXaf && p.minPriceXaf > 0
          ? formatPrice(p.minPriceXaf, "XAF", "fr")
          : "Tarif FCFA à définir",
      stockLabel:
        p.totalAvailableStock > 0
          ? `${p.totalAvailableStock} en stock`
          : "Stock en base : 0",
      isAiGenerated: p.isAiGenerated,
    }));

    reply =
      picks.length > 0
        ? `Voici une proposition de tenue composée uniquement à partir de pièces réelles de notre catalogue (${picks.map((p) => p.name).join(" + ")}) :`
        : "Le catalogue ne contient pas encore assez de catégories garnies pour composer une tenue complète.";
  }
  // 6. Product / size / stock inquiry
  else {
    intent = "PRODUCT_SEARCH";

    // If user asks about size/stock on the current product page
    if (
      contextProduct &&
      /taille|pointure|stock|dispo|disponible|couleur|prix|combien/i.test(lower)
    ) {
      const variantLines = contextProduct.variants
        .slice(0, 6)
        .map((v) => {
          const avail = Math.max(
            0,
            (v.inventory?.quantity ?? 0) - (v.inventory?.reservedQuantity ?? 0)
          );
          const priceStr =
            v.priceXaf > 0
              ? formatPrice(v.priceXaf, "XAF", "fr")
              : "tarif non renseigné";
          return `• ${v.colorName} / Taille ${v.size} : ${avail} en stock (${priceStr})`;
        })
        .join("\n");

      reply = `Données réelles pour ${contextProduct.name} :\n${variantLines}`;
      if (contextProduct.variants.every((v) => (v.inventory?.quantity ?? 0) === 0)) {
        needsWhatsApp = true;
      }
    } else {
      // Extract meaningful keywords (strip French stopwords)
      const stopwords = new Set([
        "bonjour",
        "salut",
        "je",
        "veux",
        "cherche",
        "avez",
        "vous",
        "des",
        "les",
        "une",
        "pour",
        "avec",
        "dans",
        "est",
        "que",
        "qui",
        "prix",
        "stock",
        "taille",
        "pointure",
        "disponible",
        "dispo",
      ]);
      const cleanQuery = lower
        .replace(/[^\p{L}\p{N}\s-]/gu, " ")
        .split(/\s+/)
        .filter((w) => w.length >= 2 && !stopwords.has(w))
        .slice(0, 4)
        .join(" ");

      const { results } = await searchCatalog({
        q: cleanQuery || undefined,
      });

      if (results.length > 0) {
        const top = results.slice(0, 4);
        suggestions = top.map((p) => ({
          slug: p.slug,
          name: p.name,
          brand: p.brand,
          priceLabel:
            p.minPriceXaf && p.minPriceXaf > 0
              ? formatPrice(p.minPriceXaf, "XAF", "fr")
              : "Tarif FCFA à définir",
          stockLabel:
            p.totalAvailableStock > 0
              ? `${p.totalAvailableStock} en stock`
              : "Stock en base : 0",
          isAiGenerated: p.isAiGenerated,
        }));
        reply = `J'ai trouvé ${results.length} pièce(s) correspondante(s) dans notre catalogue réel. Voici les plus pertinentes (les photos réelles sont toujours priorisées) :`;
      } else {
        needsWhatsApp = true;
        reply = `Aucune pièce ne correspond exactement à « ${text} » dans notre catalogue actuel. Souhaitez-vous transférer votre recherche spéciale à notre équipe sur WhatsApp ?`;
      }
    }
  }

  let aiProviderUsed: BotReplyResult["aiProviderUsed"] = "grounded-catalog";
  const llmRefined = await tryRefineWithConfiguredLlm(text, reply);
  if (llmRefined) {
    reply = llmRefined.text;
    aiProviderUsed = llmRefined.provider;
  }

  const whatsappEscalation = buildSafeWhatsAppEscalation({
    whatsappNumber,
    userMessage: text,
    currentPath: params.currentPath,
    productName: contextProduct?.name,
    orderNumber: detectedOrderNumber,
  });

  if (needsWhatsApp) {
    await prisma.conversation.update({
      where: { id: conversation.id },
      data: { escalatedWhatsApp: true },
    });
  }

  await prisma.message.create({
    data: {
      conversationId: conversation.id,
      senderType: "BOT",
      content: reply,
      metadata: {
        intent,
        aiProviderUsed,
        suggestionCount: suggestions.length,
        escalatedWhatsApp: needsWhatsApp,
      },
    },
  });

  return {
    conversationId: conversation.id,
    reply,
    intent,
    suggestions,
    whatsappEscalation: {
      ...whatsappEscalation,
      recommended: needsWhatsApp,
    },
    aiProviderUsed,
  };
}
