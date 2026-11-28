"use client";

import { usePreferences } from "@/components/providers/AppProviders";
import { Badge } from "@/components/ui/Badge";
import { ProductCard } from "@/components/catalog/ProductCard";
import { getStorefrontItems } from "@/lib/media/manifest";

export default function NouveautesPage() {
  const { locale } = usePreferences();
  const items = getStorefrontItems().filter((item) => item.isNewArrival);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-10">
      <header className="max-w-3xl space-y-4">
        <Badge variant="gold">
          {locale === "fr" ? "ARRIVAGES & NOUVEAUTÉS" : "NEW ARRIVALS"}
        </Badge>
        <h1 className="font-display text-4xl font-semibold text-[var(--color-fg)] sm:text-5xl">
          {locale === "fr" ? "Dernières Arrivées" : "Latest Arrivals"}
        </h1>
        <p className="text-sm leading-relaxed text-[var(--color-fg-muted)] sm:text-base">
          {locale === "fr"
            ? "Les dernières pièces photographiées par la boutique en priorité, suivies des nouveautés illustratives du vestiaire ZAPATA."
            : "Latest pieces photographed by the boutique first, followed by illustrative ZAPATA wardrobe additions."}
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
