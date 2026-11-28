import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/auth";
import { adjustInventorySchema } from "@/lib/validation/catalog";
import { adjustVariantStock, InsufficientStockError } from "@/services/catalog";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ variantId: string }> }
) {
  const perm = await requirePermission("inventory:write");
  if (!perm.ok) {
    return NextResponse.json({ error: perm.error }, { status: perm.status });
  }

  try {
    const { variantId } = await context.params;
    const body: unknown = await request.json();
    const parsed = adjustInventorySchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Ajustement de stock invalide.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const inventory = await adjustVariantStock(
      variantId,
      parsed.data,
      perm.context.userId
    );
    return NextResponse.json({ inventory }, { status: 200 });
  } catch (error) {
    if (error instanceof InsufficientStockError) {
      return NextResponse.json({ error: error.message }, { status: 409 });
    }
    console.error("PATCH /api/inventory/[variantId] error:", error);
    return NextResponse.json(
      { error: "Impossible de mettre à jour le stock." },
      { status: 500 }
    );
  }
}
