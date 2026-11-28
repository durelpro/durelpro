import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/auth";
import { updatePaymentSettingsSchema } from "@/lib/validation/phase5";
import {
  getPaymentConfiguration,
  updatePaymentConfiguration,
} from "@/services/payments";

export async function GET() {
  try {
    const config = await getPaymentConfiguration();
    return NextResponse.json(config, { status: 200 });
  } catch (error) {
    console.error("GET /api/payments/methods error:", error);
    return NextResponse.json(
      { error: "Impossible de charger les moyens de paiement." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  const perm = await requirePermission("settings:manage");
  if (!perm.ok) {
    return NextResponse.json({ error: perm.error }, { status: perm.status });
  }

  try {
    const body: unknown = await request.json();
    const parsed = updatePaymentSettingsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Configuration de paiement invalide.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const updated = await updatePaymentConfiguration(
      parsed.data,
      perm.context.userId
    );
    return NextResponse.json({ settings: updated }, { status: 200 });
  } catch (error) {
    console.error("PATCH /api/payments/methods error:", error);
    return NextResponse.json(
      { error: "Impossible de mettre à jour les moyens de paiement." },
      { status: 500 }
    );
  }
}
