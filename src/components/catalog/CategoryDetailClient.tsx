"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { usePreferences } from "@/components/providers/AppProviders";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { ProductCard } from "@/components/catalog/ProductCard";
import type { CategoryDefinition } from "@/config/site";
import type { StorefrontItem } from "@/lib/media/manifest";

export function CategoryDetailClient({
  category,
  items,
}: {
  category: CategoryDefinition;
  items: readonly StorefrontItem[];
}) {
  const { locale } = usePreferences();
  const title = locale === "fr" ? category.nameFr : category.nameEn;

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-10">
      <Link
        href="/catalogue"
        className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.16em] text-[var(--color-gold-text)] hover:underline"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        {locale === "fr" ? "Retour au catalogue" : "Back to catalog"}
      </Link>

      <div className="mt-5 max-w-3xl space-y-3">
        <Badge variant="gold">
          {locale === "fr" ? "CATÉGORIE" : "CATEGORY"} ·{" "}
          {category.group.toUpperCase()}
        </Badge>
        <h1 className="font-display text-4xl font-semibold text-[var(--color-fg)] sm:text-5xl">
          {title}
        </h1>
        <p className="text-sm text-[var(--color-fg-muted)]">
          {locale === "fr"
            ? `${items.length} pièce(s) actuellement référencée(s) dans cette ligne. Les photographies réelles sont toujours affichées avant les visuels illustratifs.`
            : `${items.length} item(s) currently listed in this universe. Real photographs always appear before illustrative visuals.`}
        </p>
      </div>

      {items.length === 0 ? (
        <Card variant="elevated" className="mt-8 p-8 text-center">
          <h2 className="font-display text-2xl font-semibold text-[var(--color-fg)]">
            {locale === "fr"
              ? `Ligne « ${title} » prête à être alimentée`
              : `Line "${title}" ready for catalog items`}
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-[var(--color-fg-muted)]">
            {locale === "fr"
              ? "Cette catégorie est active dans PostgreSQL (ProductCategory). Aucune pièce fictive n'est affichée ici : ajoutez vos photos réelles dans /articles ou via l'administration."
              : "This category is active in PostgreSQL (ProductCategory). No fabricated items are displayed here: add real photos in /articles or via the admin dashboard."}
          </p>
          <div className="mt-5">
            <Link
              href="/catalogue"
              className="inline-flex min-h-11 items-center rounded-lg bg-[var(--color-gold)] px-5 text-sm font-semibold text-[#09090B]"
            >
              {locale === "fr" ? "Voir tout le vestiaire" : "View full wardrobe"}
            </Link>
          </div>
        </Card>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item, idx) => (
            <ProductCard key={item.id} item={item} priority={idx < 3} />
          ))}
        </div>
      )}
    </div>
  );
}
