import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getOrderTrackingDetails } from "@/services/delivery";

export async function GET(
  _request: Request,
  context: { params: Promise<{ orderNumber: string }> }
) {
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
