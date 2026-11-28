import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { redeemPointsSchema } from "@/lib/validation/phase9";
import { LoyaltyError, redeemLoyaltyPointsForVoucher } from "@/services/loyalty";

export async function POST(request: Request) {
  const ctx = await requireAuth();
  if (!ctx) {
    return NextResponse.json({ error: "Authentification requise." }, { status: 401 });
  }

  try {
    const body: unknown = await request.json();
    const parsed = redeemPointsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Montant de points invalide.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const voucher = await redeemLoyaltyPointsForVoucher(
      ctx.userId,
      parsed.data.points
    );
    return NextResponse.json({ voucher }, { status: 201 });
  } catch (error) {
    if (error instanceof LoyaltyError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    console.error("POST /api/loyalty/redeem error:", error);
    return NextResponse.json(
      { error: "Impossible d'échanger vos points fidélité." },
      { status: 500 }
    );
  }
}
