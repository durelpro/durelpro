"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Info, Search } from "lucide-react";
import { usePreferences } from "@/components/providers/AppProviders";
import { CATALOG_CATEGORIES } from "@/config/site";
import { getStorefrontItems } from "@/lib/media/manifest";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ZapataLoader } from "@/components/ui/Loader";
import { ProductCard } from "@/components/catalog/ProductCard";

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
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-10">
      <div className="max-w-3xl space-y-4">
        <Badge variant="gold">
          {locale === "fr"
            ? "CATALOGUE ZAPATA · AVIF / WEBP / LQIP"
            : "ZAPATA CATALOG · AVIF / WEBP / LQIP"}
        </Badge>
        <h1 className="font-display text-4xl font-semibold text-[var(--color-fg)] sm:text-5xl">
          {locale === "fr" ? "Le Vestiaire Complet" : "The Complete Wardrobe"}
        </h1>
        <p className="text-sm leading-relaxed text-[var(--color-fg-muted)] sm:text-base">
          {locale === "fr"
            ? "Les photographies réelles du propriétaire (/articles) sont toujours affichées en priorité. Les pièces d'extension de catalogue (/articles/generes) portent systématiquement le badge « Visuel illustratif »."
            : "Real owner photographs (/articles) are always displayed first. Catalog expansion items (/articles/generes) always display the 'Visuel illustratif' badge."}
        </p>
      </div>

      {/* Transparency notice */}
      <div
        role="note"
        className="mt-6 flex items-start gap-3 rounded-xl border border-[var(--color-gold-border)] bg-[var(--color-gold-soft)] p-4 text-sm"
      >
        <Info className="mt-0.5 h-5 w-5 shrink-0 text-[var(--color-gold-text)]" aria-hidden="true" />
        <p className="text-[var(--color-fg-muted)]">
          <strong className="text-[var(--color-fg)]">
            {locale === "fr" ? "Transparence visuelle : " : "Visual transparency: "}
          </strong>
          {locale === "fr"
            ? "10 pièces issues de vraies photographies (/articles) + 8 pièces illustratives (/articles/generes, isAiGenerated = true). Aucune photo IA n'est présentée comme une vraie photographie."
            : "10 real owner photographs (/articles) + 8 illustrative visuals (/articles/generes, isAiGenerated = true). No AI visual is presented as a real product photograph."}
        </p>
      </div>

      {/* Search + Provenance Controls */}
      <div className="mt-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--color-fg-muted)]"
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
            className="min-h-11 w-full rounded-lg border border-[var(--color-border-strong)] bg-[var(--color-surface)] pr-4 pl-10 text-sm text-[var(--color-fg)] placeholder:text-[var(--color-fg-muted)]/60 focus:border-[var(--color-gold)]"
          />
        </div>

        <div className="flex flex-wrap gap-2" role="group" aria-label="Filtre d'origine des visuels">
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
              className={`min-h-10 rounded-lg border px-3.5 text-xs font-medium transition-colors cursor-pointer ${
                provenance === opt.id
                  ? "border-[var(--color-gold)] bg-[var(--color-gold)] text-[#09090B]"
                  : "border-[var(--color-border-strong)] bg-[var(--color-surface)] text-[var(--color-fg-muted)] hover:text-[var(--color-fg)]"
              }`}
            >
              {locale === "fr" ? opt.fr : opt.en}
            </button>
          ))}
        </div>
      </div>

      {/* Category Pills */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-b border-[var(--color-border)] pb-5">
        <div
          className="flex flex-wrap items-center gap-2"
          role="group"
          aria-label={dict.cataloguePage.filterByCategory}
        >
          <button
            type="button"
            onClick={() => handleSelectCategory("all")}
            aria-pressed={selectedCategory === "all"}
            className={`min-h-9 rounded-lg border px-3.5 text-xs font-medium uppercase tracking-wider transition-colors cursor-pointer ${
              selectedCategory === "all"
                ? "border-[var(--color-gold)] bg-[var(--color-gold)] text-[#09090B]"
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
                className={`min-h-9 rounded-lg border px-3 text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? "border-[var(--color-gold)] bg-[var(--color-gold)] text-[#09090B]"
                    : "border-[var(--color-border-strong)] bg-[var(--color-surface)] text-[var(--color-fg-muted)] hover:text-[var(--color-fg)]"
                }`}
              >
                {locale === "fr" ? cat.nameFr : cat.nameEn}
                {count > 0 ? ` (${count})` : ""}
              </button>
            );
          })}
        </div>

        <p className="text-xs font-medium uppercase tracking-[0.16em] text-[var(--color-fg-muted)]">
          {filteredItems.length} {dict.cataloguePage.resultsCount}
        </p>
      </div>

      {/* Product Grid */}
      {filteredItems.length === 0 ? (
        <Card variant="elevated" className="mt-8 p-8 text-center">
          <h2 className="font-display text-2xl font-semibold text-[var(--color-fg)]">
            {locale === "fr"
              ? "Aucune pièce ne correspond à ces critères"
              : "No pieces match these criteria"}
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-[var(--color-fg-muted)]">
            {locale === "fr"
              ? "Réinitialisez les filtres ou ajoutez des pièces à cette catégorie via l'administration."
              : "Reset filters or add pieces to this category through the admin portal."}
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
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((item, idx) => (
            <ProductCard key={item.id} item={item} priority={idx < 3} />
          ))}
        </div>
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
