"use client";

import * as React from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Heart,
  Share2,
  ShoppingBag,
  Sparkles,
  Trash2,
} from "lucide-react";
import { formatPrice } from "@/lib/currency";
import type {
  OutfitSlotKey,
  StylingCatalogItem,
} from "@/services/styling";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";

interface OutfitBuilderClientProps {
  slots: ReadonlyArray<{ key: OutfitSlotKey; labelFr: string }>;
  items: StylingCatalogItem[];
  initialSharedIds?: string[];
}

export function OutfitBuilderClient({
  slots,
  items,
  initialSharedIds = [],
}: OutfitBuilderClientProps) {
  const [activeSlot, setActiveSlot] = React.useState<OutfitSlotKey>("shoes");
  const [selectedBySlot, setSelectedBySlot] = React.useState<
    Partial<Record<OutfitSlotKey, StylingCatalogItem>>
  >(() => {
    if (initialSharedIds.length > 0) {
      const shared: Partial<Record<OutfitSlotKey, StylingCatalogItem>> = {};
      for (const id of initialSharedIds) {
        const found = items.find((i) => i.id === id);
        if (found) shared[found.slot] = found;
      }
      if (Object.keys(shared).length > 0) return shared;
    }
    const firstShoe = items.find(
      (i) => i.slot === "shoes" && i.totalAvailableStock > 0
    );
    return firstShoe ? { shoes: firstShoe } : {};
  });
  const [feedback, setFeedback] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);

  const selectedList = slots
    .map((s) => selectedBySlot[s.key])
    .filter((i): i is StylingCatalogItem => Boolean(i));

  const totalXaf = selectedList.reduce((acc, i) => acc + i.minPriceXaf, 0);
  const allInStock =
    selectedList.length > 0 &&
    selectedList.every((i) => i.totalAvailableStock > 0 && i.defaultVariantId);

  const slotItems = items.filter((i) => i.slot === activeSlot);

  function selectItem(item: StylingCatalogItem) {
    setSelectedBySlot((prev) => ({ ...prev, [item.slot]: item }));
    setFeedback(`« ${item.name} » ajouté à votre tenue.`);
  }

  function removeSlot(slot: OutfitSlotKey) {
    setSelectedBySlot((prev) => {
      const next = { ...prev };
      delete next[slot];
      return next;
    });
  }

  async function handleAiSuggestion() {
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/experiences/stylist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ occasion: "soiree", style: "luxe" }),
      });
      const data = (await res.json()) as {
        outfits?: Array<{ items: StylingCatalogItem[]; rationaleFr: string }>;
      };
      const first = data.outfits?.[0];
      if (!first) {
        setFeedback("Aucune suggestion disponible sur le stock actuel.");
        return;
      }
      const nextMap: Partial<Record<OutfitSlotKey, StylingCatalogItem>> = {};
      for (const item of first.items) {
        nextMap[item.slot] = item;
      }
      setSelectedBySlot(nextMap);
      setFeedback(first.rationaleFr);
    } finally {
      setBusy(false);
    }
  }

  async function handleAddOutfitToCart() {
    if (!allInStock) return;
    setBusy(true);
    setFeedback(null);
    try {
      for (const item of selectedList) {
        if (!item.defaultVariantId) continue;
        await fetch("/api/cart", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            variantId: item.defaultVariantId,
            quantity: 1,
          }),
        });
      }
      setFeedback(
        `${selectedList.length} pièce(s) ajoutée(s) à votre panier ZAPATA !`
      );
    } finally {
      setBusy(false);
    }
  }

  async function handleSaveWishlist() {
    setBusy(true);
    setFeedback(null);
    try {
      let saved = 0;
      for (const item of selectedList) {
        const res = await fetch("/api/wishlist", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productId: item.id }),
        });
        if (res.ok) saved++;
      }
      setFeedback(
        saved > 0
          ? `${saved} pièce(s) enregistrée(s) dans vos favoris.`
          : "Connectez-vous pour enregistrer cette tenue dans vos favoris."
      );
    } finally {
      setBusy(false);
    }
  }

  function handleShareWhatsApp() {
    const shareIds = selectedList.map((i) => i.id).join(",");
    const shareUrl =
      typeof window !== "undefined"
        ? `${window.location.origin}/tenues?ids=${encodeURIComponent(shareIds)}`
        : `/tenues?ids=${encodeURIComponent(shareIds)}`;
    const summary = selectedList
      .map(
        (i) => `- ${i.name} (${formatPrice(i.minPriceXaf, "XAF", "fr")})`
      )
      .join("\n");
    const text = `Ma tenue ZAPATA Shop :\n${summary}\nTotal : ${formatPrice(
      totalXaf,
      "XAF",
      "fr"
    )}\nVoir la tenue : ${shareUrl}`;
    void navigator.clipboard?.writeText(shareUrl);
    setFeedback("Lien de partage de votre tenue copié et prêt sur WhatsApp !");
    window.open(
      `https://wa.me/?text=${encodeURIComponent(text)}`,
      "_blank",
      "noopener,noreferrer"
    );
  }

  return (
    <div className="space-y-6">
      {feedback && (
        <div
          role="status"
          className="rounded-xl border border-[var(--color-gold)]/40 bg-[var(--color-gold)]/10 px-4 py-3 text-xs text-[var(--color-fg)]"
        >
          {feedback}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        {/* Catalogue glisser-déposer ou clic par catégorie de tenue */}
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {slots.map((slot) => {
              const count = items.filter((i) => i.slot === slot.key).length;
              const active = activeSlot === slot.key;
              return (
                <button
                  key={slot.key}
                  type="button"
                  onClick={() => setActiveSlot(slot.key)}
                  className={`rounded-full border px-4 py-2 text-xs font-medium transition ${
                    active
                      ? "border-[var(--color-gold)] bg-[var(--color-gold)] text-[#0A0A0A]"
                      : "border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-fg-muted)] hover:text-[var(--color-fg)]"
                  }`}
                >
                  {slot.labelFr} ({count})
                </button>
              );
            })}
          </div>

          {slotItems.length === 0 ? (
            <Card>
              <CardContent className="py-10 text-center text-xs text-[var(--color-fg-muted)]">
                Aucun article actuellement disponible dans cet emplacement. Vous pouvez
                glisser ou sélectionner des pièces dans les autres onglets.
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {slotItems.map((item) => {
                const chosen = selectedBySlot[item.slot]?.id === item.id;
                return (
                  <div
                    key={item.id}
                    draggable
                    onDragStart={(e) => {
                      e.dataTransfer.setData("text/plain", item.id);
                    }}
                    className={`rounded-2xl border p-4 transition ${
                      chosen
                        ? "border-[var(--color-gold)] bg-[var(--color-surface-elevated)]"
                        : "border-[var(--color-border)] bg-[var(--color-surface)]"
                    }`}
                  >
                    <div className="flex gap-3">
                      {item.imageUrl && (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          className="h-20 w-20 shrink-0 rounded-xl object-cover"
                        />
                      )}
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Badge variant="neutral">{item.brand}</Badge>
                          {item.isAiGenerated && (
                            <Badge variant="illustrative">Visuel illustratif</Badge>
                          )}
                        </div>
                        <Link
                          href={`/produit/${item.slug}`}
                          className="block truncate text-sm font-semibold hover:text-[var(--color-gold-text)]"
                        >
                          {item.name}
                        </Link>
                        <p className="tabular-nums text-xs font-semibold text-[var(--color-gold-text)]">
                          {formatPrice(item.minPriceXaf, "XAF", "fr")}
                        </p>
                        <p className="text-[11px] text-[var(--color-fg-muted)]">
                          {item.totalAvailableStock > 0
                            ? `${item.totalAvailableStock} en stock`
                            : "Rupture de stock"}
                        </p>
                      </div>
                    </div>
                    <div className="mt-3 flex justify-end">
                      <Button
                        size="sm"
                        variant={chosen ? "secondary" : "primary"}
                        disabled={item.totalAvailableStock <= 0}
                        onClick={() => selectItem(item)}
                      >
                        {chosen ? "Sélectionné" : "Ajouter à la tenue"}
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Zone Aperçu & Dropzone de la tenue */}
        <Card
          variant="luxury"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const draggedId = e.dataTransfer.getData("text/plain");
            const found = items.find((i) => i.id === draggedId);
            if (found && found.totalAvailableStock > 0) {
              selectItem(found);
            }
          }}
        >
          <CardHeader className="flex flex-row items-center justify-between gap-2">
            <CardTitle className="text-base">Aperçu de votre tenue</CardTitle>
            <Button
              size="sm"
              variant="ghost"
              disabled={busy}
              onClick={handleAiSuggestion}
            >
              <Sparkles className="mr-1 h-3.5 w-3.5 text-[var(--color-gold-text)]" />
              Suggestion IA
            </Button>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-[11px] text-[var(--color-fg-muted)]">
              Glissez-déposez un article ici ou cliquez sur « Ajouter à la tenue ».
            </p>

            <div className="space-y-2">
              {slots.map((slot) => {
                const picked = selectedBySlot[slot.key];
                return (
                  <div
                    key={slot.key}
                    className="flex items-center justify-between gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]/70 p-2.5 text-xs"
                  >
                    <div className="min-w-0">
                      <span className="text-[10px] uppercase tracking-wider text-[var(--color-fg-muted)]">
                        {slot.labelFr}
                      </span>
                      {picked ? (
                        <div className="truncate font-medium text-[var(--color-fg)]">
                          {picked.name} ·{" "}
                          <span className="text-[var(--color-gold-text)]">
                            {formatPrice(picked.minPriceXaf, "XAF", "fr")}
                          </span>
                        </div>
                      ) : (
                        <div className="text-[var(--color-fg-muted)]">
                          Emplacement libre
                        </div>
                      )}
                    </div>
                    {picked && (
                      <button
                        type="button"
                        aria-label={`Retirer ${slot.labelFr}`}
                        onClick={() => removeSlot(slot.key)}
                        className="text-red-400 hover:opacity-80"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="border-t border-[var(--color-border)] pt-3">
              <div className="flex items-center justify-between text-sm font-semibold">
                <span>Prix total exact</span>
                <span className="tabular-nums text-[var(--color-gold-text)]">
                  {formatPrice(totalXaf, "XAF", "fr")}
                </span>
              </div>
              <p className="mt-1 flex items-center gap-1 text-[11px] text-[var(--color-fg-muted)]">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                {allInStock
                  ? "Toutes les pièces sélectionnées sont disponibles en stock."
                  : "Sélectionnez au moins une pièce disponible."}
              </p>
            </div>

            <div className="flex flex-col gap-2">
              <Button
                disabled={!allInStock || busy}
                onClick={handleAddOutfitToCart}
              >
                <ShoppingBag className="mr-1.5 h-4 w-4" />
                Ajouter la tenue au panier
              </Button>
              <div className="grid grid-cols-2 gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={selectedList.length === 0 || busy}
                  onClick={handleSaveWishlist}
                >
                  <Heart className="mr-1 h-3.5 w-3.5" /> Favoris
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={selectedList.length === 0}
                  onClick={handleShareWhatsApp}
                >
                  <Share2 className="mr-1 h-3.5 w-3.5" /> Partager
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
