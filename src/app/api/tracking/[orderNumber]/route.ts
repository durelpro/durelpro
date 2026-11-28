import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import {
  buildRateLimitHeaders,
  checkRateLimit,
  getClientIp,
} from "@/lib/security/rate-limit";
import { getOrderTrackingDetails } from "@/services/delivery";

export async function GET(
  request: Request,
  context: { params: Promise<{ orderNumber: string }> }
) {
  const rl = checkRateLimit({
    key: `tracking:${getClientIp(request)}`,
    limit: 30,
    windowMs: 5 * 60 * 1000,
  });
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Trop de requêtes de suivi. Patientez quelques instants." },
      { status: 429, headers: buildRateLimitHeaders(rl) }
    );
  }

  try {
    const { orderNumber } = await context.params;
    const session = await auth();
    const tracking = await getOrderTrackingDetails(
      orderNumber,
      session?.user?.id ?? null
    );

    if (!tracking) {
      return NextResponse.json(
        { error: "Aucune commande trouvée avec ce numéro." },
        { status: 404 }
      );
    }

    return NextResponse.json({ tracking }, { status: 200 });
  } catch (error) {
    console.error("GET /api/tracking/[orderNumber] error:", error);
    return NextResponse.json(
      { error: "Impossible de charger le suivi de la commande." },
      { status: 500 }
    );
  }
}
