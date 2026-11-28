import { NextResponse } from "next/server";
import { z } from "zod";
import { verifyWebhookSignature } from "@/services/payments";
import { applyVerifiedPaymentWebhook } from "@/services/orders";

const webhookPayloadSchema = z.object({
  externalRef: z.string().trim().min(3),
  status: z.enum(["CAPTURED", "FAILED", "REFUNDED"]),
});

function resolveWebhookSecret(provider: string): string | undefined {
  const key = provider.toLowerCase();
  if (key === "card" || key === "stripe") {
    return process.env.STRIPE_WEBHOOK_SECRET || process.env.PAYMENT_WEBHOOK_SECRET;
  }
  if (key === "orange_money" || key === "orange-money") {
    return process.env.ORANGE_MONEY_WEBHOOK_SECRET || process.env.PAYMENT_WEBHOOK_SECRET;
  }
  if (key === "mtn_momo" || key === "mtn-momo") {
    return process.env.MTN_MOMO_WEBHOOK_SECRET || process.env.PAYMENT_WEBHOOK_SECRET;
  }
  return process.env.PAYMENT_WEBHOOK_SECRET;
}

export async function POST(
  request: Request,
  context: { params: Promise<{ provider: string }> }
) {
  const { provider } = await context.params;
  const rawBody = await request.text();
  const signature =
    request.headers.get("x-zapata-signature") ??
    request.headers.get("x-webhook-signature");
  const secret = resolveWebhookSecret(provider);

  if (!verifyWebhookSignature(rawBody, signature, secret)) {
    return NextResponse.json(
      { error: "Signature webhook manquante ou invalide." },
      { status: 401 }
    );
  }

  try {
    const json: unknown = JSON.parse(rawBody);
    const parsed = webhookPayloadSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Payload webhook invalide." },
        { status: 400 }
      );
    }

    const result = await applyVerifiedPaymentWebhook({
      externalRef: parsed.data.externalRef,
      eventStatus: parsed.data.status,
      rawPayload: json as Record<string, unknown>,
    });

    return NextResponse.json(
      {
        received: true,
        paymentId: result.payment.id,
        status: result.payment.status,
        idempotentHit: result.idempotentHit,
      },
      { status: 200 }
    );
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Erreur traitement webhook.";
    return NextResponse.json({ error: message }, { status: 404 });
  }
}
