"use client";

import { useState } from "react";
import {
  LogoConceptBPreview,
  LogoConceptCPreview,
  ZapataLogo,
  ZapataMonogram,
} from "@/components/brand/ZapataLogo";
import { usePreferences } from "@/components/providers/AppProviders";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { ColorSwatchGroup } from "@/components/ui/ColorSwatch";
import { Input } from "@/components/ui/Input";
import { Skeleton, ZapataLoader } from "@/components/ui/Loader";
import { Modal } from "@/components/ui/Modal";
import { PriceDisplay } from "@/components/ui/PriceDisplay";
import { useToast } from "@/components/ui/Toast";
import type { ThemeMode } from "@/lib/theme";

const PALETTE = [
  { name: "Noir Profond", hex: "#09090B" },
  { name: "Noir Obsidienne", hex: "#141419" },
  { name: "Blanc Cassé", hex: "#F6F2EA" },
  { name: "Or Champagne", hex: "#D4AF37" },
  { name: "Jaune Vif", hex: "#FACC15" },
  { name: "Marron Chocolat", hex: "#3B2314" },
  { name: "Camel", hex: "#C19A6B" },
  { name: "Bordeaux", hex: "#6E1D2A" },
  { name: "Vert Émeraude", hex: "#115E49" },
  { name: "Bleu Nuit", hex: "#14213D" },
] as const;

const SAMPLE_COLORS = [
  { name: "Noir Obsidienne", hex: "#111114", available: true },
  { name: "Or Champagne", hex: "#D4AF37", available: true },
  { name: "Bleu Nuit", hex: "#14213D", available: true },
  { name: "Bordeaux", hex: "#6E1D2A", available: false },
] as const;

export default function DesignSystemPage() {
  const { theme, setTheme, currency, locale } = usePreferences();
  const { notify } = useToast();
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedColor, setSelectedColor] = useState<string>("Noir Obsidienne");
  const [emailSample, setEmailSample] = useState("");
  const [emailError, setEmailError] = useState<string | undefined>(undefined);

  function handleValidateSample(e: React.FormEvent) {
    e.preventDefault();
    if (!emailSample.includes("@")) {
      setEmailError("Veuillez saisir une adresse e-mail valide.");
      return;
    }
    setEmailError(undefined);
    notify({
      type: "success",
      title: "Validation réussie",
      description: `Champ testé avec succès pour ${emailSample}.`,
    });
  }

  return (
    <div className="mx-auto max-w-7xl space-y-14 px-4 py-12 sm:px-6 lg:px-10">
      <header className="space-y-4">
        <Badge variant="gold">DESIGN SYSTEM · L&apos;OR DANS LA NUIT</Badge>
        <h1 className="font-display text-4xl font-semibold text-[var(--color-fg)] sm:text-5xl">
          Identité Visuelle & Composants de Base
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-[var(--color-fg-muted)] sm:text-base">
          Référentiel vivant de la Phase 1 (synchronisé avec{" "}
          <code className="rounded bg-[var(--color-surface-elevated)] px-1.5 py-0.5 font-mono text-xs text-[var(--color-gold-text)]">
            /docs/design-system.md
          </code>
          ). Tous les composants ci-dessous sont réels, interactifs et accessibles WCAG 2.2 AA.
        </p>

        {/* Theme Switcher Interactive Bar */}
        <div className="flex flex-wrap gap-2 pt-2">
          {(["dark", "light", "promo"] as ThemeMode[]).map((mode) => (
            <Button
              key={mode}
              variant={theme === mode ? "primary" : "secondary"}
              size="sm"
              onClick={() => setTheme(mode)}
            >
              Thème : {mode === "dark" ? "Nuit & Or" : mode === "light" ? "Ivoire (Clair)" : "Édition Promo"}
            </Button>
          ))}
        </div>
      </header>

      {/* 1. Three Logo Concepts */}
      <section className="space-y-5">
        <h2 className="font-display text-3xl font-semibold text-[var(--color-fg)]">
          1. Exploration des 3 concepts de logo
        </h2>
        <div className="grid gap-5 md:grid-cols-3">
          <Card variant="luxury">
            <CardHeader>
              <Badge variant="gold" className="w-fit">
                CONCEPT A · RETENU
              </Badge>
              <CardTitle className="mt-2">L&apos;Éclair d&apos;Or</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex h-28 items-center justify-center rounded-xl bg-[#09090B]">
                <ZapataMonogram variant="gold" size={64} animated />
              </div>
              <p className="text-xs leading-relaxed">
                Monogramme Z biseauté percé d&apos;un losange central évoquant la géométrie textile africaine et un rayon d&apos;or dans la nuit. Lisibilité maximale dès 16 px.
              </p>
            </CardContent>
          </Card>

          <Card variant="default">
            <CardHeader>
              <Badge variant="neutral" className="w-fit">
                CONCEPT B · ARCHIVÉ
              </Badge>
              <CardTitle className="mt-2">Le Sceau de l&apos;Atelier</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex h-28 items-center justify-center rounded-xl bg-[#09090B]">
                <LogoConceptBPreview />
              </div>
              <p className="text-xs leading-relaxed">
                Médaillon circulaire double-filet Z·S. Élégant sur packaging mais moins lisible en micro-format favicon et mobile.
              </p>
            </CardContent>
          </Card>

          <Card variant="default">
            <CardHeader>
              <Badge variant="neutral" className="w-fit">
                CONCEPT C · ARCHIVÉ
              </Badge>
              <CardTitle className="mt-2">La Trame Dorée</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex h-28 items-center justify-center rounded-xl bg-[#09090B]">
                <LogoConceptCPreview />
              </div>
              <p className="text-xs leading-relaxed">
                Trois barres rythmées évoquant la trame textile. Plus abstrait isolément que le Concept A.
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Logo Variants */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-[var(--color-border)] bg-[#09090B] p-6">
            <ZapataLogo variant="gold" size="sm" />
            <span className="text-[11px] uppercase tracking-widest text-neutral-400">
              Version Dorée
            </span>
          </div>
          <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-[var(--color-border)] bg-[#09090B] p-6">
            <ZapataLogo variant="white" size="sm" />
            <span className="text-[11px] uppercase tracking-widest text-neutral-400">
              Version Blanche
            </span>
          </div>
          <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-[var(--color-border)] bg-[#F6F2EA] p-6">
            <ZapataLogo variant="black" size="sm" />
            <span className="text-[11px] uppercase tracking-widest text-neutral-600">
              Version Noire
            </span>
          </div>
          <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 text-[var(--color-fg)]">
            <ZapataLogo variant="monochrome" size="sm" />
            <span className="text-[11px] uppercase tracking-widest text-[var(--color-fg-muted)]">
              Version Monochrome
            </span>
          </div>
        </div>
      </section>

      {/* 2. Palette */}
      <section className="space-y-5">
        <h2 className="font-display text-3xl font-semibold text-[var(--color-fg)]">
          2. Palette chromatique
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {PALETTE.map((swatch) => (
            <div
              key={swatch.name}
              className="overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]"
            >
              <div className="h-16 w-full" style={{ backgroundColor: swatch.hex }} />
              <div className="p-3">
                <p className="text-xs font-semibold text-[var(--color-fg)]">
                  {swatch.name}
                </p>
                <p className="font-mono text-[11px] text-[var(--color-fg-muted)]">
                  {swatch.hex}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Interactive Components */}
      <section className="space-y-6">
        <h2 className="font-display text-3xl font-semibold text-[var(--color-fg)]">
          3. Composants interactifs
        </h2>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Buttons & Badges */}
          <Card>
            <CardHeader>
              <CardTitle>Boutons, Badges & Avatars</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="flex flex-wrap gap-2.5">
                <Button variant="primary" onClick={() => setModalOpen(true)}>
                  Ouvrir la modale
                </Button>
                <Button
                  variant="secondary"
                  onClick={() =>
                    notify({
                      type: "info",
                      title: "Notification ZAPATA",
                      description: "Le système de toasts accessibles est opérationnel.",
                    })
                  }
                >
                  Tester un Toast
                </Button>
                <Button variant="outline">Contour Or</Button>
                <Button variant="ghost">Fantôme</Button>
                <Button variant="primary" isLoading>
                  Chargement
                </Button>
              </div>

              <div className="flex flex-wrap gap-2">
                <Badge variant="gold">Édition Signature</Badge>
                <Badge variant="success">En stock</Badge>
                <Badge variant="promo">-20% Promo</Badge>
                <Badge variant="warning">Dernières pièces</Badge>
                <Badge variant="illustrative">Visuel illustratif</Badge>
              </div>

              <div className="flex items-center gap-3">
                <Avatar name="Durel Zapata" size="sm" />
                <Avatar name="Amina Ndiaye" size="md" />
                <Avatar name="Maison Zapata" size="lg" />
              </div>
            </CardContent>
          </Card>

          {/* Prices & Swatches */}
          <Card>
            <CardHeader>
              <CardTitle>Prix (XAF sans décimales) & Sélecteur de couleurs</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="space-y-2">
                <p className="text-xs text-[var(--color-fg-muted)]">
                  Exemple illustratif d&apos;affichage monétaire ({currency}) :
                </p>
                <PriceDisplay
                  amountXaf={85000}
                  originalAmountXaf={105000}
                  currency={currency}
                  locale={locale}
                  size="lg"
                />
              </div>

              <ColorSwatchGroup
                options={SAMPLE_COLORS}
                selectedName={selectedColor}
                onSelect={(opt) => setSelectedColor(opt.name)}
              />
            </CardContent>
          </Card>

          {/* Form validation */}
          <Card>
            <CardHeader>
              <CardTitle>Formulaire accessible</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleValidateSample} className="space-y-4" noValidate>
                <Input
                  label="Adresse e-mail client"
                  type="email"
                  placeholder="client@zapatashop.cm"
                  value={emailSample}
                  onChange={(e) => setEmailSample(e.target.value)}
                  helperText="Validation accessible avec liaison aria-describedby."
                  error={emailError}
                />
                <Button type="submit" variant="primary">
                  Valider le champ
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Loaders & Skeletons */}
          <Card>
            <CardHeader>
              <CardTitle>États de chargement</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <ZapataLoader className="py-4" />
              <div className="space-y-2">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Modale ZAPATA Shop"
        description="Composant de dialogue accessible : touche Échap, clic extérieur et attributs ARIA."
      >
        <p className="text-sm leading-relaxed text-[var(--color-fg-muted)]">
          Cette modale sera réutilisée pour le guide des tailles, le zoom galerie, la confirmation de commande et l&apos;assistant conversationnel ZAPATA.
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setModalOpen(false)}>
            Fermer
          </Button>
        </div>
      </Modal>
    </div>
  );
}
