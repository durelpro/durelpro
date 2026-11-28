import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/auth";
import { createPromotionSchema } from "@/lib/validation/phase4";
import { createPromotion, listPromotions } from "@/services/promotions";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const includeInactive = searchParams.get("all") === "true";

    if (includeInactive) {
      const perm = await requirePermission("promotions:manage");
      if (!perm.ok) {
        return NextResponse.json({ error: perm.error }, { status: perm.status });
      }
      const promotions = await listPromotions(false);
      return NextResponse.json({ promotions }, { status: 200 });
    }

    const promotions = await listPromotions(true);
    return NextResponse.json({ promotions }, { status: 200 });
  } catch (error) {
    console.error("GET /api/promotions error:", error);
    return NextResponse.json(
      { error: "Impossible de récupérer les promotions." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const perm = await requirePermission("promotions:manage");
  if (!perm.ok) {
    return NextResponse.json({ error: perm.error }, { status: perm.status });
  }

  try {
    const body: unknown = await request.json();
    const parsed = createPromotionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Données de promotion invalides.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const promotion = await createPromotion(parsed.data, perm.context.userId);
    return NextResponse.json({ promotion }, { status: 201 });
  } catch (error) {
    console.error("POST /api/promotions error:", error);
    return NextResponse.json(
      { error: "Impossible de créer la promotion (code peut-être déjà existant)." },
      { status: 409 }
    );
  }
}
