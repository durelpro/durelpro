import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { hasPermission } from "@/lib/auth/rbac";
import { cancelOrderSchema } from "@/lib/validation/phase5";
import { cancelOrder, getOrderByNumber } from "@/services/orders";

export async function POST(
  request: Request,
  context: { params: Promise<{ orderNumber: string }> }
) {
  try {
    const { orderNumber } = await context.params;
    const existing = await getOrderByNumber(orderNumber);
    if (!existing) {
      return NextResponse.json(
        { error: "Commande introuvable." },
        { status: 404 }
      );
    }

    const ctx = await requireAuth();
    if (existing.userId) {
      const allowed =
        ctx &&
        (ctx.userId === existing.userId ||
          hasPermission(ctx.role, "orders:manage"));
      if (!allowed) {
        return NextResponse.json(
          { error: "Permissions insuffisantes pour annuler cette commande." },
          { status: 403 }
        );
      }
    }

    const body: unknown = await request.json().catch(() => ({}));
    const parsed = cancelOrderSchema.safeParse(body);
    const reason = parsed.success ? parsed.data.reason : "Annulation demandée";

    const order = await cancelOrder({
      orderNumber,
      actorId: ctx?.userId ?? null,
      reason,
    });
    return NextResponse.json({ order }, { status: 200 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Annulation impossible.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
