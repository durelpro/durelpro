import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { hasPermission } from "@/lib/auth/rbac";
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

    if (order.userId) {
      const ctx = await requireAuth();
      const canView =
        ctx &&
        (ctx.userId === order.userId ||
          hasPermission(ctx.role, "orders:read_all"));
      if (!canView) {
        return NextResponse.json(
          { error: "Accès refusé à cette commande." },
          { status: 403 }
        );
      }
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
