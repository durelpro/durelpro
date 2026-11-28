import { NextResponse } from "next/server";
import { getOutfitBuilderCatalog, OUTFIT_SLOTS } from "@/services/styling";

export async function GET() {
  try {
    const items = await getOutfitBuilderCatalog();
    return NextResponse.json({ slots: OUTFIT_SLOTS, items }, { status: 200 });
  } catch (error) {
    console.error("GET /api/experiences/outfits error:", error);
    return NextResponse.json(
      { error: "Impossible de charger le catalogue Outfit Builder." },
      { status: 500 }
    );
  }
}
