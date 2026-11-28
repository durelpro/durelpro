export type SupportedCurrency = "XAF" | "EUR" | "USD";

export interface ExchangeRates {
  /** 1 EUR expressed in XAF (FCFA) */
  EUR_TO_XAF: number;
  /** 1 USD expressed in XAF (FCFA) */
  USD_TO_XAF: number;
}

export const DEFAULT_EXCHANGE_RATES: ExchangeRates = {
  EUR_TO_XAF: Number(process.env.NEXT_PUBLIC_FX_EUR_TO_XAF) || 655.957,
  USD_TO_XAF: Number(process.env.NEXT_PUBLIC_FX_USD_TO_XAF) || 605,
};

export const SUPPORTED_CURRENCIES: readonly SupportedCurrency[] = [
  "XAF",
  "EUR",
  "USD",
] as const;

export function isSupportedCurrency(value: string): value is SupportedCurrency {
  return (SUPPORTED_CURRENCIES as readonly string[]).includes(value);
}

/**
 * Converts a canonical amount stored in XAF (integer) into the target currency.
 * XAF prices never have decimals.
 */
export function convertFromXaf(
  amountXaf: number,
  currency: SupportedCurrency,
  rates: ExchangeRates = DEFAULT_EXCHANGE_RATES
): number {
  if (!Number.isFinite(amountXaf)) {
    throw new RangeError("amountXaf must be a finite number");
  }
  const normalized = Math.round(amountXaf);
  if (currency === "XAF") {
    return normalized;
  }
  if (currency === "EUR") {
    return Number((normalized / rates.EUR_TO_XAF).toFixed(2));
  }
  return Number((normalized / rates.USD_TO_XAF).toFixed(2));
}

/**
 * Formats a canonical XAF price for display according to locale and currency.
 * - XAF: strictly 0 decimals, displayed as "85 000 FCFA" (or XAF in EN).
 * - EUR / USD: 2 decimals, converted using administrable exchange rates.
 */
export function formatPrice(
  amountXaf: number,
  currency: SupportedCurrency = "XAF",
  locale: "fr" | "en" = "fr",
  rates: ExchangeRates = DEFAULT_EXCHANGE_RATES
): string {
  const converted = convertFromXaf(amountXaf, currency, rates);

  if (currency === "XAF") {
    const formattedNumber = new Intl.NumberFormat(
      locale === "fr" ? "fr-CM" : "en-CM",
      {
        maximumFractionDigits: 0,
        minimumFractionDigits: 0,
      }
    ).format(converted);
    return locale === "fr"
      ? `${formattedNumber} FCFA`
      : `XAF ${formattedNumber}`;
  }

  return new Intl.NumberFormat(locale === "fr" ? "fr-FR" : "en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(converted);
}

/**
 * Computes discount percentage (integer 0..100) from original and current XAF prices.
 */
export function computeDiscountPercent(
  originalXaf: number,
  currentXaf: number
): number {
  if (originalXaf <= 0 || currentXaf >= originalXaf) {
    return 0;
  }
  return Math.round(((originalXaf - currentXaf) / originalXaf) * 100);
}
