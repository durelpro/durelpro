import { NextResponse } from "next/server";
import {
  buildRateLimitHeaders,
  checkRateLimit,
  getClientIp,
} from "@/lib/security/rate-limit";
import { evaluatePromotionSchema } from "@/lib/validation/phase4";
import { evaluatePromotionServer } from "@/services/promotions";

export async function POST(request: Request) {
  const rl = checkRateLimit({
    key: `promo-eval:${getClientIp(request)}`,
    limit: 25,
    windowMs: 5 * 60 * 1000,
  });
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Trop de tentatives de code promo. Réessayez dans quelques minutes." },
      { status: 429, headers: buildRateLimitHeaders(rl) }
    );
  }

  try {
    const body: unknown = await request.json();
    const parsed = evaluatePromotionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Paramètres d'évaluation de promotion invalides.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const evaluation = await evaluatePromotionServer(parsed.data);
    return NextResponse.json({ evaluation }, { status: 200 });
  } catch (error) {
    console.error("POST /api/promotions/evaluate error:", error);
    return NextResponse.json(
      { error: "Impossible d'évaluer la promotion pour le moment." },
      { status: 500 }
    );
  }
}
