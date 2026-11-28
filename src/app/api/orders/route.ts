import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { resolveCartIdentity } from "@/lib/cart-cookie";
import { createOrderSchema } from "@/lib/validation/phase5";
import { attachGuestOrderAccessCookie } from "@/lib/security/order-access";
import {
  buildRateLimitHeaders,
  checkRateLimit,
  getClientIp,
} from "@/lib/security/rate-limit";
import { CartStockError } from "@/services/cart";
import { createOrderFromCart, listUserOrders } from "@/services/orders";
import { PaymentConfigurationBlockedError } from "@/services/payments";

export async function GET() {
  const ctx = await requireAuth();
  if (!ctx) {
    return NextResponse.json(
      { error: "Authentification requise." },
      { status: 401 }
    );
  }

  try {
    const orders = await listUserOrders(ctx.userId);
    return NextResponse.json({ orders }, { status: 200 });
  } catch (error) {
    console.error("GET /api/orders error:", error);
    return NextResponse.json(
      { error: "Impossible de charger vos commandes." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const rl = checkRateLimit({
    key: `order-create:${getClientIp(request)}`,
    limit: 15,
    windowMs: 10 * 60 * 1000,
  });
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Trop de créations de commande en peu de temps. Réessayez plus tard." },
      { status: 429, headers: buildRateLimitHeaders(rl) }
    );
  }

  try {
    const body: unknown = await request.json();
    const parsed = createOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Informations de commande incomplètes ou invalides.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { identity } = await resolveCartIdentity(false);
    const result = await createOrderFromCart(identity, parsed.data);
    const response = NextResponse.json(result, { status: 201 });
    if (!identity.userId) {
      await attachGuestOrderAccessCookie(
        response.headers,
        result.order.orderNumber
      );
    }
    return response;
  } catch (error) {
    if (error instanceof CartStockError) {
      return NextResponse.json({ error: error.message }, { status: 409 });
    }
    if (error instanceof PaymentConfigurationBlockedError) {
      return NextResponse.json({ error: error.message }, { status: 422 });
    }
    const message =
      error instanceof Error
        ? error.message
        : "Impossible de finaliser la commande.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
