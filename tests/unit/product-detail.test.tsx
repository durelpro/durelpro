import { describe, expect, it } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AppProviders } from "@/components/providers/AppProviders";
import { ProductDetailClient } from "@/components/product/ProductDetailClient";
import type { ProductDetailData } from "@/services/product-detail";

const SAMPLE_PRODUCT: ProductDetailData = {
  id: "prod-weston",
  slug: "art-06-jm-weston-mocassin-180",
  name: "J.M. Weston Mocassin 180 Bi-matière",
  brand: "J.M. Weston",
  descriptionFr: "Mocassin bi-matière cuir lisse et veau velours.",
  descriptionEn: "Smooth calfskin and suede bi-material penny loafer.",
  basePriceXaf: 180000,
  compareAtPriceXaf: null,
  isDemoData: false,
  isAiGenerated: false,
  category: {
    id: "cat-luxe",
    slug: "chaussures-luxe",
    nameFr: "Chaussures & Mocassins",
    nameEn: "Luxury Footwear",
    groupKey: "chaussures",
  },
  images: [
    {
      id: "img-navy",
      url: "/media/optimized/art-06-800.webp",
      alt: "Mocassin Bleu Marine",
      colorName: "Bleu Marine",
      isPrimary: true,
      isAiGenerated: false,
      qualityAlert: null,
    },
    {
      id: "img-black",
      url: "/media/optimized/art-02-800.webp",
      alt: "Mocassin Noir",
      colorName: "Noir",
      isPrimary: false,
      isAiGenerated: false,
      qualityAlert: null,
    },
  ],
  variants: [
    {
      id: "v-navy-42",
      sku: "JMW-NAVY-42",
      colorName: "Bleu Marine",
      colorHex: "#1A2947",
      size: "42",
      priceXaf: 180000,
      stockQuantity: 4,
      availableQuantity: 4,
      isAvailable: true,
    },
    {
      id: "v-black-43",
      sku: "JMW-BLK-43",
      colorName: "Noir",
      colorHex: "#111113",
      size: "43",
      priceXaf: 185000,
      stockQuantity: 2,
      availableQuantity: 2,
      isAvailable: true,
    },
  ],
  reviews: [],
  questions: [],
  activePromotion: null,
  whatsappNumber: "+237690000000",
  similarProducts: [],
  completeTheLook: [],
};

describe("Phase 4 ProductDetailClient (Color → Image/Variant/Stock sync & modals)", () => {
  it("automatically updates image, available sizes, SKU, and per-size stock when switching color", async () => {
    const user = userEvent.setup();
    render(
      <AppProviders>
        <ProductDetailClient
          product={SAMPLE_PRODUCT}
          initialWishlisted={false}
          isAuthenticated={false}
        />
      </AppProviders>
    );

    // Default first color: Bleu Marine -> size 42, SKU JMW-NAVY-42, Stock 4
    expect(screen.getByText("JMW-NAVY-42")).toBeInTheDocument();
    expect(screen.getByText(/Stock : 4/)).toBeInTheDocument();
    expect(screen.getByTestId("active-product-image")).toHaveAttribute(
      "alt",
      "Mocassin Bleu Marine"
    );

    // Switch to Noir -> automatically updates image, size 43, SKU JMW-BLK-43, Stock 2
    const noirBtn = screen.getByRole("button", { name: /Noir \(2 en stock\)/i });
    await user.click(noirBtn);

    expect(screen.getByText("JMW-BLK-43")).toBeInTheDocument();
    expect(screen.getByText(/Stock : 2/)).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByTestId("active-product-image")).toHaveAttribute(
        "alt",
        "Mocassin Noir"
      );
    });

    // WhatsApp link includes updated contextual color and SKU
    const waLink = screen.getByRole("link", { name: /WhatsApp/i });
    expect(waLink.getAttribute("href")).toContain("JMW-BLK-43");
  });

  it("opens Zoom lightbox and Size Guide modals accessibly", async () => {
    const user = userEvent.setup();
    render(
      <AppProviders>
        <ProductDetailClient
          product={SAMPLE_PRODUCT}
          initialWishlisted={false}
          isAuthenticated={false}
        />
      </AppProviders>
    );

    await user.click(screen.getByRole("button", { name: /Agrandir l'image/i }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    await user.keyboard("{Escape}");

    await user.click(screen.getByRole("button", { name: /Guide des tailles/i }));
    expect(screen.getByText(/Guide des tailles ZAPATA/i)).toBeInTheDocument();
  });
});
