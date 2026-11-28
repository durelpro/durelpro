"use client";

import { usePreferences } from "@/components/providers/AppProviders";
import { Badge } from "@/components/ui/Badge";
import { ProductCard } from "@/components/catalog/ProductCard";
import { getStorefrontItems } from "@/lib/media/manifest";

export default function TendancesPage() {
  const { locale } = usePreferences();
  const items = getStorefrontItems().filter((item) => item.isTrending);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-10">
      <header className="max-w-3xl space-y-4">
        <Badge variant="gold">
          {locale === "fr" ? "SÉLECTION TENDANCES" : "TRENDING CURATION"}
        </Badge>
        <h1 className="font-display text-4xl font-semibold text-[var(--color-fg)] sm:text-5xl">
          {locale === "fr"
            ? "Les Pièces les Plus Convoitées"
            : "Most Coveted Pieces"}
        </h1>
        <p className="text-sm leading-relaxed text-[var(--color-fg-muted)] sm:text-base">
          {locale === "fr"
            ? "Sneakers collector, mocassins J.M. Weston bi-matière et pièces phares sélectionnées entre Douala, Yaoundé et Paris."
            : "Collector sneakers, J.M. Weston bi-material loafers and signature pieces curated between Douala, Yaoundé and Paris."}
        </p>
      </header>

      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item, idx) => (
          <ProductCard key={item.id} item={item} priority={idx < 3} />
        ))}
      </div>
    </div>
  );
}
