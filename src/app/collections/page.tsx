"use client";

import { usePreferences } from "@/components/providers/AppProviders";
import { Badge } from "@/components/ui/Badge";
import { ProductCard } from "@/components/catalog/ProductCard";
import { CURATED_COLLECTIONS, getStorefrontItems } from "@/lib/media/manifest";

export default function CollectionsPage() {
  const { locale } = usePreferences();
  const allItems = getStorefrontItems();

  return (
    <div className="mx-auto max-w-7xl space-y-16 px-4 py-12 sm:px-6 lg:px-10">
      <header className="max-w-3xl space-y-4">
        <Badge variant="gold">
          {locale === "fr" ? "COLLECTIONS ZAPATA SHOP" : "ZAPATA SHOP COLLECTIONS"}
        </Badge>
        <h1 className="font-display text-4xl font-semibold text-[var(--color-fg)] sm:text-5xl">
          {locale === "fr"
            ? "Capsules & Sélections Éditoriales"
            : "Capsules & Editorial Selections"}
        </h1>
        <p className="text-sm leading-relaxed text-[var(--color-fg-muted)] sm:text-base">
          {locale === "fr"
            ? "Chaque collection distingue clairement les photographies réelles du propriétaire (/articles) et les visuels illustratifs (/articles/generes)."
            : "Each collection clearly distinguishes real owner photographs (/articles) from illustrative studio visuals (/articles/generes)."}
        </p>
      </header>

      {CURATED_COLLECTIONS.map((collection) => {
        const items = allItems.filter(
          (item) => item.collectionSlug === collection.slug
        );
        return (
          <section
            key={collection.slug}
            id={collection.slug}
            className="space-y-6 scroll-mt-24"
          >
            <div className="space-y-2 border-b border-[var(--color-border)] pb-4">
              <Badge
                variant={
                  collection.slug === "sneakers-collector" ? "success" : "gold"
                }
              >
                {locale === "fr" ? collection.badgeFr : collection.badgeEn}
              </Badge>
              <h2 className="font-display text-3xl font-semibold text-[var(--color-fg)]">
                {locale === "fr" ? collection.titleFr : collection.titleEn}
              </h2>
              <p className="max-w-2xl text-sm text-[var(--color-fg-muted)]">
                {locale === "fr"
                  ? collection.subtitleFr
                  : collection.subtitleEn}
              </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((item) => (
                <ProductCard key={item.id} item={item} />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
