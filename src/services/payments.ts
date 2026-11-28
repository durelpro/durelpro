import { createHmac, timingSafeEqual } from "node:crypto";
import type { PaymentMode, PaymentProvider } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import type { UpdatePaymentSettingsInput } from "@/lib/validation/phase5";

export interface PaymentProviderDescriptor {
  readonly provider: PaymentProvider;
  readonly labelFr: string;
  readonly labelEn: string;
  readonly descriptionFr: string;
  readonly descriptionEn: string;
  readonly requiresOnlineCredentials: boolean;
  readonly requiredEnvVars: readonly string[];
  readonly supportsRefund: boolean;
}

export const PAYMENT_PROVIDER_REGISTRY: Record<
  PaymentProvider,
  PaymentProviderDescriptor
> = {
  ORANGE_MONEY: {
    provider: "ORANGE_MONEY",
    labelFr: "Orange Money Cameroun",
    labelEn: "Orange Money Cameroon",
    descriptionFr:
      "Paiement mobile instantané via votre compte Orange Money (validation USSD / API).",
    descriptionEn: "Instant mobile payment via Orange Money Cameroon.",
    requiresOnlineCredentials: true,
    requiredEnvVars: ["ORANGE_MONEY_MERCHANT_KEY"],
    supportsRefund: false,
  },
  MTN_MOMO: {
    provider: "MTN_MOMO",
    labelFr: "MTN Mobile Money (MoMo)",
    labelEn: "MTN Mobile Money (MoMo)",
    descriptionFr:
      "Paiement mobile sécurisé via MTN MoMo Cameroun (validation sur téléphone).",
    descriptionEn: "Secure mobile payment via MTN MoMo Cameroon.",
    requiresOnlineCredentials: true,
    requiredEnvVars: ["MTN_MOMO_API_KEY"],
    supportsRefund: false,
  },
  CARD: {
    provider: "CARD",
    labelFr: "Carte Bancaire (Visa / Mastercard)",
    labelEn: "Bank Card (Visa / Mastercard)",
    descriptionFr:
      "Passerelle chiffrée externe — aucune donnée de carte n'est jamais stockée sur ZAPATA Shop.",
    descriptionEn:
      "External encrypted gateway — sensitive card details are never stored on ZAPATA Shop.",
    requiresOnlineCredentials: true,
    requiredEnvVars: ["STRIPE_SECRET_KEY", "STRIPE_WEBHOOK_SECRET"],
    supportsRefund: true,
  },
  CASH_ON_DELIVERY: {
    provider: "CASH_ON_DELIVERY",
    labelFr: "Paiement à la livraison (Espèces / Mobile Money au livreur)",
    labelEn: "Cash on Delivery",
    descriptionFr:
      "Réglez en FCFA lors de la remise de votre colis à Douala, Yaoundé ou en boutique.",
    descriptionEn: "Pay in XAF upon delivery in Douala, Yaoundé or in-store.",
    requiresOnlineCredentials: false,
    requiredEnvVars: [],
    supportsRefund: false,
  },
  OTHER: {
    provider: "OTHER",
    labelFr: "Autre moyen convenu (Virement / Conciergerie)",
    labelEn: "Other arranged method",
    descriptionFr:
      "Règlement coordonné avec le service client ZAPATA Shop.",
    descriptionEn: "Payment arranged with ZAPATA Shop concierge.",
    requiresOnlineCredentials: false,
    requiredEnvVars: [],
    supportsRefund: false,
  },
};

export function areProviderCredentialsConfigured(
  provider: PaymentProvider
): boolean {
  const desc = PAYMENT_PROVIDER_REGISTRY[provider];
  if (!desc.requiresOnlineCredentials) return true;
  return desc.requiredEnvVars.every(
    (key) => typeof process.env[key] === "string" && process.env[key]!.trim().length > 0
  );
}

export async function getPaymentConfiguration() {
  const settings = await prisma.storeSettings.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      storeName: "ZAPATA Shop",
      paymentMode: "SANDBOX",
      enabledPaymentProviders: [
        "ORANGE_MONEY",
        "MTN_MOMO",
        "CARD",
        "CASH_ON_DELIVERY",
      ],
    },
  });

  const enabledSet = new Set(settings.enabledPaymentProviders);
  const providers = (
    Object.values(PAYMENT_PROVIDER_REGISTRY) as PaymentProviderDescriptor[]
  ).map((desc) => {
    const credentialsReady = areProviderCredentialsConfigured(desc.provider);
    const enabled = enabledSet.has(desc.provider);
    const liveReady =
      settings.paymentMode === "SANDBOX" ? true : credentialsReady;

    return {
      ...desc,
      enabled,
      credentialsReady,
      liveReady,
      mode: settings.paymentMode,
    };
  });

  return {
    paymentMode: settings.paymentMode,
    providers,
  };
}

export async function updatePaymentConfiguration(
  input: UpdatePaymentSettingsInput,
  actorId: string
) {
  const updated = await prisma.storeSettings.upsert({
    where: { id: "default" },
    update: {
      ...(input.paymentMode ? { paymentMode: input.paymentMode } : {}),
      ...(input.enabledPaymentProviders
        ? { enabledPaymentProviders: input.enabledPaymentProviders }
        : {}),
    },
    create: {
      id: "default",
      paymentMode: input.paymentMode ?? "SANDBOX",
      enabledPaymentProviders: input.enabledPaymentProviders ?? [
        "CASH_ON_DELIVERY",
      ],
    },
  });

  await prisma.auditLog.create({
    data: {
      actorId,
      action: "PAYMENT_SETTINGS_UPDATED",
      entity: "StoreSettings",
      entityId: "default",
      metadata: {
        paymentMode: updated.paymentMode,
        enabledPaymentProviders: updated.enabledPaymentProviders,
      },
    },
  });

  return updated;
}

export class PaymentConfigurationBlockedError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "PaymentConfigurationBlockedError";
  }
}

/**
 * Validates that a chosen payment provider is enabled and never presents a
 * simulated payment as a real production transaction.
 */
export function assertPaymentInitiationAllowed(params: {
  provider: PaymentProvider;
  mode: PaymentMode;
  enabledProviders: readonly string[];
}): { mode: PaymentMode; notice: string } {
  if (!params.enabledProviders.includes(params.provider)) {
    throw new PaymentConfigurationBlockedError(
      `Le moyen de paiement ${params.provider} n'est pas activé dans les paramètres boutique.`
    );
  }

  const desc = PAYMENT_PROVIDER_REGISTRY[params.provider];
  if (
    params.mode === "PRODUCTION" &&
    desc.requiresOnlineCredentials &&
    !areProviderCredentialsConfigured(params.provider)
  ) {
    throw new PaymentConfigurationBlockedError(
      `Paiement ${desc.labelFr} BLOQUÉ en mode PRODUCTION : variables manquantes (${desc.requiredEnvVars.join(", ")}).`
    );
  }

  if (params.provider === "CASH_ON_DELIVERY") {
    return {
      mode: params.mode,
      notice: "Paiement à la livraison enregistré (règlement à la réception du colis).",
    };
  }

  if (params.mode === "SANDBOX") {
    return {
      mode: "SANDBOX",
      notice:
        "Mode SANDBOX (Test) actif — cette transaction est clairement enregistrée comme test, aucun débit réel n'a été effectué.",
    };
  }

  return {
    mode: "PRODUCTION",
    notice: `Transaction ${desc.labelFr} initiée en mode PRODUCTION.`,
  };
}

/**
 * Computes HMAC-SHA256 hex digest for payment webhook authentication.
 */
export function computeWebhookSignature(
  rawBody: string,
  secret: string
): string {
  return createHmac("sha256", secret).update(rawBody, "utf8").digest("hex");
}

/**
 * Constant-time HMAC-SHA256 webhook signature verification.
 */
export function verifyWebhookSignature(
  rawBody: string,
  providedSignature: string | null | undefined,
  secret: string | null | undefined
): boolean {
  if (!providedSignature || !secret || secret.trim().length === 0) {
    return false;
  }
  const normalized = providedSignature.replace(/^sha256=/i, "").trim();
  const expected = computeWebhookSignature(rawBody, secret);

  const a = Buffer.from(normalized, "utf8");
  const b = Buffer.from(expected, "utf8");
  if (a.length !== b.length) {
    return false;
  }
  return timingSafeEqual(a, b);
}
