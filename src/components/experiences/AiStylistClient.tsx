"use client";

import * as React from "react";
import Link from "next/link";
import { ShoppingBag, Sparkles } from "lucide-react";
import { formatPrice } from "@/lib/currency";
import type { StylistOutfitProposal } from "@/services/styling";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";

const COLOR_CHOICES = ["Noir", "Blanc", "Or", "Jaune", "Rose", "Bleu", "Marron"] as const;

export function AiStylistClient() {
  const [occasion, setOccasion] = React.useState("soiree");
  const [style, setStyle] = React.useState("luxe");
  const [preferredColors, setPreferredColors] = React.useState<string[]>(["Noir", "Or"]);
  const [budgetMaxXaf, setBudgetMaxXaf] = React.useState("250000");
  const [sizeHint, setSizeHint] = React.useState("42");
  const [loading, setLoading] = React.useState(false);
  const [outfits, setOutfits] = React.useState<StylistOutfitProposal[]>([]);
  const [aiProvider, setAiProvider] = React.useState<string>("none");
  const [feedback, setFeedback] = React.useState<string | null>(null);

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/experiences/stylist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          occasion,
          style,
          preferredColors,
          budgetMaxXaf: budgetMaxXaf ? Number(budgetMaxXaf) : null,
          sizeHint: sizeHint || undefined,
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        aiProviderConfigured?: string;
        outfits?: StylistOutfitProposal[];
      };
      if (!res.ok) {
        setFeedback(data.error ?? "Impossible de générer des tenues.");
        return;
      }
      setOutfits(data.outfits ?? []);
      setAiProvider(data.aiProviderConfigured ?? "none");
    } finally {
      setLoading(false);
    }
  }

  async function addProposalToCart(proposal: StylistOutfitProposal) {
    for (const item of proposal.items) {
      if (!item.defaultVariantId) continue;
      await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ variantId: item.defaultVariantId, quantity: 1 }),
      });
    }
    setFeedback(`Tenue « ${proposal.title} » ajoutée à votre panier !`);
  }

  return (
    <div className="space-y-8">
      <Card variant="luxury">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Sparkles className="h-4 w-4 text-[var(--color-gold-text)]" />
            Vos préférences de style
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleGenerate} className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium uppercase tracking-[0.14em] text-[var(--color-fg-muted)]">
                  Occasion
                </label>
                <select
                  className="min-h-11 rounded-lg border border-[var(--color-border-strong)] bg-[var(--color-bg-subtle)] px-3 text-sm"
                  value={occasion}
                  onChange={(e) => setOccasion(e.target.value)}
                >
                  <option value="soiree">Soirée / Cocktail</option>
                  <option value="bureau">Bureau / Business</option>
                  <option value="streetwear">Streetwear urbain</option>
                  <option value="ceremonie">Cérémonie</option>
                  <option value="sport">Sport / Active</option>
                  <option value="weekend">Week-end chic</option>
                </select>
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium uppercase tracking-[0.14em] text-[var(--color-fg-muted)]">
                  Signature
                </label>
                <select
                  className="min-h-11 rounded-lg border border-[var(--color-border-strong)] bg-[var(--color-bg-subtle)] px-3 text-sm"
                  value={style}
                  onChange={(e) => setStyle(e.target.value)}
                >
                  <option value="luxe">Luxe « L&apos;Or dans la Nuit »</option>
                  <option value="urbain">Urbain contemporain</option>
                  <option value="traditionnel-moderne">Traditionnel moderne</option>
                  <option value="minimaliste">Minimaliste épuré</option>
                  <option value="audacieux">Audacieux</option>
                </select>
              </div>
              <Input
                label="Budget max (XAF)"
                type="number"
                min={10000}
                value={budgetMaxXaf}
                onChange={(e) => setBudgetMaxXaf(e.target.value)}
              />
              <Input
                label="Pointure / Taille"
                placeholder="ex: 42 ou L"
                value={sizeHint}
                onChange={(e) => setSizeHint(e.target.value)}
              />
            </div>

            <div>
              <p className="mb-2 text-xs uppercase tracking-wider text-[var(--color-fg-muted)]">
                Palette souhaitée
              </p>
              <div className="flex flex-wrap gap-2">
                {COLOR_CHOICES.map((color) => {
                  const active = preferredColors.includes(color);
                  return (
                    <button
                      key={color}
                      type="button"
                      onClick={() =>
                        setPreferredColors((prev) =>
                          active ? prev.filter((c) => c !== color) : [...prev, color]
                        )
                      }
                      className={`rounded-full border px-3 py-1.5 text-xs ${
                        active
                          ? "border-[var(--color-gold)] bg-[var(--color-gold)]/20 text-[var(--color-gold-text)]"
                          : "border-[var(--color-border)] text-[var(--color-fg-muted)]"
                      }`}
                    >
                      {color}
                    </button>
                  );
                })}
              </div>
            </div>

            <Button type="submit" disabled={loading}>
              <Sparkles className="mr-1.5 h-4 w-4" />
              {loading ? "Composition en cours..." : "Générer mes propositions de tenues"}
            </Button>
          </form>
        </CardContent>
      </Card>

      {feedback && (
        <div
          role="status"
          className="rounded-xl border border-[var(--color-gold)]/40 bg-[var(--color-gold)]/10 px-4 py-3 text-xs"
        >
          {feedback}
        </div>
      )}

      {outfits.length > 0 && (
        <div className="grid gap-6 lg:grid-cols-2">
          {outfits.map((outfit) => (
            <Card key={outfit.id} variant="elevated">
              <CardHeader className="flex flex-wrap flex-row items-center justify-between gap-2">
                <CardTitle className="text-base">{outfit.title}</CardTitle>
                <div className="flex gap-2">
                  <Badge variant={outfit.withinBudget ? "success" : "warning"}>
                    {formatPrice(outfit.totalXaf, "XAF", "fr")}
                  </Badge>
                  <Badge variant="neutral">IA : {aiProvider}</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-xs leading-relaxed text-[var(--color-fg-muted)]">
                  {outfit.rationaleFr}
                </p>

                <ul className="divide-y divide-[var(--color-border)]">
                  {outfit.items.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-center justify-between gap-3 py-2.5 text-xs"
                    >
                      <div className="min-w-0">
                        <Link
                          href={`/produit/${item.slug}`}
                          className="font-semibold hover:text-[var(--color-gold-text)]"
                        >
                          {item.name}
                        </Link>
                        <p className="text-[var(--color-fg-muted)]">
                          {item.brand} · {item.totalAvailableStock} en stock
                          {item.isAiGenerated ? " · Visuel illustratif" : ""}
                        </p>
                      </div>
                      <span className="tabular-nums font-semibold text-[var(--color-gold-text)]">
                        {formatPrice(item.minPriceXaf, "XAF", "fr")}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="flex flex-wrap gap-2 pt-2">
                  <Button size="sm" onClick={() => addProposalToCart(outfit)}>
                    <ShoppingBag className="mr-1.5 h-3.5 w-3.5" /> Ajouter au panier
                  </Button>
                  <Link
                    href="/tenues"
                    className="inline-flex items-center rounded-lg border border-[var(--color-border-strong)] px-3 py-1.5 text-xs font-medium hover:border-[var(--color-gold)]"
                  >
                    Personnaliser dans l&apos;Outfit Builder →
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
