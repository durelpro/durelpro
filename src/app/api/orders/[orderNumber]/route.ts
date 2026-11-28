import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { canAccessOrder } from "@/lib/security/order-access";
import { getOrderByNumber } from "@/services/orders";

export async function GET(
  _request: Request,
  context: { params: Promise<{ orderNumber: string }> }
) {
  try {
    const { orderNumber } = await context.params;
    const order = await getOrderByNumber(orderNumber);
    if (!order) {
      return NextResponse.json(
        { error: "Commande introuvable." },
        { status: 404 }
      );
    }

    const authCtx = await requireAuth();
    const allowed = await canAccessOrder({
      order,
      authCtx,
      mode: "read",
    });

    if (!allowed) {
      return NextResponse.json(
        { error: "Accès refusé à cette commande." },
        { status: 403 }
      );
    }

    return NextResponse.json({ order }, { status: 200 });
  } catch (error) {
    console.error("GET /api/orders/[orderNumber] error:", error);
    return NextResponse.json(
      { error: "Erreur lors de la récupération de la commande." },
      { status: 500 }
    );
  }
}
