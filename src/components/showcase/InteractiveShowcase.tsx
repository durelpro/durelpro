"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, CheckCircle2, Sparkles } from "lucide-react";
import { usePreferences } from "@/components/providers/AppProviders";
import { Badge } from "@/components/ui/Badge";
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
      "Présentation sculpturale des vraies sneakers & mocassins photographiés dans /articles.",
    subtitleEn:
      "Sculptural display of the real sneakers & loafers photographed in /articles.",
  },
  {
    mode: "hanger",
    labelFr: "Tringle & Cintres Or",
    labelEn: "Gold Hanger Rail",
    subtitleFr:
      "Pièces suspendues sur cintre laiton avec balancement tactile fluide (Visuels illustratifs).",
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
    lowPowerDevice ? [0, 0] : [18, -18]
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
      className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-10"
    >
      <motion.div
        initial={lowPowerDevice ? false : { opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.45 }}
        className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end"
      >
        <div className="max-w-2xl space-y-3">
          <Badge variant="gold">
            {locale === "fr"
              ? "PRÉSENTOIR INTERACTIF SIGNATURE"
              : "SIGNATURE INTERACTIVE DISPLAY"}
          </Badge>
          <h2
            id="showcase-heading"
            className="font-display text-3xl font-semibold text-[var(--color-fg)] sm:text-4xl"
          >
            {locale === "fr"
              ? "Quatre scénographies pour révéler chaque matière"
              : "Four curated stages to reveal every material"}
          </h2>
          <p className="text-sm leading-relaxed text-[var(--color-fg-muted)]">
            {locale === "fr" ? activeTab.subtitleFr : activeTab.subtitleEn}
          </p>
        </div>

        <div
          role="tablist"
          aria-label={
            locale === "fr"
              ? "Modes du présentoir interactif"
              : "Interactive display modes"
          }
          className="flex flex-wrap gap-2"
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
                className={`min-h-10 rounded-lg border px-3.5 text-xs font-medium tracking-wide transition-all cursor-pointer ${
                  selected
                    ? "border-[var(--color-gold)] bg-[var(--color-gold)] text-[#09090B] shadow-[var(--shadow-gold-glow)]"
                    : "border-[var(--color-border-strong)] bg-[var(--color-surface)] text-[var(--color-fg-muted)] hover:border-[var(--color-gold-border)] hover:text-[var(--color-fg)]"
                }`}
              >
                {locale === "fr" ? tab.labelFr : tab.labelEn}
              </button>
            );
          })}
        </div>
      </motion.div>

      <motion.div
        style={{ y: stageParallaxY }}
        className="relative mt-8 overflow-hidden rounded-2xl border border-[var(--color-gold-border)] bg-[var(--color-surface)] p-5 sm:p-8"
      >
        {activeMode === "hanger" && (
          <div aria-hidden="true" className="mb-6 flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-[var(--color-gold)]" />
            <div className="h-1 flex-1 rounded-full bg-gradient-to-r from-[#9A7618] via-[#F5DF99] to-[#9A7618]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[var(--color-gold)]" />
          </div>
        )}

        <motion.div
          key={activeMode}
          initial={lowPowerDevice ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: lowPowerDevice ? 0 : 0.25 }}
          role="tabpanel"
          className={`grid gap-5 ${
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
                ? { rotate: 1.8, y: 4 }
                : activeMode === "footwear-pedestal"
                  ? { y: -8, scale: 1.02 }
                  : activeMode === "flat-lay"
                    ? { scale: 1.03 }
                    : { y: -5 };

            return (
              <motion.article
                key={item.id}
                initial={lowPowerDevice ? false : { opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: lowPowerDevice ? 0 : 0.35,
                  delay: lowPowerDevice ? 0 : idx * 0.05,
                }}
                whileHover={hoverAnim}
                whileTap={lowPowerDevice ? undefined : { scale: 0.99 }}
                className="relative flex flex-col overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-subtle)]"
              >
                {activeMode === "hanger" && (
                  <div
                    aria-hidden="true"
                    className="mx-auto h-5 w-8 rounded-t-full border-t-2 border-x-2 border-[var(--color-gold)]"
                  />
                )}

                <div
                  className="relative aspect-square w-full overflow-hidden bg-cover bg-center"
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
                      className="h-full w-full object-cover"
                    />
                  </picture>

                  {activeMode === "footwear-pedestal" && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/75 to-transparent"
                    />
                  )}

                  <div className="absolute top-2.5 left-2.5">
                    {item.isAiGenerated ? (
                      <Badge variant="illustrative">
                        <Sparkles className="h-3 w-3" aria-hidden="true" />
                        Visuel illustratif
                      </Badge>
                    ) : (
                      <Badge variant="success">
                        <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                        {locale === "fr" ? "Photo réelle" : "Real photo"}
                      </Badge>
                    )}
                  </div>
                </div>

                <div className="flex flex-1 flex-col justify-between gap-2 p-4">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[var(--color-camel)]">
                      {item.brand}
                    </p>
                    <h3 className="mt-1 font-display text-base font-semibold leading-snug text-[var(--color-fg)]">
                      {item.modelName}
                    </h3>
                  </div>

                  <Link
                    href={`/categories/${item.categorySlug}`}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--color-gold-text)] hover:underline"
                  >
                    {locale === "fr" ? "Voir la ligne" : "Explore line"}
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </motion.article>
            );
          })}
        </motion.div>
      </motion.div>
    </section>
  );
}
