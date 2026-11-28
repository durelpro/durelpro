import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { birthdayBonusSchema } from "@/lib/validation/phase9";
import { claimBirthdayBonus, LoyaltyError } from "@/services/loyalty";

export async function POST(request: Request) {
  const ctx = await requireAuth();
  if (!ctx) {
    return NextResponse.json({ error: "Authentification requise." }, { status: 401 });
  }

  try {
    const body: unknown = await request.json();
    const parsed = birthdayBonusSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Date d'anniversaire invalide.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const result = await claimBirthdayBonus(ctx.userId, parsed.data);
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    if (error instanceof LoyaltyError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    console.error("POST /api/loyalty/birthday error:", error);
    return NextResponse.json(
      { error: "Impossible de traiter le bonus d'anniversaire." },
      { status: 500 }
    );
  }
}
