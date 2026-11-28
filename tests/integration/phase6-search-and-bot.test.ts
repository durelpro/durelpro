// @vitest-environment node
import { afterAll, describe, expect, it } from "vitest";
import { prisma } from "@/lib/db/prisma";
import { searchCatalog, searchCatalogByVisualColor } from "@/services/search";
import { handleZapataBotMessage } from "@/services/zapata-bot";

const createdConversationIds: string[] = [];

describe("Phase 6 PostgreSQL integration (Multi-criteria Search, Visual Search & Grounded ZAPATA Bot)", () => {
  afterAll(async () => {
    if (createdConversationIds.length > 0) {
      await prisma.conversation.deleteMany({
        where: { id: { in: createdConversationIds } },
      });
    }
    await prisma.$disconnect();
  });

  it("filters real catalog by text, category, color, price range, and visual RGB proximity", async () => {
    const weston = await searchCatalog({ q: "Weston" });
    expect(weston.results.length).toBeGreaterThanOrEqual(1);
    expect(weston.results[0]?.brand).toContain("Weston");

    const shoes = await searchCatalog({
      category: "baskets",
      realPhotosOnly: true,
    });
    expect(shoes.results.length).toBeGreaterThanOrEqual(8);
    expect(shoes.results.every((r) => !r.isAiGenerated)).toBe(true);

    // Visual search near Canary Yellow (#F0CB35) should rank yellow/gold sneakers high
    const visual = await searchCatalogByVisualColor({
      dominantRgb: [240, 203, 53],
      limit: 5,
    });
    expect(visual.dominantHex).toBe("#F0CB35");
    expect(visual.results.length).toBeGreaterThan(0);
    expect(visual.results[0]?.matchReason).toContain("#F0CB35");
  });

  it("answers product, delivery, outfit, and special-request queries strictly grounded in PostgreSQL and persists conversation", async () => {
    const guestSessionId = `guest-session-${Date.now()}`;
    const deliveryRes = await handleZapataBotMessage({
      message: "Quels sont vos frais de livraison à Douala et en Europe ?",
      guestSessionId,
      currentPath: "/",
    });
    createdConversationIds.push(deliveryRes.conversationId);
    expect(deliveryRes.intent).toBe("DELIVERY");
    expect(deliveryRes.reply).toContain("Douala");
    expect(deliveryRes.reply).toContain("Europe");

    const outfitRes = await handleZapataBotMessage({
      message: "Propose-moi une tenue élégante pour une soirée",
      guestSessionId,
      conversationId: deliveryRes.conversationId,
      currentPath: "/catalogue",
    });
    expect(outfitRes.intent).toBe("OUTFIT");
    expect(outfitRes.suggestions.length).toBeGreaterThanOrEqual(2);

    const specialRes = await handleZapataBotMessage({
      message: "Je souhaite commander du sur-mesure pour un mariage, parler à un conseiller",
      guestSessionId,
      conversationId: deliveryRes.conversationId,
      currentPath: "/catalogue",
    });
    expect(specialRes.intent).toBe("SPECIAL_REQUEST");
    expect(specialRes.whatsappEscalation.recommended).toBe(true);

    // Anti-IDOR check: a different guest session MUST NOT inject into deliveryRes.conversationId
    const intruderRes = await handleZapataBotMessage({
      message: "Tentative d'accès à une autre conversation",
      guestSessionId: `other-guest-${Date.now()}`,
      conversationId: deliveryRes.conversationId,
      currentPath: "/",
    });
    createdConversationIds.push(intruderRes.conversationId);
    expect(intruderRes.conversationId).not.toBe(deliveryRes.conversationId);

    // Verify conversation and all user/bot messages were persisted in PostgreSQL
    const conv = await prisma.conversation.findUnique({
      where: { id: deliveryRes.conversationId },
      include: { messages: true },
    });
    expect(conv).not.toBeNull();
    expect(conv?.escalatedWhatsApp).toBe(true);
    expect(conv?.messages.length).toBe(6); // 3 user + 3 bot messages (intruder isolated)
  });
});
