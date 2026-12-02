"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, CheckCircle2, Sparkles } from "lucide-react";
import { usePreferences } from "@/components/providers/AppProviders";
import { Badge } from "@/components/ui/Badge";
import { LUXURY_EASE } from "@/components/motion/MotionPrimitives";
import { useAdaptiveMotion } from "@/lib/hooks/useAdaptiveMotion";
import type { StorefrontItem } from "@/lib/media/manifest";
import type { PresentationMode } from "@/lib/media/providers";

interface ShowcaseTab {
  readonly mode: PresentationMode;
  readonly labelFr: string;
  readonly labelEn: string;
  readonly subtitleFr: string;
  readonly subtitleEn: string;
}

const SHOWCASE_TABS: readonly ShowcaseTab[] = [
  {
    mode: "footwear-pedestal",
    labelFr: "Podium Chaussures",
    labelEn: "Footwear Pedestal",
    subtitleFr:
      "Présentation sculpturale de nos sneakers rares & mocassins photographiés en boutique.",
    subtitleEn:
      "Sculptural display of our rare sneakers & loafers photographed in-boutique.",
  },
  {
    mode: "hanger",
    labelFr: "Tringle & Cintres Or",
    labelEn: "Gold Hanger Rail",
    subtitleFr:
      "Pièces suspendues sur cintre laiton doré avec mouvement aérien (Visuels illustratifs).",
    subtitleEn:
      "Garments suspended on brass hangers with tactile sway motion (Illustrative visuals).",
  },
  {
    mode: "invisible-mannequin",
    labelFr: "Mannequin Invisible",
    labelEn: "Invisible Mannequin",
    subtitleFr:
      "Mise en volume studio du boubou tailleur Ndop et de la couture du soir (Visuels illustratifs).",
    subtitleEn:
      "Studio volume showcase for modern Ndop tailoring and evening couture (Illustrative visuals).",
  },
  {
    mode: "flat-lay",
    labelFr: "Flat-Lay Éditorial",
    labelEn: "Editorial Flat-Lay",
    subtitleFr:
      "Composition vue du dessus : parfums oud, horlogerie dorée et maroquinerie (Visuels illustratifs).",
    subtitleEn:
      "Overhead styling composition: oud fragrances, gold chronographs and travel leather (Illustrative visuals).",
  },
] as const;

export interface InteractiveShowcaseProps {
  items: readonly StorefrontItem[];
}

export function InteractiveShowcase({ items }: InteractiveShowcaseProps) {
  const { locale } = usePreferences();
  const { lowPowerDevice } = useAdaptiveMotion();
  const [activeMode, setActiveMode] =
    useState<PresentationMode>("footwear-pedestal");

  const sectionRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const stageParallaxY = useTransform(
    scrollYProgress,
    [0, 1],
    lowPowerDevice ? [0, 0] : [16, -16]
  );

  const activeTab =
    SHOWCASE_TABS.find((t) => t.mode === activeMode) ?? SHOWCASE_TABS[0]!;

  const modeItems = items
    .filter((item) => item.presentationMode === activeMode)
    .slice(0, 4);

  return (
    <section
      ref={sectionRef}
      aria-labelledby="showcase-heading"
      className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-10"
    >
      <motion.div
        initial={lowPowerDevice ? false : { opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.55, ease: LUXURY_EASE }}
        className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end"
      >
        <div className="max-w-2xl space-y-2.5">
          <Badge variant="gold">
            <Sparkles className="h-3 w-3" aria-hidden="true" />
            {locale === "fr"
              ? "PRÉSENTOIR INTERACTIF SIGNATURE"
              : "SIGNATURE INTERACTIVE DISPLAY"}
          </Badge>
          <h2
            id="showcase-heading"
            className="font-display text-3xl font-semibold leading-tight text-[var(--color-fg)] sm:text-4xl lg:text-[2.65rem]"
          >
            {locale === "fr"
              ? "Quatre scénographies pour révéler chaque matière"
              : "Four curated stages to reveal every material"}
          </h2>
          <p className="text-sm leading-relaxed text-[var(--color-fg-muted)]">
            {locale === "fr" ? activeTab.subtitleFr : activeTab.subtitleEn}
          </p>
        </div>

        {/* Horizontal Swipeable Pill Tablist on Mobile */}
        <div
          role="tablist"
          aria-label={
            locale === "fr"
              ? "Modes du présentoir interactif"
              : "Interactive display modes"
          }
          className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0"
        >
          {SHOWCASE_TABS.map((tab) => {
            const selected = tab.mode === activeMode;
            return (
              <button
                key={tab.mode}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveMode(tab.mode)}
                className={`relative min-h-10 shrink-0 cursor-pointer rounded-full border px-4 text-xs font-medium tracking-wide transition-colors ${
                  selected
                    ? "border-[var(--color-gold)] text-[#070709]"
                    : "border-[var(--color-border-strong)] bg-[var(--color-surface)] text-[var(--color-fg-muted)] hover:border-[var(--color-gold-border)] hover:text-[var(--color-fg)]"
                }`}
              >
                {selected && (
                  <motion.span
                    layoutId="showcase-active-pill"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    className="pointer-events-none absolute inset-0 -z-10 rounded-full bg-[var(--color-gold)] shadow-[var(--shadow-gold-glow)]"
                  />
                )}
                <span className="relative z-10 font-semibold">
                  {locale === "fr" ? tab.labelFr : tab.labelEn}
                </span>
              </button>
            );
          })}
        </div>
      </motion.div>

      <motion.div
        style={{ y: stageParallaxY }}
        className="relative mt-6 overflow-hidden rounded-3xl border border-[var(--color-gold-border)]/70 bg-gradient-to-b from-[var(--color-surface-elevated)] via-[var(--color-surface)] to-[var(--color-bg-subtle)] p-3.5 shadow-[var(--shadow-elevated)] sm:mt-8 sm:p-7"
      >
        {/* Subtle Stage Ambient Spotlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 h-56 w-3/4 -translate-x-1/2 rounded-full opacity-20 blur-3xl"
          style={{
            background:
              "radial-gradient(circle, rgba(212,175,55,0.55) 0%, transparent 72%)",
          }}
        />

        {/* Brass Hanger Rail for 'hanger' mode */}
        <AnimatePresence>
          {activeMode === "hanger" && (
            <motion.div
              initial={{ opacity: 0, scaleX: 0.88 }}
              animate={{ opacity: 1, scaleX: 1 }}
              exit={{ opacity: 0, scaleX: 0.92 }}
              transition={{ duration: 0.4, ease: LUXURY_EASE }}
              aria-hidden="true"
              className="mb-4 flex items-center gap-2 sm:mb-6"
            >
              <span className="h-2.5 w-2.5 rounded-full bg-[var(--color-gold)] shadow-[0_0_10px_rgba(212,175,55,0.8)]" />
              <div className="h-1 flex-1 rounded-full bg-gradient-to-r from-[#9A7618] via-[#F8E39C] to-[#9A7618]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[var(--color-gold)] shadow-[0_0_10px_rgba(212,175,55,0.8)]" />
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeMode}
            initial={lowPowerDevice ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={lowPowerDevice ? undefined : { opacity: 0, y: -10 }}
            transition={{ duration: lowPowerDevice ? 0 : 0.3, ease: LUXURY_EASE }}
            role="tabpanel"
            className={`relative z-10 grid grid-cols-2 gap-3 sm:gap-5 ${
              modeItems.length <= 2
                ? "sm:grid-cols-2"
                : modeItems.length === 3
                  ? "sm:grid-cols-3"
                  : "sm:grid-cols-2 lg:grid-cols-4"
            }`}
          >
            {modeItems.map((item, idx) => {
              const hoverAnim = lowPowerDevice
                ? undefined
                : activeMode === "hanger"
                  ? { rotate: [0, 2.2, -1.2, 0.4], y: 4 }
                  : activeMode === "footwear-pedestal"
                    ? { y: -8, scale: 1.02 }
                    : activeMode === "flat-lay"
                      ? { scale: 1.03, y: -3 }
                      : { y: -6 };

              return (
                <motion.article
                  key={item.id}
                  initial={
                    lowPowerDevice
                      ? false
                      : activeMode === "hanger"
                        ? { opacity: 0, y: -12, rotate: -2.4 }
                        : { opacity: 0, y: 18, scale: 0.96 }
                  }
                  animate={
                    lowPowerDevice
                      ? { opacity: 1, y: 0, rotate: 0, scale: 1 }
                      : activeMode === "hanger"
                        ? {
                            opacity: 1,
                            y: 0,
                            scale: 1,
                            rotate: [0, idx % 2 === 0 ? 1.1 : -1.1, 0],
                          }
                        : { opacity: 1, y: 0, rotate: 0, scale: 1 }
                  }
                  transition={
                    activeMode === "hanger" && !lowPowerDevice
                      ? {
                          opacity: { duration: 0.45, delay: idx * 0.07 },
                          y: { duration: 0.45, delay: idx * 0.07, ease: LUXURY_EASE },
                          rotate: {
                            duration: 5.5 + idx * 0.6,
                            repeat: Infinity,
                            ease: "easeInOut",
                          },
                        }
                      : {
                          duration: lowPowerDevice ? 0 : 0.45,
                          delay: lowPowerDevice ? 0 : idx * 0.07,
                          ease: LUXURY_EASE,
                        }
                  }
                  whileHover={hoverAnim}
                  whileTap={lowPowerDevice ? undefined : { scale: 0.98 }}
                  style={
                    activeMode === "hanger"
                      ? { transformOrigin: "top center" }
                      : undefined
                  }
                  className="group relative flex flex-col overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-subtle)]/95 transition-colors hover:border-[var(--color-gold-border)]"
                >
                  {activeMode === "hanger" && (
                    <div
                      aria-hidden="true"
                      className="mx-auto mt-1 h-4 w-7 rounded-t-full border-x-2 border-t-2 border-[var(--color-gold)] sm:h-5 sm:w-8"
                    />
                  )}

                  <Link
                    href={`/produit/${item.slug}`}
                    className="relative block aspect-[4/5] w-full overflow-hidden bg-cover bg-center sm:aspect-square"
                    style={{
                      backgroundImage: `url(${item.media.lqipDataUri})`,
                    }}
                  >
                    <picture>
                      <source srcSet={item.media.avifUrl} type="image/avif" />
                      <source srcSet={item.media.webpUrl} type="image/webp" />
                      <img
                        src={item.media.webpUrl}
                        alt={
                          item.isAiGenerated
                            ? `${item.modelName} — Visuel illustratif`
                            : item.modelName
                        }
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                    </picture>

                    {activeMode === "footwear-pedestal" && (
                      <>
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/85 via-black/35 to-transparent"
                        />
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute bottom-2 left-1/2 h-2.5 w-3/4 -translate-x-1/2 rounded-full bg-[var(--color-gold)]/40 blur-md transition-all duration-500 group-hover:w-5/6 group-hover:bg-[var(--color-gold)]/65"
                        />
                      </>
                    )}

                    {activeMode === "invisible-mannequin" && (
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-[var(--color-gold)]/20"
                      />
                    )}

                    <div className="absolute top-2 left-2 sm:top-2.5 sm:left-2.5">
                      {item.isAiGenerated ? (
                        <Badge
                          variant="illustrative"
                          className="px-2 py-0.5 text-[9px] sm:px-2.5 sm:py-1 sm:text-[10px]"
                        >
                          <Sparkles className="h-2.5 w-2.5 sm:h-3 sm:w-3" aria-hidden="true" />
                          Visuel illustratif
                        </Badge>
                      ) : (
                        <Badge
                          variant="success"
                          className="px-2 py-0.5 text-[9px] sm:px-2.5 sm:py-1 sm:text-[10px]"
                        >
                          <CheckCircle2 className="h-2.5 w-2.5 sm:h-3 sm:w-3" aria-hidden="true" />
                          {locale === "fr" ? "Photo réelle" : "Real photo"}
                        </Badge>
                      )}
                    </div>
                  </Link>

                  <div className="flex flex-1 flex-col justify-between gap-2 p-3 sm:p-4">
                    <div>
                      <p className="truncate text-[9px] font-semibold uppercase tracking-[0.2em] text-[var(--color-camel)] sm:text-[10px]">
                        {item.brand}
                      </p>
                      <h3 className="mt-0.5 line-clamp-2 font-display text-sm font-semibold leading-snug text-[var(--color-fg)] sm:text-base">
                        <Link
                          href={`/produit/${item.slug}`}
                          className="transition-colors hover:text-[var(--color-gold-text)]"
                        >
                          {item.modelName}
                        </Link>
                      </h3>
                    </div>

                    <Link
                      href={`/produit/${item.slug}`}
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--color-gold-text)] transition-all group-hover:gap-2 sm:text-xs"
                    >
                      {locale === "fr" ? "Voir la fiche" : "View product"}
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </motion.article>
              );
            })}
          </motion.div>
        </AnimatePresence>
      </motion.div>
    </section>
  );
}
