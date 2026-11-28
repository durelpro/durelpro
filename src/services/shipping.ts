import type { ShippingMethodCode } from "@/lib/validation/phase5";

export interface ShippingOption {
  readonly code: ShippingMethodCode;
  readonly labelFr: string;
  readonly labelEn: string;
  readonly etaFr: string;
  readonly etaEn: string;
  readonly feeXaf: number;
  readonly freeAboveXaf: number | null;
}

export const SHIPPING_OPTIONS: Record<ShippingMethodCode, ShippingOption> = {
  PICKUP_DOUALA: {
    code: "PICKUP_DOUALA",
    labelFr: "Retrait en boutique (Douala)",
    labelEn: "In-store pickup (Douala)",
    etaFr: "Disponible sous 2 h à 24 h après confirmation",
    etaEn: "Ready within 2h – 24h after confirmation",
    feeXaf: 0,
    freeAboveXaf: null,
  },
  CAMEROON_MAJOR: {
    code: "CAMEROON_MAJOR",
    labelFr: "Coursier dédié — Douala & Yaoundé",
    labelEn: "Dedicated courier — Douala & Yaoundé",
    etaFr: "24 h à 48 h ouvrées",
    etaEn: "24h – 48h business hours",
    feeXaf: 2500,
    freeAboveXaf: 150000,
  },
  CAMEROON_CEMAC: {
    code: "CAMEROON_CEMAC",
    labelFr: "Transporteur suivi — Autres villes Cameroun & Afrique",
    labelEn: "Tracked carrier — Cameroon regions & Africa",
    etaFr: "2 à 5 jours ouvrés",
    etaEn: "2 – 5 business days",
    feeXaf: 6000,
    freeAboveXaf: 250000,
  },
  EUROPE_INTL: {
    code: "EUROPE_INTL",
    labelFr: "Expédition internationale suivie — Europe",
    labelEn: "Tracked international shipping — Europe",
    etaFr: "5 à 8 jours ouvrés",
    etaEn: "5 – 8 business days",
    feeXaf: 18000,
    freeAboveXaf: 400000,
  },
};

/**
 * Computes canonical shipping fee strictly server-side in integer XAF.
 */
export function calculateShippingFeeXaf(
  method: ShippingMethodCode,
  subtotalAfterDiscountXaf: number
): number {
  const option = SHIPPING_OPTIONS[method];
  if (option.feeXaf === 0) return 0;
  if (
    option.freeAboveXaf !== null &&
    subtotalAfterDiscountXaf >= option.freeAboveXaf
  ) {
    return 0;
  }
  return option.feeXaf;
}
