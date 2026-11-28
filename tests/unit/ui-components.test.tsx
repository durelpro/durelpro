import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { ColorSwatchGroup } from "@/components/ui/ColorSwatch";
import { Modal } from "@/components/ui/Modal";
import { PriceDisplay } from "@/components/ui/PriceDisplay";
import { ZapataLogo } from "@/components/brand/ZapataLogo";

describe("Phase 1 UI & Brand components", () => {
  it("renders ZapataLogo with wordmark and subtitle", () => {
    render(<ZapataLogo variant="gold" />);
    expect(screen.getByText("ZAPATA")).toBeInTheDocument();
    expect(screen.getByText("SHOP · CAMEROUN")).toBeInTheDocument();
  });

  it("disables Button and sets aria-busy when loading", () => {
    render(<Button isLoading>Ajouter</Button>);
    const btn = screen.getByRole("button", { name: /ajouter/i });
    expect(btn).toBeDisabled();
    expect(btn).toHaveAttribute("aria-busy", "true");
  });

  it("links Input label and displays accessible error alert", () => {
    render(<Input label="Téléphone" error="Numéro camerounais requis" />);
    const input = screen.getByLabelText("Téléphone");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Numéro camerounais requis"
    );
  });

  it("updates selected color in ColorSwatchGroup and disables unavailable options", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(
      <ColorSwatchGroup
        options={[
          { name: "Noir", hex: "#000000", available: true },
          { name: "Or", hex: "#D4AF37", available: true },
          { name: "Bordeaux", hex: "#6E1D2A", available: false },
        ]}
        selectedName="Noir"
        onSelect={onSelect}
      />
    );

    const goldBtn = screen.getByRole("button", { name: "Or" });
    const unavailableBtn = screen.getByRole("button", {
      name: "Bordeaux (épuisé)",
    });

    expect(unavailableBtn).toBeDisabled();
    await user.click(goldBtn);
    expect(onSelect).toHaveBeenCalledWith({
      name: "Or",
      hex: "#D4AF37",
      available: true,
    });
  });

  it("closes Modal on Escape key press", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(
      <Modal open onClose={onClose} title="Guide des tailles">
        <p>Contenu</p>
      </Modal>
    );

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("renders PriceDisplay with discount badge and XAF formatting", () => {
    render(<PriceDisplay amountXaf={80000} originalAmountXaf={100000} />);
    expect(screen.getByText("-20%")).toBeInTheDocument();
    expect(screen.getByText(/80[\s\u00A0\u202F]000 FCFA/)).toBeInTheDocument();
  });

  it("renders accessible Select and Textarea form controls", async () => {
    const user = userEvent.setup();
    render(
      <div>
        <Select
          label="Ville de livraison"
          options={[
            { value: "douala", label: "Douala" },
            { value: "yaounde", label: "Yaoundé" },
          ]}
        />
        <Textarea label="Instructions" placeholder="Quartier, repère..." />
      </div>
    );

    const select = screen.getByLabelText("Ville de livraison");
    await user.selectOptions(select, "yaounde");
    expect(select).toHaveValue("yaounde");

    const textarea = screen.getByLabelText("Instructions");
    await user.type(textarea, "Bonapriso");
    expect(textarea).toHaveValue("Bonapriso");
  });
});
