import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { customerConfirmReceiptSchema } from "@/lib/validation/phase8";
import {
  confirmOrderReceiptByCustomer,
  DeliveryAccessError,
} from "@/services/delivery";

export async function POST(
  request: Request,
  context: { params: Promise<{ orderNumber: string }> }
) {
  const ctx = await requireAuth();
  if (!ctx) {
    return NextResponse.json(
      { error: "Authentification requise pour confirmer la réception." },
      { status: 401 }
    );
  }

  try {
    const { orderNumber } = await context.params;
    const body: unknown = await request.json().catch(() => ({}));
    const parsed = customerConfirmReceiptSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Note de confirmation invalide." },
        { status: 400 }
      );
    }

    const order = await confirmOrderReceiptByCustomer(
      orderNumber,
      ctx.userId,
      parsed.data.note
    );
    return NextResponse.json({ order }, { status: 200 });
  } catch (error) {
    if (error instanceof DeliveryAccessError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    console.error("POST /api/orders/[orderNumber]/confirm-receipt error:", error);
    return NextResponse.json(
      { error: "Impossible de confirmer la réception." },
      { status: 500 }
    );
  }
}
