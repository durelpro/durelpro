import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { applyReferralCodeSchema } from "@/lib/validation/phase9";
import { applyReferralCode, LoyaltyError } from "@/services/loyalty";

export async function POST(request: Request) {
  const ctx = await requireAuth();
  if (!ctx) {
    return NextResponse.json({ error: "Authentification requise." }, { status: 401 });
  }

  try {
    const body: unknown = await request.json();
    const parsed = applyReferralCodeSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Code de parrainage invalide." },
        { status: 400 }
      );
    }

    const referral = await applyReferralCode(ctx.userId, parsed.data.code);
    return NextResponse.json({ referral }, { status: 201 });
  } catch (error) {
    if (error instanceof LoyaltyError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    console.error("POST /api/referrals/apply error:", error);
    return NextResponse.json(
      { error: "Impossible d'appliquer ce code de parrainage." },
      { status: 500 }
    );
  }
}
