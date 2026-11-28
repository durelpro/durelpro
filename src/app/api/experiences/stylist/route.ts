import { NextResponse } from "next/server";
import { stylistRequestSchema } from "@/lib/validation/phase9";
import { generateAiStylistOutfits } from "@/services/styling";

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    const parsed = stylistRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Préférences de style invalides.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const result = await generateAiStylistOutfits(parsed.data);
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    console.error("POST /api/experiences/stylist error:", error);
    return NextResponse.json(
      { error: "Impossible de générer des tenues pour le moment." },
      { status: 500 }
    );
  }
}
