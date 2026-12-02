"use client";

import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Globe2,
  Layers,
  ShieldCheck,
  Sparkles,
  Truck,
  Wand2,
} from "lucide-react";
import { motion } from "framer-motion";
import { usePreferences } from "@/components/providers/AppProviders";
import { Badge } from "@/components/ui/Badge";
import { ProductCard } from "@/components/catalog/ProductCard";
import { InteractiveShowcase } from "@/components/showcase/InteractiveShowcase";
import {
  GoldAmbientHalo,
  LUXURY_EASE,
  LuxuryMarquee,
  LuxuryReveal,
  StaggerContainer,
  StaggerItem,
} from "@/components/motion/MotionPrimitives";
import { CATALOG_CATEGORIES } from "@/config/site";
import {
  CURATED_COLLECTIONS,
  getStorefrontItems,
} from "@/lib/media/manifest";

const MARQUEE_FR = [
  "MAISON ZAPATA",
  "DOUALA · YAOUNDÉ · PARIS",
  "L'OR DANS LA NUIT",
  "PIÈCES PHOTOGRAPHIÉES EN BOUTIQUE",
  "SNEAKERS COLLECTOR & HAUTE COUTURE",
  "PAIEMENT MOBILE MONEY & CARTE",
  "LIVRAISON CAMEROUN · AFRIQUE · EUROPE",
] as const;

const MARQUEE_EN = [
  "HOUSE OF ZAPATA",
  "DOUALA · YAOUNDÉ · PARIS",
  "GOLD IN THE NIGHT",
  "AUTHENTIC BOUTIQUE PHOTOGRAPHY",
  "COLLECTOR SNEAKERS & MODERN COUTURE",
  "MOBILE MONEY & CARD PAYMENTS",
  "CAMEROON · AFRICA · EUROPE DELIVERY",
] as const;

export default function HomePage() {
  const { dict, locale } = usePreferences();
  const allItems = getStorefrontItems();
  const realOwnerItems = allItems.filter((item) => !item.isAiGenerated);
  const spotlightReal = realOwnerItems[1] ?? realOwnerItems[0]!;
  const secondaryReal = realOwnerItems[5] ?? realOwnerItems[0]!;

  return (
    <div className="relative overflow-x-clip">
      <GoldAmbientHalo />

      {/* =====================================================================
          EDITORIAL HERO — Mobile-First Luxury Composition
         ===================================================================== */}
      <section className="relative mx-auto max-w-7xl px-4 pt-6 pb-10 sm:px-6 sm:pt-14 sm:pb-16 lg:px-10 lg:pt-20 lg:pb-20">
        <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Left Copy Column */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: LUXURY_EASE }}
            className="space-y-5 sm:space-y-6 lg:col-span-6"
          >
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.06, ease: LUXURY_EASE }}
            >
              <Badge variant="gold" className="rounded-full px-3 py-1">
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 animate-pulse rounded-full bg-[var(--color-gold)]"
                />
                {dict.hero.eyebrow}
              </Badge>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.12, ease: LUXURY_EASE }}
              className="font-display text-[2.75rem] font-semibold leading-[0.98] tracking-tight text-[var(--color-fg)] sm:text-6xl lg:text-[4.65rem]"
            >
              {dict.hero.titleLine1}{" "}
              <span className="gold-shimmer-text italic">
                {dict.hero.titleAccent}
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2, ease: LUXURY_EASE }}
              className="max-w-xl text-sm leading-relaxed text-[var(--color-fg-muted)] sm:text-base lg:text-lg"
            >
              {dict.hero.subtitle}
            </motion.p>

            {/* Primary & Secondary CTAs — Full thumb comfort on phone */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.26, ease: LUXURY_EASE }}
              className="grid grid-cols-1 gap-3 pt-1 sm:flex sm:flex-wrap sm:items-center"
            >
              <Link
                href="/catalogue"
                className="gold-shine-btn inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[var(--color-gold)] px-6 text-xs font-semibold uppercase tracking-[0.16em] text-[#070709] shadow-[var(--shadow-gold-glow)] transition-transform active:scale-[0.98] sm:text-sm"
              >
                <span>{dict.hero.ctaCatalogue}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>

              <Link
                href="/collections"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-[var(--color-gold-border)] bg-[var(--color-surface)]/65 px-6 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-gold-text)] backdrop-blur-sm transition-all hover:bg-[var(--color-gold-soft)] active:scale-[0.98] sm:text-sm"
              >
                {locale === "fr" ? "Voir les collections" : "View collections"}
              </Link>
            </motion.div>

            {/* Editorial Trust Bar */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.34 }}
              className="grid grid-cols-2 gap-3 border-t border-[var(--color-border)] pt-5 text-xs text-[var(--color-fg-muted)] sm:flex sm:flex-wrap sm:items-center sm:gap-x-6 sm:gap-y-2"
            >
              <span className="inline-flex items-center gap-2">
                <Globe2
                  className="h-4 w-4 shrink-0 text-[var(--color-gold-text)]"
                  aria-hidden="true"
                />
                <strong className="font-medium text-[var(--color-fg)]">
                  {dict.hero.marketsValue}
                </strong>
              </span>
              <span className="inline-flex items-center gap-2">
                <ShieldCheck
                  className="h-4 w-4 shrink-0 text-[var(--color-emerald-text)]"
                  aria-hidden="true"
                />
                <span>
                  {locale === "fr" ? "Photos authentifiées" : "Verified photos"}
                </span>
              </span>
              <span className="col-span-2 inline-flex items-center gap-2 sm:col-span-1">
                <Truck
                  className="h-4 w-4 shrink-0 text-[var(--color-camel)]"
                  aria-hidden="true"
                />
                <span>{dict.hero.currencyNote}</span>
              </span>
            </motion.div>
          </motion.div>

          {/* Right Editorial Dual Spotlight — Sleek 2-column Asymmetric Gallery even on Mobile */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.72, delay: 0.14, ease: LUXURY_EASE }}
            className="grid grid-cols-2 items-start gap-3 sm:gap-5 lg:col-span-6"
          >
            {[spotlightReal, secondaryReal].map((piece, idx) => (
              <motion.div
                key={piece.id}
                whileHover={{ y: -6 }}
                whileTap={{ scale: 0.985 }}
                transition={{ duration: 0.35, ease: LUXURY_EASE }}
                className={idx === 1 ? "mt-5 sm:mt-10" : ""}
              >
                <Link
                  href={`/produit/${piece.slug}`}
                  className="group relative block overflow-hidden rounded-2xl border border-[var(--color-gold-border)]/80 bg-[var(--color-surface)] shadow-[var(--shadow-elevated)] sm:rounded-3xl"
                >
                  <div
                    className="relative aspect-[3/4] w-full overflow-hidden bg-cover bg-center"
                    style={{
                      backgroundImage: `url(${piece.media.lqipDataUri})`,
                    }}
                  >
                    <picture>
                      <source srcSet={piece.media.avifUrl} type="image/avif" />
                      <source srcSet={piece.media.webpUrl} type="image/webp" />
                      <img
                        src={piece.media.webpUrl}
                        alt={piece.modelName}
                        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-108"
                      />
                    </picture>

                    {/* Velvet Bottom Scrim */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070709]/92 via-[#070709]/25 to-transparent"
                    />

                    <div className="absolute top-2.5 left-2.5 sm:top-3.5 sm:left-3.5">
                      <Badge
                        variant="success"
                        className="backdrop-blur-md px-2 py-0.5 text-[9px] sm:px-2.5 sm:py-1 sm:text-[10px]"
                      >
                        <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                        {locale === "fr" ? "Photo réelle" : "Real photo"}
                      </Badge>
                    </div>

                    <div className="absolute inset-x-0 bottom-0 p-3 sm:p-5">
                      <p className="text-[9px] font-semibold uppercase tracking-[0.22em] text-[var(--color-gold-bright)] sm:text-[10px]">
                        {piece.brand}
                      </p>
                      <div className="mt-0.5 flex items-end justify-between gap-2">
                        <p className="line-clamp-2 font-display text-sm font-semibold leading-tight text-[#F7F3EB] sm:text-lg">
                          {piece.modelName}
                        </p>
                        <span className="hidden h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[var(--color-gold-border)] bg-black/50 text-[var(--color-gold-bright)] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 sm:inline-flex">
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* =====================================================================
          INFINITE COUTURE MARQUEE RIBBON
         ===================================================================== */}
      <LuxuryMarquee items={locale === "fr" ? MARQUEE_FR : MARQUEE_EN} />

      {/* =====================================================================
          QUICK MOBILE-FIRST CATEGORY SWIPE RAIL
         ===================================================================== */}
      <section
        aria-label={locale === "fr" ? "Accès rapide par univers" : "Quick category access"}
        className="mx-auto max-w-7xl px-4 pt-8 pb-2 sm:px-6 lg:px-10"
      >
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 py-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
          <Link
            href="/nouveautes"
            className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full border border-[var(--color-gold-border)] bg-[var(--color-gold-soft)] px-4 text-xs font-semibold text-[var(--color-gold-text)] transition-transform active:scale-95"
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            {locale === "fr" ? "Nouveautés" : "New In"}
          </Link>
          {CATALOG_CATEGORIES.slice(0, 8).map((cat) => (
            <Link
              key={cat.slug}
              href={`/categories/${cat.slug}`}
              className="inline-flex min-h-10 shrink-0 items-center rounded-full border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-4 text-xs font-medium text-[var(--color-fg)] transition-all hover:border-[var(--color-gold-border)] hover:text-[var(--color-gold-text)] active:scale-95"
            >
              {locale === "fr" ? cat.nameFr : cat.nameEn}
            </Link>
          ))}
        </div>
      </section>

      {/* =====================================================================
          INTERACTIVE 4-MODE SIGNATURE SHOWCASE
         ===================================================================== */}
      <InteractiveShowcase items={allItems} />

      {/* =====================================================================
          PRIORITY BOUTIQUE PIECES — 2-Column Mobile Grid + Staggered Reveal
         ===================================================================== */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-10">
        <LuxuryReveal className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl space-y-2">
            <Badge variant="success">
              <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
              {locale === "fr"
                ? "SÉLECTION PHOTOGRAPHIÉE EN BOUTIQUE"
                : "IN-BOUTIQUE PHOTOGRAPHY SELECTION"}
            </Badge>
            <h2 className="font-display text-3xl font-semibold text-[var(--color-fg)] sm:text-4xl lg:text-[2.65rem]">
              {locale === "fr"
                ? "Nos pièces authentiques du moment"
                : "Featured boutique pieces"}
            </h2>
          </div>
          <Link
            href="/catalogue"
            className="group inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-gold-text)] hover:underline sm:text-sm"
          >
            <span>
              {locale === "fr"
                ? `Tout voir (${realOwnerItems.length})`
                : `View all (${realOwnerItems.length})`}
            </span>
            <ArrowRight
              className="h-4 w-4 transition-transform group-hover:translate-x-1"
              aria-hidden="true"
            />
          </Link>
        </LuxuryReveal>

        <StaggerContainer className="mt-7 grid grid-cols-2 gap-3 sm:mt-9 sm:gap-6 lg:grid-cols-3">
          {realOwnerItems.slice(0, 6).map((item, idx) => (
            <StaggerItem key={item.id} className="h-full">
              <ProductCard item={item} priority={idx < 2} />
            </StaggerItem>
          ))}
        </StaggerContainer>
      </section>

      {/* =====================================================================
          CURATED EDITORIAL COLLECTIONS — Visual Photography Cards
         ===================================================================== */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-10">
        <LuxuryReveal className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-2">
            <Badge variant="gold">
              {locale === "fr" ? "COLLECTIONS ÉDITORIALES" : "CURATED COLLECTIONS"}
            </Badge>
            <h2 className="font-display text-3xl font-semibold text-[var(--color-fg)] sm:text-4xl lg:text-[2.65rem]">
              {locale === "fr"
                ? "Quatre univers, une seule exigence"
                : "Four universes, one uncompromising standard"}
            </h2>
          </div>
          <Link
            href="/collections"
            className="group inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-gold-text)] hover:underline sm:text-sm"
          >
            {locale === "fr" ? "Toutes les collections" : "All collections"}
            <ArrowRight
              className="h-4 w-4 transition-transform group-hover:translate-x-1"
              aria-hidden="true"
            />
          </Link>
        </LuxuryReveal>

        <StaggerContainer className="mt-7 grid gap-4 sm:mt-9 md:grid-cols-2 md:gap-6">
          {CURATED_COLLECTIONS.map((col) => {
            const coverItem = allItems.find(
              (item) => item.collectionSlug === col.slug
            );
            return (
              <StaggerItem key={col.slug}>
                <Link
                  href={`/collections#${col.slug}`}
                  className="group relative flex min-h-[240px] flex-col justify-end overflow-hidden rounded-3xl border border-[var(--color-gold-border)]/50 bg-[var(--color-surface)] p-5 shadow-[var(--shadow-card)] transition-all duration-300 hover:border-[var(--color-gold)] hover:shadow-[var(--shadow-elevated)] sm:min-h-[290px] sm:p-7"
                >
                  {coverItem && (
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-cover bg-center"
                      style={{
                        backgroundImage: `url(${coverItem.media.lqipDataUri})`,
                      }}
                    >
                      <picture>
                        <source
                          srcSet={coverItem.media.avifUrl}
                          type="image/avif"
                        />
                        <source
                          srcSet={coverItem.media.webpUrl}
                          type="image/webp"
                        />
                        <img
                          src={coverItem.media.webpUrl}
                          alt=""
                          loading="lazy"
                          className="h-full w-full object-cover opacity-55 transition-transform duration-700 ease-out group-hover:scale-105 group-hover:opacity-65"
                        />
                      </picture>
                    </div>
                  )}

                  {/* Deep Editorial Scrim */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070709] via-[#070709]/72 to-[#070709]/25"
                  />

                  <div className="relative z-10 space-y-2.5">
                    <Badge
                      variant={
                        col.slug === "sneakers-collector" ? "success" : "gold"
                      }
                      className="w-fit backdrop-blur-md"
                    >
                      {locale === "fr" ? col.badgeFr : col.badgeEn}
                    </Badge>
                    <h3 className="font-display text-2xl font-semibold text-[#F7F3EB] sm:text-3xl">
                      {locale === "fr" ? col.titleFr : col.titleEn}
                    </h3>
                    <p className="line-clamp-2 max-w-lg text-xs leading-relaxed text-[#D8D0C2] sm:text-sm">
                      {locale === "fr" ? col.subtitleFr : col.subtitleEn}
                    </p>
                    <span className="inline-flex items-center gap-1.5 pt-1 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-gold-bright)] transition-all group-hover:gap-2.5">
                      {locale === "fr"
                        ? "Explorer la collection"
                        : "Explore collection"}
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              </StaggerItem>
            );
          })}
        </StaggerContainer>
      </section>

      {/* =====================================================================
          INTERACTIVE LUXURY EXPERIENCES STRIP
         ===================================================================== */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-10">
        <LuxuryReveal>
          <div className="relative overflow-hidden rounded-3xl border border-[var(--color-gold-border)]/65 bg-gradient-to-br from-[var(--color-surface-elevated)] via-[var(--color-surface)] to-[var(--color-bg-subtle)] p-5 shadow-[var(--shadow-elevated)] sm:p-9">
            <div className="max-w-2xl space-y-2">
              <Badge variant="gold">
                <Wand2 className="h-3 w-3" aria-hidden="true" />
                {locale === "fr"
                  ? "ATELIER DIGITAL ZAPATA"
                  : "ZAPATA DIGITAL ATELIER"}
              </Badge>
              <h2 className="font-display text-3xl font-semibold text-[var(--color-fg)] sm:text-4xl">
                {locale === "fr"
                  ? "Composez votre allure sur mesure"
                  : "Craft your signature silhouette"}
              </h2>
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-3 sm:gap-4">
              {[
                {
                  href: "/styliste-ia",
                  icon: Sparkles,
                  titleFr: "Styliste IA",
                  titleEn: "AI Stylist",
                  descFr:
                    "Recommandations instantanées selon votre occasion et votre budget.",
                  descEn:
                    "Instant outfit guidance tailored to your occasion and budget.",
                },
                {
                  href: "/style-swipe",
                  icon: Layers,
                  titleFr: "Style Swipe",
                  titleEn: "Style Swipe",
                  descFr:
                    "Glissez les pièces du bout du doigt pour affiner vos coups de cœur.",
                  descEn:
                    "Swipe pieces effortlessly on mobile to discover your favorites.",
                },
                {
                  href: "/tenues",
                  icon: Wand2,
                  titleFr: "Tenues Complètes",
                  titleEn: "Outfit Builder",
                  descFr:
                    "Associez chaussures, prêt-à-porter et accessoires en un look cohérent.",
                  descEn:
                    "Pair footwear, tailoring and accessories into one cohesive look.",
                },
              ].map((exp) => {
                const Icon = exp.icon;
                return (
                  <Link
                    key={exp.href}
                    href={exp.href}
                    className="group flex flex-col justify-between gap-4 rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-subtle)]/80 p-4 transition-all duration-300 hover:-translate-y-1 hover:border-[var(--color-gold-border)] hover:bg-[var(--color-surface-elevated)] sm:p-5"
                  >
                    <div className="space-y-2.5">
                      <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--color-gold-border)] bg-[var(--color-gold-soft)] text-[var(--color-gold-text)] transition-transform duration-300 group-hover:scale-110">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <h3 className="font-display text-xl font-semibold text-[var(--color-fg)]">
                        {locale === "fr" ? exp.titleFr : exp.titleEn}
                      </h3>
                      <p className="text-xs leading-relaxed text-[var(--color-fg-muted)]">
                        {locale === "fr" ? exp.descFr : exp.descEn}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-gold-text)]">
                      {locale === "fr" ? "Essayer" : "Try now"}
                      <ArrowUpRight
                        className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        aria-hidden="true"
                      />
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </LuxuryReveal>
      </section>

      {/* =====================================================================
          COMPLETE WARDROBE CATEGORIES UNIVERSE
         ===================================================================== */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-10">
        <LuxuryReveal>
          <div className="rounded-3xl border border-[var(--color-border-strong)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-card)] sm:p-9">
            <div className="max-w-2xl space-y-2.5">
              <Badge variant="gold">{dict.categoriesSection.eyebrow}</Badge>
              <h2 className="font-display text-3xl font-semibold text-[var(--color-fg)] sm:text-4xl">
                {dict.categoriesSection.heading}
              </h2>
              <p className="text-sm leading-relaxed text-[var(--color-fg-muted)]">
                {locale === "fr"
                  ? "Des sneakers exclusives au tailoring contemporain camerounais, explorez chaque ligne de la Maison ZAPATA."
                  : "From collector sneakers to contemporary Cameroonian tailoring, explore every line of the House of ZAPATA."}
              </p>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:gap-2.5">
              {CATALOG_CATEGORIES.map((category) => (
                <Link
                  key={category.slug}
                  href={`/categories/${category.slug}`}
                  className="group inline-flex min-h-11 items-center justify-between gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-subtle)] px-3.5 text-xs font-medium tracking-wide text-[var(--color-fg)] transition-all hover:border-[var(--color-gold-border)] hover:bg-[var(--color-gold-soft)]/50 hover:text-[var(--color-gold-text)] active:scale-[0.98] sm:justify-start"
                >
                  <span className="truncate">
                    {locale === "fr" ? category.nameFr : category.nameEn}
                  </span>
                  <ArrowUpRight
                    className="h-3.5 w-3.5 shrink-0 opacity-45 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
                    aria-hidden="true"
                  />
                </Link>
              ))}
            </div>
          </div>
        </LuxuryReveal>
      </section>
    </div>
  );
}
