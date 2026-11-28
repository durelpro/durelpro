"use client";

import { useState } from "react";
import Link from "next/link";
import { Heart, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/Card";
import { useToast } from "@/components/ui/Toast";

export interface WishlistEntryView {
  readonly id: string;
  readonly productId: string;
  readonly slug: string;
  readonly name: string;
  readonly brand: string;
  readonly imageUrl: string | null;
  readonly isAiGenerated: boolean;
}

export function WishlistPageClient({
  initialItems,
}: {
  initialItems: readonly WishlistEntryView[];
}) {
  const { notify } = useToast();
  const [items, setItems] = useState<WishlistEntryView[]>([...initialItems]);

  async function handleRemove(productId: string, name: string) {
    const res = await fetch("/api/wishlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId }),
    });
    if (res.ok) {
      setItems((prev) => prev.filter((item) => item.productId !== productId));
      notify({
        type: "info",
        title: "Retiré des favoris",
        description: name,
      });
    }
  }

  if (items.length === 0) {
    return (
      <Card variant="elevated" className="p-8 text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-[var(--color-gold-border)] bg-[var(--color-gold-soft)] text-[var(--color-gold-text)]">
          <Heart className="h-5 w-5" aria-hidden="true" />
        </div>
        <h2 className="font-display text-2xl font-semibold text-[var(--color-fg)]">
          Votre sélection de favoris est vide
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-[var(--color-fg-muted)]">
          Enregistrez vos pièces préférées depuis leurs fiches produits pour les
          retrouver instantanément sur tous vos appareils.
        </p>
        <div className="mt-5">
          <Link
            href="/catalogue"
            className="inline-flex min-h-11 items-center rounded-lg bg-[var(--color-gold)] px-6 text-sm font-semibold text-[#09090B]"
          >
            Explorer le catalogue
          </Link>
        </div>
      </Card>
    );
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item) => (
        <Card key={item.id} variant="interactive" className="flex flex-col overflow-hidden p-0">
          {item.imageUrl && (
            <Link
              href={`/produit/${item.slug}`}
              className="relative block aspect-square overflow-hidden bg-[var(--color-bg-subtle)]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.imageUrl}
                alt={item.name}
                className="h-full w-full object-cover"
              />
              {item.isAiGenerated && (
                <div className="absolute top-3 left-3">
                  <Badge variant="illustrative">Visuel illustratif</Badge>
                </div>
              )}
            </Link>
          )}
          <div className="flex flex-1 flex-col p-5">
            <CardHeader className="mb-2">
              <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--color-camel)]">
                {item.brand}
              </span>
              <CardTitle className="text-lg">
                <Link
                  href={`/produit/${item.slug}`}
                  className="hover:text-[var(--color-gold-text)]"
                >
                  {item.name}
                </Link>
              </CardTitle>
            </CardHeader>
            <CardContent className="flex-1" />
            <CardFooter className="pt-3">
              <Link
                href={`/produit/${item.slug}`}
                className="text-xs font-medium text-[var(--color-gold-text)] hover:underline"
              >
                Voir la fiche →
              </Link>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => void handleRemove(item.productId, item.name)}
                aria-label={`Retirer ${item.name} des favoris`}
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </Button>
            </CardFooter>
          </div>
        </Card>
      ))}
    </div>
  );
}
