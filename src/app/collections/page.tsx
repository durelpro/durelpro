"use client";

import { usePreferences } from "@/components/providers/AppProviders";
import { Badge } from "@/components/ui/Badge";
import { ProductCard } from "@/components/catalog/ProductCard";
import {
  LuxuryReveal,
  StaggerContainer,
  StaggerItem,
} from "@/components/motion/MotionPrimitives";
import { CURATED_COLLECTIONS, getStorefrontItems } from "@/lib/media/manifest";

export default function CollectionsPage() {
  const { locale } = usePreferences();
  const allItems = getStorefrontItems();

  return (
    <div className="mx-auto max-w-7xl space-y-14 px-4 py-8 sm:space-y-16 sm:px-6 sm:py-12 lg:px-10">
      <LuxuryReveal className="max-w-3xl space-y-3">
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
            ? "Chaque collection met en lumière nos photographies réelles en boutique ainsi que nos pièces d'inspiration identifiées par leur badge."
            : "Each collection highlights our real boutique photographs alongside clearly labeled editorial visuals."}
        </p>
      </LuxuryReveal>

      {CURATED_COLLECTIONS.map((collection) => {
        const items = allItems.filter(
          (item) => item.collectionSlug === collection.slug
        );
        return (
          <section
            key={collection.slug}
            id={collection.slug}
            className="scroll-mt-24 space-y-6"
          >
            <LuxuryReveal className="space-y-2 border-b border-[var(--color-border)] pb-4">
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
            </LuxuryReveal>

            <StaggerContainer className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3">
              {items.map((item) => (
                <StaggerItem key={item.id} className="h-full">
                  <ProductCard item={item} />
                </StaggerItem>
              ))}
            </StaggerContainer>
          </section>
        );
      })}
    </div>
  );
}
