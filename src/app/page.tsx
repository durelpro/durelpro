"use client";

import Link from "next/link";
import { ArrowRight, CheckCircle2, Globe2, Sparkles } from "lucide-react";
import { motion } from "framer-motion";
import { usePreferences } from "@/components/providers/AppProviders";
import { Badge } from "@/components/ui/Badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { ProductCard } from "@/components/catalog/ProductCard";
import { InteractiveShowcase } from "@/components/showcase/InteractiveShowcase";
import { CATALOG_CATEGORIES } from "@/config/site";
import {
  CURATED_COLLECTIONS,
  getMediaManifestSummary,
  getStorefrontItems,
} from "@/lib/media/manifest";

export default function HomePage() {
  const { dict, locale } = usePreferences();
  const allItems = getStorefrontItems();
  const realOwnerItems = allItems.filter((item) => !item.isAiGenerated);
  const spotlightReal = realOwnerItems[1] ?? realOwnerItems[0]!; // Supreme x Nike Air Max Dn studio shot
  const secondaryReal = realOwnerItems[5] ?? realOwnerItems[0]!; // J.M. Weston studio shot
  const mediaSummary = getMediaManifestSummary();

  return (
    <div className="relative overflow-hidden">
      {/* Subtle gold atmospheric halo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 h-[440px] w-[720px] -translate-x-1/2 rounded-full opacity-20 blur-3xl"
        style={{
          background:
            "radial-gradient(circle, rgba(212,175,55,0.45) 0%, rgba(110,29,42,0.2) 50%, transparent 75%)",
        }}
      />

      {/* Editorial Hero Section */}
      <section className="relative mx-auto max-w-7xl px-4 pt-12 pb-16 sm:px-6 sm:pt-18 lg:px-10 lg:pt-22">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-6 lg:col-span-6"
          >
            <Badge variant="gold">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              {dict.hero.eyebrow}
            </Badge>

            <h1 className="font-display text-5xl font-semibold leading-[1.03] tracking-tight text-[var(--color-fg)] sm:text-6xl lg:text-7xl">
              {dict.hero.titleLine1}{" "}
              <span className="text-[var(--color-gold-text)]">
                {dict.hero.titleAccent}
              </span>
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-[var(--color-fg-muted)] sm:text-lg">
              {dict.hero.subtitle}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/catalogue"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-[var(--color-gold)] px-6 text-sm font-semibold uppercase tracking-wider text-[#09090B] shadow-[var(--shadow-gold-glow)] transition-all hover:brightness-110"
              >
                {dict.hero.ctaCatalogue}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>

              <Link
                href="/collections"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-[var(--color-gold-border)] bg-transparent px-6 text-sm font-semibold uppercase tracking-wider text-[var(--color-gold-text)] transition-colors hover:bg-[var(--color-gold-soft)]"
              >
                {locale === "fr" ? "Voir les collections" : "View collections"}
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[var(--color-border)] pt-6 text-xs text-[var(--color-fg-muted)]">
              <span className="inline-flex items-center gap-2">
                <Globe2 className="h-4 w-4 text-[var(--color-gold-text)]" aria-hidden="true" />
                <strong className="font-medium text-[var(--color-fg)]">
                  {dict.hero.marketsValue}
                </strong>
              </span>
              <span>{dict.hero.currencyNote}</span>
            </div>
          </motion.div>

          {/* Real Owner Photography Dual Editorial Spotlight */}
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.55, delay: 0.08 }}
            className="grid gap-4 sm:grid-cols-2 lg:col-span-6"
          >
            {[spotlightReal, secondaryReal].map((piece) => (
              <Link
                key={piece.id}
                href={`/categories/${piece.categorySlug}`}
                className="group relative flex flex-col overflow-hidden rounded-2xl border border-[var(--color-gold-border)] bg-[var(--color-surface)] shadow-[var(--shadow-elevated)]"
              >
                <div
                  className="relative aspect-[4/5] w-full overflow-hidden bg-cover bg-center"
                  style={{ backgroundImage: `url(${piece.media.lqipDataUri})` }}
                >
                  <picture>
                    <source srcSet={piece.media.avifUrl} type="image/avif" />
                    <source srcSet={piece.media.webpUrl} type="image/webp" />
                    <img
                      src={piece.media.webpUrl}
                      alt={piece.modelName}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </picture>
                  <div className="absolute top-3 left-3">
                    <Badge variant="success">
                      <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                      {locale === "fr" ? "Photo réelle" : "Real photo"}
                    </Badge>
                  </div>
                </div>
                <div className="p-4">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[var(--color-camel)]">
                    {piece.brand}
                  </p>
                  <p className="mt-1 font-display text-base font-semibold leading-snug text-[var(--color-fg)]">
                    {piece.modelName}
                  </p>
                </div>
              </Link>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Interactive 4-Mode Signature Showcase */}
      <InteractiveShowcase items={allItems} />

      {/* Priority Real Owner Pieces Grid */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl space-y-2">
            <Badge variant="success">
              {locale === "fr"
                ? "PRIORITÉ PHOTOS RÉELLES · /ARTICLES"
                : "REAL PHOTOGRAPHY PRIORITY · /ARTICLES"}
            </Badge>
            <h2 className="font-display text-3xl font-semibold text-[var(--color-fg)] sm:text-4xl">
              {locale === "fr"
                ? "Sélection photographiée par la boutique"
                : "Photographed directly by the boutique"}
            </h2>
          </div>
          <Link
            href="/catalogue"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--color-gold-text)] hover:underline"
          >
            {locale === "fr"
              ? `Voir les ${realOwnerItems.length} pièces réelles`
              : `View all ${realOwnerItems.length} real pieces`}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {realOwnerItems.slice(0, 6).map((item, idx) => (
            <ProductCard key={item.id} item={item} priority={idx < 3} />
          ))}
        </div>
      </section>

      {/* Curated Collections Preview */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-2">
            <Badge variant="gold">
              {locale === "fr" ? "COLLECTIONS ÉDITORIALES" : "CURATED COLLECTIONS"}
            </Badge>
            <h2 className="font-display text-3xl font-semibold text-[var(--color-fg)] sm:text-4xl">
              {locale === "fr"
                ? "Quatre univers, une seule exigence"
                : "Four universes, one uncompromising standard"}
            </h2>
          </div>
          <Link
            href="/collections"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--color-gold-text)] hover:underline"
          >
            {locale === "fr" ? "Toutes les collections" : "All collections"}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-2">
          {CURATED_COLLECTIONS.map((col) => (
            <Card key={col.slug} variant="interactive">
              <CardHeader>
                <Badge
                  variant={col.slug === "sneakers-collector" ? "success" : "gold"}
                  className="w-fit"
                >
                  {locale === "fr" ? col.badgeFr : col.badgeEn}
                </Badge>
                <CardTitle className="mt-2 text-2xl">
                  {locale === "fr" ? col.titleFr : col.titleEn}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="leading-relaxed">
                  {locale === "fr" ? col.subtitleFr : col.subtitleEn}
                </p>
                <Link
                  href={`/collections#${col.slug}`}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--color-gold-text)] hover:underline"
                >
                  {locale === "fr" ? "Explorer la collection" : "Explore collection"}
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Extensible Categories Taxonomy */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-10">
        <Card variant="elevated" className="p-6 sm:p-10">
          <div className="max-w-2xl space-y-3">
            <Badge variant="gold">{dict.categoriesSection.eyebrow}</Badge>
            <h2 className="font-display text-3xl font-semibold text-[var(--color-fg)] sm:text-4xl">
              {dict.categoriesSection.heading}
            </h2>
            <p className="text-sm leading-relaxed text-[var(--color-fg-muted)] sm:text-base">
              {dict.categoriesSection.description}
            </p>
          </div>

          <div className="mt-8 flex flex-wrap gap-2.5">
            {CATALOG_CATEGORIES.map((category) => (
              <Link
                key={category.slug}
                href={`/categories/${category.slug}`}
                className="inline-flex min-h-10 items-center rounded-lg border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-4 text-xs font-medium tracking-wide text-[var(--color-fg)] transition-colors hover:border-[var(--color-gold-border)] hover:text-[var(--color-gold-text)]"
              >
                {locale === "fr" ? category.nameFr : category.nameEn}
              </Link>
            ))}
          </div>

          <p className="mt-6 text-xs text-[var(--color-fg-muted)]">
            {locale === "fr"
              ? `Pipeline médias actif : ${mediaSummary.totalOptimized} visuels optimisés (AVIF + WebP + LQIP), ${mediaSummary.duplicatesExcludedCount} doublons exclus automatiquement, originaux intacts.`
              : `Active media pipeline: ${mediaSummary.totalOptimized} optimized assets (AVIF + WebP + LQIP), ${mediaSummary.duplicatesExcludedCount} duplicates excluded, originals preserved.`}
          </p>
        </Card>
      </section>
    </div>
  );
}
