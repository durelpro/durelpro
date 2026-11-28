import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { canAccessCourierPortal } from "@/lib/auth/rbac";
import { courierUpdateDeliverySchema } from "@/lib/validation/phase8";
import {
  DeliveryAccessError,
  updateCourierDelivery,
} from "@/services/delivery";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const ctx = await requireAuth();
  if (!ctx) {
    return NextResponse.json({ error: "Authentification requise." }, { status: 401 });
  }
  if (!canAccessCourierPortal(ctx.role)) {
    return NextResponse.json(
      { error: "Accès réservé aux livreurs et responsables logistiques." },
      { status: 403 }
    );
  }

  try {
    const { id } = await context.params;
    const body: unknown = await request.json();
    const parsed = courierUpdateDeliverySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Mise à jour de mission invalide.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const result = await updateCourierDelivery(
      id,
      ctx.userId,
      ctx.role,
      parsed.data
    );
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    if (error instanceof DeliveryAccessError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    console.error("PATCH /api/courier/deliveries/[id] error:", error);
    return NextResponse.json(
      { error: "Impossible de mettre à jour la mission de livraison." },
      { status: 500 }
    );
  }
}
