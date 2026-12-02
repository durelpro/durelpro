"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { Info, Search, Sparkles } from "lucide-react";
import { usePreferences } from "@/components/providers/AppProviders";
import { CATALOG_CATEGORIES } from "@/config/site";
import { getStorefrontItems } from "@/lib/media/manifest";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ZapataLoader } from "@/components/ui/Loader";
import { ProductCard } from "@/components/catalog/ProductCard";
import {
  LUXURY_EASE,
  LuxuryReveal,
  StaggerContainer,
  StaggerItem,
} from "@/components/motion/MotionPrimitives";

type ProvenanceFilter = "all" | "real-only" | "illustrative-only";

function CatalogueContent() {
  const { dict, locale } = usePreferences();
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryCategory = searchParams.get("categorie") ?? "all";

  const [selectedCategory, setSelectedCategory] = useState<string>(queryCategory);
  const [provenance, setProvenance] = useState<ProvenanceFilter>("all");
  const [query, setQuery] = useState("");

  useEffect(() => {
    setSelectedCategory(queryCategory);
  }, [queryCategory]);

  const allItems = useMemo(() => getStorefrontItems(), []);

  function handleSelectCategory(slug: string) {
    setSelectedCategory(slug);
    const nextUrl =
      slug === "all"
        ? "/catalogue"
        : `/catalogue?categorie=${encodeURIComponent(slug)}`;
    router.replace(nextUrl, { scroll: false });
  }

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allItems.filter((item) => {
      if (selectedCategory !== "all" && item.categorySlug !== selectedCategory) {
        return false;
      }
      if (provenance === "real-only" && item.isAiGenerated) {
        return false;
      }
      if (provenance === "illustrative-only" && !item.isAiGenerated) {
        return false;
      }
      if (q) {
        const hay = `${item.modelName} ${item.brand} ${item.descriptionFr} ${item.descriptionEn} ${item.categorySlug}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allItems, selectedCategory, provenance, query]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-10">
      <LuxuryReveal className="max-w-3xl space-y-3">
        <Badge variant="gold">
          <Sparkles className="h-3 w-3" aria-hidden="true" />
          {locale === "fr" ? "MAISON ZAPATA · VESTIAIRE" : "HOUSE OF ZAPATA · WARDROBE"}
        </Badge>
        <h1 className="font-display text-4xl font-semibold text-[var(--color-fg)] sm:text-5xl">
          {locale === "fr" ? "Le Vestiaire Complet" : "The Complete Wardrobe"}
        </h1>
        <p className="text-sm leading-relaxed text-[var(--color-fg-muted)] sm:text-base">
          {locale === "fr"
            ? "Nos photographies réelles prises en boutique sont toujours mises en avant en priorité. Les pièces d'extension portent systématiquement le badge « Visuel illustratif »."
            : "Real boutique photographs are always featured first. Extended wardrobe pieces always carry the 'Visuel illustratif' badge."}
        </p>
      </LuxuryReveal>

      {/* Subtle Editorial Transparency Notice */}
      <div
        role="note"
        className="mt-5 flex items-start gap-2.5 rounded-2xl border border-[var(--color-gold-border)]/60 bg-[var(--color-gold-soft)]/70 px-4 py-3 text-xs sm:text-sm"
      >
        <Info
          className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-gold-text)]"
          aria-hidden="true"
        />
        <p className="text-[var(--color-fg-muted)]">
          <strong className="text-[var(--color-fg)]">
            {locale === "fr" ? "Transparence ZAPATA : " : "ZAPATA Transparency: "}
          </strong>
          {locale === "fr"
            ? "10 pièces photographiées en boutique + 8 pièces d'inspiration signalées « Visuel illustratif »."
            : "10 real boutique photographs + 8 curated inspiration visuals marked 'Visuel illustratif'."}
        </p>
      </div>

      {/* Search + Provenance Controls */}
      <div className="mt-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="relative max-w-md flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--color-gold-text)]"
            aria-hidden="true"
          />
          <label htmlFor="catalog-search" className="sr-only">
            {locale === "fr" ? "Rechercher un modèle ou une marque" : "Search model or brand"}
          </label>
          <input
            id="catalog-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              locale === "fr"
                ? "Rechercher (Air Max, Weston, Ndop, Oud…)"
                : "Search (Air Max, Weston, Ndop, Oud…)"
            }
            className="min-h-11 w-full rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-surface)] pr-4 pl-10 text-base text-[var(--color-fg)] placeholder:text-[var(--color-fg-muted)]/60 focus:border-[var(--color-gold)] sm:text-sm"
          />
        </div>

        <div
          className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0"
          role="group"
          aria-label="Filtre d'origine des visuels"
        >
          {(
            [
              { id: "all", fr: "Tout (Réelles d'abord)", en: "All (Real first)" },
              { id: "real-only", fr: "Photos réelles (10)", en: "Real photos (10)" },
              { id: "illustrative-only", fr: "Visuels illustratifs (8)", en: "Illustrative (8)" },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setProvenance(opt.id)}
              aria-pressed={provenance === opt.id}
              className={`min-h-10 shrink-0 cursor-pointer rounded-full border px-3.5 text-xs font-medium transition-all ${
                provenance === opt.id
                  ? "border-[var(--color-gold)] bg-[var(--color-gold)] font-semibold text-[#070709] shadow-[var(--shadow-gold-glow)]"
                  : "border-[var(--color-border-strong)] bg-[var(--color-surface)] text-[var(--color-fg-muted)] hover:border-[var(--color-gold-border)] hover:text-[var(--color-fg)]"
              }`}
            >
              {locale === "fr" ? opt.fr : opt.en}
            </button>
          ))}
        </div>
      </div>

      {/* Category Pills — Horizontal swipe rail on mobile instead of giant wrapped wall! */}
      <div className="mt-4 flex flex-col gap-3 border-b border-[var(--color-border)] pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div
          className="no-scrollbar -mx-4 flex items-center gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0"
          role="group"
          aria-label={dict.cataloguePage.filterByCategory}
        >
          <button
            type="button"
            onClick={() => handleSelectCategory("all")}
            aria-pressed={selectedCategory === "all"}
            className={`min-h-9 shrink-0 cursor-pointer rounded-full border px-4 text-xs font-medium uppercase tracking-wider transition-all ${
              selectedCategory === "all"
                ? "border-[var(--color-gold)] bg-[var(--color-gold)] font-semibold text-[#070709]"
                : "border-[var(--color-border-strong)] bg-[var(--color-surface)] text-[var(--color-fg-muted)] hover:text-[var(--color-fg)]"
            }`}
          >
            {dict.cataloguePage.allCategories}
          </button>

          {CATALOG_CATEGORIES.map((cat) => {
            const active = selectedCategory === cat.slug;
            const count = allItems.filter(
              (a) => a.categorySlug === cat.slug
            ).length;
            return (
              <button
                key={cat.slug}
                type="button"
                onClick={() => handleSelectCategory(cat.slug)}
                aria-pressed={active}
                className={`min-h-9 shrink-0 cursor-pointer rounded-full border px-3.5 text-xs font-medium transition-all ${
                  active
                    ? "border-[var(--color-gold)] bg-[var(--color-gold)] font-semibold text-[#070709]"
                    : "border-[var(--color-border-strong)] bg-[var(--color-surface)] text-[var(--color-fg-muted)] hover:border-[var(--color-gold-border)] hover:text-[var(--color-fg)]"
                }`}
              >
                {locale === "fr" ? cat.nameFr : cat.nameEn}
                {count > 0 ? ` (${count})` : ""}
              </button>
            );
          })}
        </div>

        <p className="shrink-0 text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--color-fg-muted)]">
          {filteredItems.length} {dict.cataloguePage.resultsCount}
        </p>
      </div>

      {/* Product Grid — 2 Columns on Mobile, 3 on Desktop */}
      {filteredItems.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: LUXURY_EASE }}
        >
          <Card variant="elevated" className="mt-8 p-8 text-center">
            <h2 className="font-display text-2xl font-semibold text-[var(--color-fg)]">
              {locale === "fr"
                ? "Aucune pièce ne correspond à ces critères"
                : "No pieces match these criteria"}
            </h2>
            <p className="mx-auto mt-2 max-w-xl text-sm text-[var(--color-fg-muted)]">
              {locale === "fr"
                ? "Réinitialisez vos filtres pour découvrir l'ensemble du vestiaire ZAPATA."
                : "Reset your filters to explore the complete ZAPATA wardrobe."}
            </p>
            <div className="mt-5">
              <Button
                variant="primary"
                onClick={() => {
                  handleSelectCategory("all");
                  setProvenance("all");
                  setQuery("");
                }}
              >
                {dict.cataloguePage.allCategories}
              </Button>
            </div>
          </Card>
        </motion.div>
      ) : (
        <StaggerContainer
          key={`${selectedCategory}-${provenance}-${query}`}
          className="mt-6 grid grid-cols-2 gap-3 sm:mt-8 sm:gap-6 lg:grid-cols-3"
        >
          {filteredItems.map((item, idx) => (
            <StaggerItem key={item.id} className="h-full">
              <ProductCard item={item} priority={idx < 4} />
            </StaggerItem>
          ))}
        </StaggerContainer>
      )}
    </div>
  );
}

export default function CataloguePage() {
  return (
    <Suspense fallback={<ZapataLoader />}>
      <CatalogueContent />
    </Suspense>
  );
}
