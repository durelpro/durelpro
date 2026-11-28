import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { canAccessCourierPortal } from "@/lib/auth/rbac";
import { listCourierDeliveries } from "@/services/delivery";

export async function GET() {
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
    const deliveries = await listCourierDeliveries(ctx.userId, ctx.role);
    return NextResponse.json({ deliveries }, { status: 200 });
  } catch (error) {
    console.error("GET /api/courier/deliveries error:", error);
    return NextResponse.json(
      { error: "Impossible de charger vos missions de livraison." },
      { status: 500 }
    );
  }
}
