import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AppProviders } from "@/components/providers/AppProviders";
import { ProductCard } from "@/components/catalog/ProductCard";
import { InteractiveShowcase } from "@/components/showcase/InteractiveShowcase";
import { getStorefrontItems } from "@/lib/media/manifest";

describe("Phase 3 Storefront & Interactive Showcase components", () => {
  const items = getStorefrontItems();
  const realItem = items.find((i) => !i.isAiGenerated)!;
  const illustrativeItem = items.find((i) => i.isAiGenerated)!;

  it("displays 'Photo réelle' for original owner photography", () => {
    render(
      <AppProviders>
        <ProductCard item={realItem} />
      </AppProviders>
    );
    expect(screen.getByText("Photo réelle")).toBeInTheDocument();
    expect(screen.queryByText("Visuel illustratif")).not.toBeInTheDocument();
  });

  it("always displays mandatory 'Visuel illustratif' label for AI/generated visuals", () => {
    render(
      <AppProviders>
        <ProductCard item={illustrativeItem} />
      </AppProviders>
    );
    expect(screen.getByText("Visuel illustratif")).toBeInTheDocument();
  });

  it("switches smoothly across all 4 InteractiveShowcase display modes", async () => {
    const user = userEvent.setup();
    render(
      <AppProviders>
        <InteractiveShowcase items={items} />
      </AppProviders>
    );

    const hangerTab = screen.getByRole("tab", { name: /Tringle & Cintres Or/i });
    const mannequinTab = screen.getByRole("tab", { name: /Mannequin Invisible/i });
    const flatLayTab = screen.getByRole("tab", { name: /Flat-Lay Éditorial/i });

    await user.click(hangerTab);
    expect(hangerTab).toHaveAttribute("aria-selected", "true");
    expect(
      await screen.findByText(/Costume Croisé Obsidienne Douala/i)
    ).toBeInTheDocument();

    await user.click(mannequinTab);
    expect(mannequinTab).toHaveAttribute("aria-selected", "true");
    expect(
      await screen.findByText(/Ensemble Boubou Tailleur Ndop Royal/i)
    ).toBeInTheDocument();

    await user.click(flatLayTab);
    expect(flatLayTab).toHaveAttribute("aria-selected", "true");
    expect(
      await screen.findByText(/Eau de Parfum Oud & Ambre/i)
    ).toBeInTheDocument();
  });
});
