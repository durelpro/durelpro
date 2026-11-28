import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/auth";
import { updateStoreSettingsAdminSchema } from "@/lib/validation/phase7";
import {
  getStoreSettingsAdmin,
  updateStoreSettingsAdmin,
} from "@/services/admin";

export async function GET() {
  const perm = await requirePermission("admin:access");
  if (!perm.ok) {
    return NextResponse.json({ error: perm.error }, { status: perm.status });
  }

  try {
    const settings = await getStoreSettingsAdmin();
    return NextResponse.json(
      {
        settings,
        envStatus: {
          geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
          openaiConfigured: Boolean(process.env.OPENAI_API_KEY),
          whatsappEnvConfigured: Boolean(process.env.NEXT_PUBLIC_WHATSAPP_NUMBER),
          orangeMoneyConfigured: Boolean(process.env.ORANGE_MONEY_MERCHANT_KEY),
          mtnMomoConfigured: Boolean(process.env.MTN_MOMO_API_KEY),
          stripeConfigured: Boolean(process.env.STRIPE_SECRET_KEY),
          webhookSecretConfigured: Boolean(
            process.env.PAYMENT_WEBHOOK_SECRET || process.env.STRIPE_WEBHOOK_SECRET
          ),
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("GET /api/admin/settings error:", error);
    return NextResponse.json(
      { error: "Impossible de charger les paramètres de la boutique." },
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
    const parsed = updateStoreSettingsAdminSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Paramètres de boutique invalides.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const settings = await updateStoreSettingsAdmin(
      parsed.data,
      perm.context.userId
    );
    return NextResponse.json({ settings }, { status: 200 });
  } catch (error) {
    console.error("PATCH /api/admin/settings error:", error);
    return NextResponse.json(
      { error: "Impossible d'enregistrer les paramètres." },
      { status: 500 }
    );
  }
}
