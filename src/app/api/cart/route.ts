import { NextResponse } from "next/server";
import {
  attachGuestCartCookie,
  resolveCartIdentity,
} from "@/lib/cart-cookie";
import {
  addCartItemSchema,
  removeCartItemSchema,
  SHIPPING_METHODS,
  updateCartItemSchema,
  type ShippingMethodCode,
} from "@/lib/validation/phase5";
import {
  addToCart,
  CartStockError,
  getCartSummary,
  removeCartItem,
  updateCartItemQuantity,
} from "@/services/cart";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const promoCode = searchParams.get("promoCode") ?? undefined;
    const rawShipping = searchParams.get("shippingMethod");
    const shippingMethod =
      rawShipping &&
      (SHIPPING_METHODS as readonly string[]).includes(rawShipping)
        ? (rawShipping as ShippingMethodCode)
        : undefined;

    const { identity } = await resolveCartIdentity(false);
    const cart = await getCartSummary(identity, { promoCode, shippingMethod });
    return NextResponse.json({ cart }, { status: 200 });
  } catch (error) {
    console.error("GET /api/cart error:", error);
    return NextResponse.json(
      { error: "Impossible de charger le panier." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    const parsed = addCartItemSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Article ou quantité invalide." },
        { status: 400 }
      );
    }

    const { identity, newGuestSessionId } = await resolveCartIdentity(true);
    const cart = await addToCart(
      identity,
      parsed.data.variantId,
      parsed.data.quantity
    );
    const response = NextResponse.json({ cart }, { status: 200 });
    attachGuestCartCookie(response.headers, newGuestSessionId);
    return response;
  } catch (error) {
    if (error instanceof CartStockError) {
      return NextResponse.json({ error: error.message }, { status: 409 });
    }
    console.error("POST /api/cart error:", error);
    return NextResponse.json(
      { error: "Impossible d'ajouter cet article au panier." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const body: unknown = await request.json();
    const parsed = updateCartItemSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Mise à jour de quantité invalide." },
        { status: 400 }
      );
    }

    const { identity } = await resolveCartIdentity(false);
    const cart = await updateCartItemQuantity(
      identity,
      parsed.data.variantId,
      parsed.data.quantity
    );
    return NextResponse.json({ cart }, { status: 200 });
  } catch (error) {
    if (error instanceof CartStockError) {
      return NextResponse.json({ error: error.message }, { status: 409 });
    }
    console.error("PATCH /api/cart error:", error);
    return NextResponse.json(
      { error: "Impossible de modifier la quantité." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const body: unknown = await request.json();
    const parsed = removeCartItemSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Identifiant de variante invalide." },
        { status: 400 }
      );
    }

    const { identity } = await resolveCartIdentity(false);
    const cart = await removeCartItem(identity, parsed.data.variantId);
    return NextResponse.json({ cart }, { status: 200 });
  } catch (error) {
    console.error("DELETE /api/cart error:", error);
    return NextResponse.json(
      { error: "Impossible de retirer cet article." },
      { status: 500 }
    );
  }
}
