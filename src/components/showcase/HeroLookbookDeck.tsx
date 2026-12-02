"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, type PanInfo } from "framer-motion";
import {
  ArrowUpRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Hand,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import {
  LUXURY_EASE,
  TiltLuxuryCard,
} from "@/components/motion/MotionPrimitives";
import { useAdaptiveMotion } from "@/lib/hooks/useAdaptiveMotion";
import type { StorefrontItem } from "@/lib/media/manifest";

export interface HeroLookbookDeckProps {
  items: readonly StorefrontItem[];
  locale: "fr" | "en";
}

const AUTO_ADVANCE_MS = 4800;

export function HeroLookbookDeck({ items, locale }: HeroLookbookDeckProps) {
  const { lowPowerDevice } = useAdaptiveMotion();
  const deck = items.slice(0, 4);
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [paused, setPaused] = useState(false);

  const count = deck.length;

  useEffect(() => {
    if (paused || lowPowerDevice || count <= 1) return;
    const timer = window.setInterval(() => {
      setDirection(1);
      setActiveIndex((prev) => (prev + 1) % count);
    }, AUTO_ADVANCE_MS);
    return () => window.clearInterval(timer);
  }, [paused, lowPowerDevice, count]);

  if (count === 0) return null;

  const current = deck[activeIndex] ?? deck[0]!;
  const next = deck[(activeIndex + 1) % count] ?? deck[0]!;
  const desktopDuo = [deck[0]!, deck[1] ?? deck[0]!];

  function go(step: 1 | -1) {
    setDirection(step);
    setActiveIndex((prev) => (prev + step + count) % count);
  }

  function handleDragEnd(_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) {
    setPaused(false);
    if (info.offset.x < -48 || info.velocity.x < -300) {
      go(1);
    } else if (info.offset.x > 48 || info.velocity.x > 300) {
      go(-1);
    }
  }

  return (
    <div className="lg:col-span-6">
      {/* =================================================================
          MOBILE: Interactive Touch-Swipeable 3D Stacked Lookbook Deck
         ================================================================= */}
      <div
        className="relative mx-auto max-w-[350px] sm:hidden"
        onTouchStart={() => setPaused(true)}
        onTouchEnd={() => setPaused(false)}
      >
        <div className="relative aspect-[4/5] w-full">
          {/* Peeking Background Card for 3D Deck Depth */}
          {count > 1 && (
            <motion.div
              key={`peek-${next.id}`}
              aria-hidden="true"
              initial={{ scale: 0.9, rotate: 4, opacity: 0.35 }}
              animate={{ scale: 0.93, rotate: 3, x: 10, y: 10, opacity: 0.55 }}
              transition={{ duration: 0.45, ease: LUXURY_EASE }}
              className="pointer-events-none absolute inset-0 overflow-hidden rounded-3xl border border-[var(--color-gold-border)]/40 bg-[var(--color-surface)]"
            >
              <picture>
                <source srcSet={next.media.avifUrl} type="image/avif" />
                <source srcSet={next.media.webpUrl} type="image/webp" />
                <img
                  src={next.media.webpUrl}
                  alt=""
                  className="h-full w-full object-cover opacity-70"
                />
              </picture>
              <div className="absolute inset-0 bg-black/45" />
            </motion.div>
          )}

          {/* Active Draggable Luxury Card */}
          <AnimatePresence mode="popLayout" custom={direction}>
            <motion.div
              key={current.id}
              custom={direction}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.45}
              onDragStart={() => setPaused(true)}
              onDragEnd={handleDragEnd}
              initial={{
                opacity: 0,
                x: direction > 0 ? 70 : -70,
                scale: 0.95,
                rotate: direction > 0 ? 3 : -3,
              }}
              animate={{ opacity: 1, x: 0, scale: 1, rotate: 0 }}
              exit={{
                opacity: 0,
                x: direction > 0 ? -110 : 110,
                scale: 0.92,
                rotate: direction > 0 ? -6 : 6,
              }}
              transition={{ duration: 0.42, ease: LUXURY_EASE }}
              className="absolute inset-0 cursor-grab overflow-hidden rounded-3xl border border-[var(--color-gold-border)] bg-[var(--color-surface)] shadow-[var(--shadow-elevated)] active:cursor-grabbing"
            >
              <div
                className="relative h-full w-full bg-cover bg-center"
                style={{ backgroundImage: `url(${current.media.lqipDataUri})` }}
              >
                <picture>
                  <source srcSet={current.media.avifUrl} type="image/avif" />
                  <source srcSet={current.media.webpUrl} type="image/webp" />
                  <img
                    src={current.media.webpUrl}
                    alt={current.modelName}
                    draggable={false}
                    className="h-full w-full object-cover select-none"
                  />
                </picture>

                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070709]/95 via-[#070709]/25 to-transparent"
                />

                {/* Top Badges */}
                <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
                  <Badge variant="success" className="backdrop-blur-md">
                    <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                    {locale === "fr" ? "Photo réelle" : "Real photo"}
                  </Badge>

                  <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/55 px-2.5 py-1 text-[10px] font-medium text-[#F7F3EB]/90 backdrop-blur-md">
                    <Hand className="h-3 w-3 text-[var(--color-gold-bright)]" aria-hidden="true" />
                    {locale === "fr" ? "Glisser" : "Swipe"}
                  </span>
                </div>

                {/* Bottom Luxury Caption & Direct CTA */}
                <div className="absolute inset-x-0 bottom-0 p-4">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[var(--color-gold-bright)]">
                    {current.brand}
                  </p>
                  <div className="mt-1 flex items-end justify-between gap-3">
                    <Link
                      href={`/produit/${current.slug}`}
                      className="font-display text-xl font-semibold leading-tight text-[#F7F3EB]"
                    >
                      {current.modelName}
                    </Link>
                    <Link
                      href={`/produit/${current.slug}`}
                      aria-label={`${locale === "fr" ? "Découvrir" : "View"} ${current.modelName}`}
                      className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--color-gold)] text-[#070709] shadow-[var(--shadow-gold-glow)] active:scale-90"
                    >
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Sleek Animated Progress Pills + Arrows */}
        <div className="mt-4 flex items-center justify-between gap-3 px-1">
          <button
            type="button"
            onClick={() => go(-1)}
            aria-label={locale === "fr" ? "Pièce précédente" : "Previous piece"}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[var(--color-border-strong)] bg-[var(--color-surface)] text-[var(--color-fg)] active:scale-90"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>

          <div className="flex flex-1 items-center justify-center gap-1.5">
            {deck.map((item, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setDirection(idx > activeIndex ? 1 : -1);
                    setActiveIndex(idx);
                  }}
                  aria-label={`${locale === "fr" ? "Voir" : "View"} ${item.modelName}`}
                  className={`relative h-1.5 cursor-pointer overflow-hidden rounded-full transition-all duration-300 ${
                    isActive
                      ? "w-10 bg-[var(--color-gold)]/25"
                      : "w-2 bg-[var(--color-border-strong)]"
                  }`}
                >
                  {isActive && !paused && !lowPowerDevice && (
                    <motion.span
                      key={`bar-${activeIndex}`}
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{
                        duration: AUTO_ADVANCE_MS / 1000,
                        ease: "linear",
                      }}
                      className="absolute inset-0 origin-left rounded-full bg-[var(--color-gold)]"
                    />
                  )}
                  {isActive && (paused || lowPowerDevice) && (
                    <span className="absolute inset-0 rounded-full bg-[var(--color-gold)]" />
                  )}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => go(1)}
            aria-label={locale === "fr" ? "Pièce suivante" : "Next piece"}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[var(--color-border-strong)] bg-[var(--color-surface)] text-[var(--color-fg)] active:scale-90"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* =================================================================
          TABLET & DESKTOP: Asymmetric 3D-Tilt Editorial Dual Spotlight
         ================================================================= */}
      <div className="hidden grid-cols-2 items-start gap-5 sm:grid">
        {desktopDuo.map((piece, idx) => (
          <div key={piece.id} className={idx === 1 ? "mt-10" : ""}>
            <TiltLuxuryCard maxTilt={7} className="group rounded-3xl">
              <Link
                href={`/produit/${piece.slug}`}
                className="relative block overflow-hidden rounded-3xl border border-[var(--color-gold-border)]/80 bg-[var(--color-surface)] shadow-[var(--shadow-elevated)]"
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

                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070709]/92 via-[#070709]/25 to-transparent"
                  />

                  <div className="absolute top-3.5 left-3.5">
                    <Badge variant="success" className="backdrop-blur-md">
                      <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                      {locale === "fr" ? "Photo réelle" : "Real photo"}
                    </Badge>
                  </div>

                  <div className="absolute inset-x-0 bottom-0 p-5">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[var(--color-gold-bright)]">
                      {piece.brand}
                    </p>
                    <div className="mt-1 flex items-end justify-between gap-2">
                      <p className="line-clamp-2 font-display text-lg font-semibold leading-tight text-[#F7F3EB]">
                        {piece.modelName}
                      </p>
                      <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--color-gold-border)] bg-black/55 text-[var(--color-gold-bright)] transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:bg-[var(--color-gold)] group-hover:text-[#070709]">
                        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            </TiltLuxuryCard>
          </div>
        ))}
      </div>
    </div>
  );
}
