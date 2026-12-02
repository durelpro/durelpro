"use client";

import { useState } from "react";
import Link from "next/link";
import { AlertTriangle, ArrowUpRight, CheckCircle2, Sparkles } from "lucide-react";
import { usePreferences } from "@/components/providers/AppProviders";
import { Badge } from "@/components/ui/Badge";
import { ColorSwatchGroup } from "@/components/ui/ColorSwatch";
import { PriceDisplay } from "@/components/ui/PriceDisplay";
import { TiltLuxuryCard } from "@/components/motion/MotionPrimitives";
import type { StorefrontItem } from "@/lib/media/manifest";

export interface ProductCardProps {
  item: StorefrontItem;
  priority?: boolean;
}

export function ProductCard({ item, priority = false }: ProductCardProps) {
  const { locale, currency } = usePreferences();
  const [selectedColor, setSelectedColor] = useState<string>(
    item.colorways[0]?.name ?? ""
  );

  const description = locale === "fr" ? item.descriptionFr : item.descriptionEn;
  const qualityAlert = locale === "fr" ? item.qualityAlertFr : item.qualityAlertEn;

  return (
    <TiltLuxuryCard maxTilt={5} className="group rounded-2xl">
      <article
        className={`flex h-full flex-col overflow-hidden rounded-2xl border bg-[var(--color-surface)] shadow-[var(--shadow-card)] transition-all duration-300 group-hover:border-[var(--color-gold)]/75 group-hover:shadow-[var(--shadow-elevated)] ${
          item.isAiGenerated
            ? "border-[var(--color-border)]"
            : "border-[var(--color-gold-border)]/65"
        }`}
      >
        <Link
          href={`/produit/${item.slug}`}
          className="relative block aspect-[4/5] w-full overflow-hidden bg-[var(--color-bg-subtle)] bg-cover bg-center"
          style={{ backgroundImage: `url(${item.media.lqipDataUri})` }}
        >
          <picture>
            <source srcSet={item.media.avifUrl} type="image/avif" />
            <source
              srcSet={`${item.media.webpSmallUrl} 400w, ${item.media.webpUrl} 800w`}
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 50vw, 33vw"
              type="image/webp"
            />
            <img
              src={item.media.webpUrl}
              alt={
                item.isAiGenerated
                  ? `${item.modelName} — Visuel illustratif`
                  : item.modelName
              }
              width={item.media.width}
              height={item.media.height}
              loading={priority ? "eager" : "lazy"}
              decoding="async"
              className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
            />
          </picture>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/55 to-transparent opacity-80"
          />

          {/* Provenance Badge — NEVER hides AI/illustrative nature */}
          <div className="absolute top-2 left-2 flex flex-wrap gap-1 sm:top-3 sm:left-3">
            {item.isAiGenerated ? (
              <Badge
                variant="illustrative"
                className="px-2 py-0.5 text-[9px] backdrop-blur-md sm:px-2.5 sm:py-1 sm:text-[10px]"
              >
                <Sparkles className="h-2.5 w-2.5 sm:h-3 sm:w-3" aria-hidden="true" />
                Visuel illustratif
              </Badge>
            ) : (
              <Badge
                variant="success"
                className="px-2 py-0.5 text-[9px] backdrop-blur-md sm:px-2.5 sm:py-1 sm:text-[10px]"
              >
                <CheckCircle2 className="h-2.5 w-2.5 sm:h-3 sm:w-3" aria-hidden="true" />
                {locale === "fr" ? "Photo réelle" : "Real photo"}
              </Badge>
            )}
          </div>

          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-3 bottom-3 hidden h-8 w-8 translate-y-2 items-center justify-center rounded-full border border-[var(--color-gold-border)] bg-black/75 text-[var(--color-gold-bright)] opacity-0 backdrop-blur-md transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 sm:inline-flex"
          >
            <ArrowUpRight className="h-4 w-4" />
          </span>
        </Link>

        <div className="flex flex-1 flex-col p-3 sm:p-5">
          <div className="space-y-1">
            <span className="block truncate text-[9px] font-semibold uppercase tracking-[0.2em] text-[var(--color-camel)] sm:text-[11px]">
              {item.brand}
            </span>
            <h3 className="line-clamp-2 font-display text-sm font-semibold leading-snug text-[var(--color-fg)] sm:text-lg">
              <Link
                href={`/produit/${item.slug}`}
                className="transition-colors hover:text-[var(--color-gold-text)]"
              >
                {item.modelName}
              </Link>
            </h3>
          </div>

          <div className="mt-2.5 flex-1 space-y-3 sm:mt-3">
            <p className="hidden line-clamp-2 text-xs leading-relaxed text-[var(--color-fg-muted)] sm:block">
              {description}
            </p>

            {/* Mobile compact color dots */}
            {item.colorways.length > 0 && (
              <div
                className="flex items-center gap-1.5 sm:hidden"
                aria-label={locale === "fr" ? "Coloris" : "Colorways"}
              >
                {item.colorways.slice(0, 4).map((opt) => (
                  <span
                    key={opt.name}
                    title={opt.name}
                    className="h-3.5 w-3.5 rounded-full border border-white/25"
                    style={{ backgroundColor: opt.hex }}
                  />
                ))}
                {item.colorways.length > 4 && (
                  <span className="text-[10px] text-[var(--color-fg-muted)]">
                    +{item.colorways.length - 4}
                  </span>
                )}
              </div>
            )}

            {/* Desktop interactive swatches */}
            <div className="hidden sm:block">
              <ColorSwatchGroup
                options={item.colorways}
                selectedName={selectedColor}
                onSelect={(opt) => setSelectedColor(opt.name)}
                label={locale === "fr" ? "Coloris" : "Colorways"}
              />
            </div>

            {qualityAlert && (
              <div className="hidden items-start gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 p-2.5 text-xs text-amber-200 sm:flex">
                <AlertTriangle
                  className="mt-0.5 h-4 w-4 shrink-0 text-amber-400"
                  aria-hidden="true"
                />
                <span className="line-clamp-2">{qualityAlert}</span>
              </div>
            )}
          </div>

          <div className="mt-3 flex items-center justify-between gap-2 border-t border-[var(--color-border)] pt-2.5 sm:mt-4 sm:pt-3.5">
            {item.indicativePriceXaf !== null ? (
              <div className="flex flex-col">
                <PriceDisplay
                  amountXaf={item.indicativePriceXaf}
                  currency={currency}
                  locale={locale}
                  size="sm"
                />
                {item.isDemoData && (
                  <span className="text-[9px] uppercase tracking-wider text-[var(--color-fg-muted)] sm:text-[10px]">
                    {locale === "fr" ? "Tarif indicatif" : "Indicative price"}
                  </span>
                )}
              </div>
            ) : (
              <span className="text-[11px] font-medium text-[var(--color-gold-text)] sm:text-xs">
                {locale === "fr" ? "Sur demande en boutique" : "Price on request"}
              </span>
            )}

            <Link
              href={`/produit/${item.slug}`}
              aria-label={`${locale === "fr" ? "Découvrir" : "View"} ${item.modelName}`}
              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[var(--color-border-strong)] text-[var(--color-gold-text)] transition-all group-hover:border-[var(--color-gold)] group-hover:bg-[var(--color-gold)] group-hover:text-[#070709] sm:h-8 sm:w-8"
            >
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </article>
    </TiltLuxuryCard>
  );
}
