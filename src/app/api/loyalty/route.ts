import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { getOrCreateLoyaltyDashboard } from "@/services/loyalty";

export async function GET() {
  const ctx = await requireAuth();
  if (!ctx) {
    return NextResponse.json({ error: "Authentification requise." }, { status: 401 });
  }

  try {
    const dashboard = await getOrCreateLoyaltyDashboard(ctx.userId);
    return NextResponse.json(dashboard, { status: 200 });
  } catch (error) {
    console.error("GET /api/loyalty error:", error);
    return NextResponse.json(
      { error: "Impossible de charger votre espace fidélité." },
      { status: 500 }
    );
  }
}
