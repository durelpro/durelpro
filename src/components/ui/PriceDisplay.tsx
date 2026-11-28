import {
  computeDiscountPercent,
  formatPrice,
  type SupportedCurrency,
} from "@/lib/currency";
import type { Locale } from "@/lib/i18n";
import { cn } from "@/lib/cn";
import { Badge } from "./Badge";

export interface PriceDisplayProps {
  amountXaf: number;
  originalAmountXaf?: number;
  currency?: SupportedCurrency;
  locale?: Locale;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function PriceDisplay({
  amountXaf,
  originalAmountXaf,
  currency = "XAF",
  locale = "fr",
  size = "md",
  className,
}: PriceDisplayProps) {
  const discount =
    originalAmountXaf !== undefined
      ? computeDiscountPercent(originalAmountXaf, amountXaf)
      : 0;

  return (
    <div className={cn("inline-flex flex-wrap items-baseline gap-2", className)}>
      <span
        className={cn(
          "tabular-nums font-semibold text-[var(--color-gold-text)]",
          size === "sm" && "text-sm",
          size === "md" && "text-base",
          size === "lg" && "text-2xl"
        )}
      >
        {formatPrice(amountXaf, currency, locale)}
      </span>
      {discount > 0 && originalAmountXaf !== undefined && (
        <>
          <span className="tabular-nums text-xs text-[var(--color-fg-muted)] line-through">
            {formatPrice(originalAmountXaf, currency, locale)}
          </span>
          <Badge variant="promo">-{discount}%</Badge>
        </>
      )}
    </div>
  );
}
