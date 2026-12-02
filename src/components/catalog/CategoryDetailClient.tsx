"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { usePreferences } from "@/components/providers/AppProviders";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { ProductCard } from "@/components/catalog/ProductCard";
import {
  LuxuryReveal,
  StaggerContainer,
  StaggerItem,
} from "@/components/motion/MotionPrimitives";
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
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-10">
      <Link
        href="/catalogue"
        className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.16em] text-[var(--color-gold-text)] hover:underline"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        {locale === "fr" ? "Retour au catalogue" : "Back to catalog"}
      </Link>

      <LuxuryReveal className="mt-5 max-w-3xl space-y-3">
        <Badge variant="gold">
          {locale === "fr" ? "CATÉGORIE" : "CATEGORY"} ·{" "}
          {category.group.toUpperCase()}
        </Badge>
        <h1 className="font-display text-4xl font-semibold text-[var(--color-fg)] sm:text-5xl">
          {title}
        </h1>
        <p className="text-sm text-[var(--color-fg-muted)]">
          {locale === "fr"
            ? `${items.length} pièce(s) actuellement référencée(s) dans cette ligne.`
            : `${items.length} item(s) currently listed in this universe.`}
        </p>
      </LuxuryReveal>

      {items.length === 0 ? (
        <Card variant="elevated" className="mt-8 p-8 text-center">
          <h2 className="font-display text-2xl font-semibold text-[var(--color-fg)]">
            {locale === "fr"
              ? `Ligne « ${title} » bientôt disponible`
              : `Line "${title}" coming soon`}
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-[var(--color-fg-muted)]">
            {locale === "fr"
              ? "De nouvelles pièces exclusives arrivent prochainement dans cet univers. Explorez l'ensemble du vestiaire dès maintenant."
              : "New exclusive pieces are arriving soon in this universe. Explore the full wardrobe right now."}
          </p>
          <div className="mt-5">
            <Link
              href="/catalogue"
              className="inline-flex min-h-11 items-center rounded-xl bg-[var(--color-gold)] px-6 text-sm font-semibold text-[#070709]"
            >
              {locale === "fr" ? "Voir tout le vestiaire" : "View full wardrobe"}
            </Link>
          </div>
        </Card>
      ) : (
        <StaggerContainer className="mt-7 grid grid-cols-2 gap-3 sm:mt-8 sm:gap-6 lg:grid-cols-3">
          {items.map((item, idx) => (
            <StaggerItem key={item.id} className="h-full">
              <ProductCard item={item} priority={idx < 4} />
            </StaggerItem>
          ))}
        </StaggerContainer>
      )}
    </div>
  );
}
