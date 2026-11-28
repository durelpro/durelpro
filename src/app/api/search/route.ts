import { NextResponse } from "next/server";
import { searchQuerySchema } from "@/lib/validation/phase6";
import { searchCatalog } from "@/services/search";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const parsed = searchQuerySchema.safeParse({
      q: searchParams.get("q") ?? undefined,
      category: searchParams.get("category") ?? undefined,
      color: searchParams.get("color") ?? undefined,
      size: searchParams.get("size") ?? undefined,
      minPriceXaf: searchParams.get("minPriceXaf") ?? undefined,
      maxPriceXaf: searchParams.get("maxPriceXaf") ?? undefined,
      inStock: searchParams.get("inStock") ?? undefined,
      realPhotosOnly: searchParams.get("realPhotosOnly") ?? undefined,
    });

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Paramètres de recherche invalides." },
        { status: 400 }
      );
    }

    const data = await searchCatalog(parsed.data);
    return NextResponse.json(data, { status: 200 });
  } catch (error) {
    console.error("GET /api/search error:", error);
    return NextResponse.json(
      { error: "Erreur lors de la recherche dans le catalogue." },
      { status: 500 }
    );
  }
}
