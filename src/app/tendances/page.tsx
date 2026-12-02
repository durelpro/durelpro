"use client";

import { usePreferences } from "@/components/providers/AppProviders";
import { Badge } from "@/components/ui/Badge";
import { ProductCard } from "@/components/catalog/ProductCard";
import {
  LuxuryReveal,
  StaggerContainer,
  StaggerItem,
} from "@/components/motion/MotionPrimitives";
import { getStorefrontItems } from "@/lib/media/manifest";

export default function TendancesPage() {
  const { locale } = usePreferences();
  const items = getStorefrontItems().filter((item) => item.isTrending);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-10">
      <LuxuryReveal className="max-w-3xl space-y-3">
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
      </LuxuryReveal>

      <StaggerContainer className="mt-7 grid grid-cols-2 gap-3 sm:mt-10 sm:gap-6 lg:grid-cols-3">
        {items.map((item, idx) => (
          <StaggerItem key={item.id} className="h-full">
            <ProductCard item={item} priority={idx < 4} />
          </StaggerItem>
        ))}
      </StaggerContainer>
    </div>
  );
}
