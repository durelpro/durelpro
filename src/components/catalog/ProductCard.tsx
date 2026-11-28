"use client";

import { useState } from "react";
import Link from "next/link";
import { AlertTriangle, CheckCircle2, Sparkles } from "lucide-react";
import { usePreferences } from "@/components/providers/AppProviders";
import { Badge } from "@/components/ui/Badge";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/Card";
import { ColorSwatchGroup } from "@/components/ui/ColorSwatch";
import { PriceDisplay } from "@/components/ui/PriceDisplay";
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
    <Card
      variant={item.isAiGenerated ? "default" : "luxury"}
      className="group flex flex-col overflow-hidden p-0 transition-all duration-300 hover:border-[var(--color-gold-border)] hover:shadow-[var(--shadow-elevated)]"
    >
      <Link
        href={`/produit/${item.slug}`}
        className="relative block aspect-[4/4] w-full overflow-hidden bg-[var(--color-bg-subtle)] bg-cover bg-center"
        style={{ backgroundImage: `url(${item.media.lqipDataUri})` }}
      >
        <picture>
          <source srcSet={item.media.avifUrl} type="image/avif" />
          <source
            srcSet={`${item.media.webpSmallUrl} 400w, ${item.media.webpUrl} 800w`}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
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
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
          />
        </picture>

        {/* Provenance Badge — NEVER hides AI/illustrative nature */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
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

        <span className="absolute right-3 bottom-3 rounded bg-black/70 px-2 py-0.5 font-mono text-[10px] text-white/90">
          AVIF {(item.media.avifBytes / 1024).toFixed(0)} Ko
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <CardHeader className="mb-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--color-camel)]">
              {item.brand}
            </span>
            <Link
              href={`/categories/${item.categorySlug}`}
              className="text-[10px] font-medium uppercase tracking-wider text-[var(--color-fg-muted)] hover:text-[var(--color-gold-text)]"
            >
              #{item.categorySlug}
            </Link>
          </div>
          <CardTitle className="text-lg leading-snug">
            <Link
              href={`/produit/${item.slug}`}
              className="hover:text-[var(--color-gold-text)]"
            >
              {item.modelName}
            </Link>
          </CardTitle>
        </CardHeader>

        <CardContent className="flex-1 space-y-4">
          <p className="line-clamp-3 text-xs leading-relaxed">{description}</p>

          <ColorSwatchGroup
            options={item.colorways}
            selectedName={selectedColor}
            onSelect={(opt) => setSelectedColor(opt.name)}
            label={locale === "fr" ? "Coloris" : "Colorways"}
          />

          {qualityAlert && (
            <div className="flex items-start gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 p-2.5 text-xs text-amber-200">
              <AlertTriangle
                className="mt-0.5 h-4 w-4 shrink-0 text-amber-400"
                aria-hidden="true"
              />
              <span>{qualityAlert}</span>
            </div>
          )}
        </CardContent>

        <CardFooter className="mt-4 pt-3">
          {item.indicativePriceXaf !== null ? (
            <div className="flex flex-col">
              <PriceDisplay
                amountXaf={item.indicativePriceXaf}
                currency={currency}
                locale={locale}
                size="sm"
              />
              {item.isDemoData && (
                <span className="text-[10px] uppercase tracking-wider text-[var(--color-fg-muted)]">
                  {locale === "fr"
                    ? "Tarif indicatif démo"
                    : "Illustrative demo price"}
                </span>
              )}
            </div>
          ) : (
            <span className="text-xs font-medium text-[var(--color-gold-text)]">
              {locale === "fr"
                ? "Tarif FCFA défini par la boutique"
                : "Store XAF price pending"}
            </span>
          )}
          <span className="font-mono text-[10px] text-[var(--color-fg-muted)]">
            #{item.media.sha256}
          </span>
        </CardFooter>
      </div>
    </Card>
  );
}
