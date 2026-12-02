"use client";

import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  CheckCircle2,
  Coins,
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
import { HeroLookbookDeck } from "@/components/showcase/HeroLookbookDeck";
import {
  GoldAmbientHalo,
  LUXURY_EASE,
  LuxuryMarquee,
  LuxuryReveal,
  MaskedReveal,
  StaggerContainer,
  StaggerItem,
  TiltLuxuryCard,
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
  const heroDeckItems = [
    realOwnerItems[1],
    realOwnerItems[5],
    realOwnerItems[0],
    realOwnerItems[2],
  ].filter((x): x is NonNullable<typeof x> => Boolean(x));

  const pillars = [
    {
      icon: ShieldCheck,
      valueFr: "100 %",
      valueEn: "100%",
      labelFr: "Photos authentifiées",
      labelEn: "Verified photography",
    },
    {
      icon: Truck,
      valueFr: "24h–48h",
      valueEn: "24h–48h",
      labelFr: "Douala & Yaoundé",
      labelEn: "Douala & Yaoundé",
    },
    {
      icon: Coins,
      valueFr: "XAF · € · $",
      valueEn: "XAF · € · $",
      labelFr: "Mobile Money & Carte",
      labelEn: "Mobile Money & Card",
    },
    {
      icon: Award,
      valueFr: "3 Zones",
      valueEn: "3 Regions",
      labelFr: "Cameroun · Afrique · Europe",
      labelEn: "Cameroon · Africa · Europe",
    },
  ] as const;

  return (
    <div className="relative overflow-x-clip">
      <GoldAmbientHalo />

      {/* =====================================================================
          EDITORIAL HERO — Masked Couture Headline + Swipeable 3D Lookbook
         ===================================================================== */}
      <section className="relative mx-auto max-w-7xl px-4 pt-5 pb-10 sm:px-6 sm:pt-14 sm:pb-16 lg:px-10 lg:pt-20 lg:pb-20">
        <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Left Copy Column */}
          <div className="space-y-5 sm:space-y-6 lg:col-span-6">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.05, ease: LUXURY_EASE }}
            >
              <Badge variant="gold" className="rounded-full px-3 py-1">
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 animate-pulse rounded-full bg-[var(--color-gold)]"
                />
                {dict.hero.eyebrow}
              </Badge>
            </motion.div>

            <h1 className="font-display text-[2.8rem] font-semibold leading-[0.97] tracking-tight text-[var(--color-fg)] sm:text-6xl lg:text-[4.75rem]">
              <MaskedReveal delay={0.1}>{dict.hero.titleLine1}</MaskedReveal>{" "}
              <MaskedReveal delay={0.2}>
                <span className="gold-shimmer-text italic">
                  {dict.hero.titleAccent}
                </span>
              </MaskedReveal>
            </h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.28, ease: LUXURY_EASE }}
              className="max-w-xl text-sm leading-relaxed text-[var(--color-fg-muted)] sm:text-base lg:text-lg"
            >
              {dict.hero.subtitle}
            </motion.p>

            {/* Primary & Secondary CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.34, ease: LUXURY_EASE }}
              className="grid grid-cols-1 gap-3 pt-1 sm:flex sm:flex-wrap sm:items-center"
            >
              <Link
                href="/catalogue"
                className="gold-shine-btn inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[var(--color-gold)] px-6 text-xs font-semibold uppercase tracking-[0.16em] text-[#070709] shadow-[var(--shadow-gold-glow)] transition-transform active:scale-[0.97] sm:text-sm"
              >
                <span>{dict.hero.ctaCatalogue}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>

              <Link
                href="/style-swipe"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-[var(--color-gold-border)] bg-[var(--color-surface)]/65 px-6 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-gold-text)] backdrop-blur-sm transition-all hover:bg-[var(--color-gold-soft)] active:scale-[0.97] sm:text-sm"
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                {locale === "fr" ? "Découvrir en Style Swipe" : "Try Style Swipe"}
              </Link>
            </motion.div>

            {/* Editorial Origin Strip */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.42 }}
              className="hidden flex-wrap items-center gap-x-6 gap-y-2 border-t border-[var(--color-border)] pt-5 text-xs text-[var(--color-fg-muted)] sm:flex"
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
              <span>{dict.hero.currencyNote}</span>
            </motion.div>
          </div>

          {/* Right Lookbook: Swipeable 3D Deck on Phone / 3D-Tilt Duo on Desktop */}
          <HeroLookbookDeck items={heroDeckItems} locale={locale} />
        </div>
      </section>

      {/* =====================================================================
          INFINITE COUTURE MARQUEE RIBBON
         ===================================================================== */}
      <LuxuryMarquee items={locale === "fr" ? MARQUEE_FR : MARQUEE_EN} />

      {/* =====================================================================
          KINETIC MAISON PILLARS BAR (2x2 Mobile / 4-col Desktop)
         ===================================================================== */}
      <section
        aria-label={locale === "fr" ? "Engagements Maison ZAPATA" : "House of ZAPATA Pillars"}
        className="mx-auto max-w-7xl px-4 pt-7 pb-2 sm:px-6 sm:pt-10 lg:px-10"
      >
        <StaggerContainer className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4">
          {pillars.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <StaggerItem key={pillar.labelFr}>
                <div className="flex items-center gap-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)]/80 px-3.5 py-3 shadow-[var(--shadow-card)] backdrop-blur-sm transition-colors hover:border-[var(--color-gold-border)] sm:px-4 sm:py-4">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--color-gold-border)]/70 bg-[var(--color-gold-soft)] text-[var(--color-gold-text)] sm:h-10 sm:w-10">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-display text-base font-semibold leading-tight text-[var(--color-fg)] sm:text-lg">
                      {locale === "fr" ? pillar.valueFr : pillar.valueEn}
                    </p>
                    <p className="truncate text-[10px] text-[var(--color-fg-muted)] sm:text-xs">
                      {locale === "fr" ? pillar.labelFr : pillar.labelEn}
                    </p>
                  </div>
                </div>
              </StaggerItem>
            );
          })}
        </StaggerContainer>
      </section>

      {/* =====================================================================
          QUICK MOBILE-FIRST CATEGORY SWIPE RAIL
         ===================================================================== */}
      <section
        aria-label={locale === "fr" ? "Accès rapide par univers" : "Quick category access"}
        className="mx-auto max-w-7xl px-4 pt-6 pb-2 sm:px-6 lg:px-10"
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
          PRIORITY BOUTIQUE PIECES — 2-Column Mobile Grid + 3D Tilt Cards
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
          CURATED EDITORIAL COLLECTIONS — 3D Tilt Visual Photography Cards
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
                <TiltLuxuryCard maxTilt={4} className="group rounded-3xl">
                  <Link
                    href={`/collections#${col.slug}`}
                    className="relative flex min-h-[240px] flex-col justify-end overflow-hidden rounded-3xl border border-[var(--color-gold-border)]/50 bg-[var(--color-surface)] p-5 shadow-[var(--shadow-card)] transition-all duration-300 hover:border-[var(--color-gold)] hover:shadow-[var(--shadow-elevated)] sm:min-h-[290px] sm:p-7"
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
                            className="h-full w-full object-cover opacity-55 transition-transform duration-700 ease-out group-hover:scale-106 group-hover:opacity-68"
                          />
                        </picture>
                      </div>
                    )}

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
                </TiltLuxuryCard>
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
                    className="group flex flex-col justify-between gap-4 rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-subtle)]/80 p-4 transition-all duration-300 hover:-translate-y-1 hover:border-[var(--color-gold-border)] hover:bg-[var(--color-surface-elevated)] active:scale-[0.98] sm:p-5"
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
