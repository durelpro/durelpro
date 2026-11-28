import { describe, expect, it } from "vitest";
import { colorDistance, hexToRgb, rgbToHex } from "@/services/search";
import { buildSafeWhatsAppEscalation } from "@/services/zapata-bot";

describe("Phase 6 visual color search & privacy-safe WhatsApp escalation", () => {
  it("converts hex/RGB accurately and computes perceptual color distance", () => {
    expect(hexToRgb("#D4AF37")).toEqual([212, 175, 55]);
    expect(rgbToHex(212, 175, 55)).toBe("#D4AF37");

    const black: [number, number, number] = [10, 10, 12];
    const darkNavy: [number, number, number] = [26, 41, 71];
    const brightYellow: [number, number, number] = [245, 223, 120];

    expect(colorDistance(black, darkNavy)).toBeLessThan(
      colorDistance(black, brightYellow)
    );
  });

  it("strips private email and phone details before building contextual WhatsApp escalation links", () => {
    const esc = buildSafeWhatsAppEscalation({
      whatsappNumber: "+237 690 12 34 56",
      userMessage:
        "Appelez-moi au +237699887766 ou écrivez à secret@example.com pour du sur-mesure",
      currentPath: "/produit/art-06-jm-weston",
      productName: "J.M. Weston Mocassin 180",
    });

    expect(esc.configured).toBe(true);
    expect(esc.url).toContain("https://wa.me/237690123456?text=");
    expect(esc.preparedMessage).toContain("J.M. Weston Mocassin 180");
    expect(esc.preparedMessage).not.toContain("secret@example.com");
    expect(esc.preparedMessage).not.toContain("+237699887766");
  });

  it("handles missing WhatsApp number gracefully without fabricating one", () => {
    const esc = buildSafeWhatsAppEscalation({
      whatsappNumber: null,
      userMessage: "Demande spéciale grossiste",
    });
    expect(esc.configured).toBe(false);
    expect(esc.url).toBeNull();
  });
});
