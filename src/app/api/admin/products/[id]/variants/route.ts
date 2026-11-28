import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/auth";
import { createVariantAdminSchema } from "@/lib/validation/phase7";
import { AdminOperationError, createVariantAdmin } from "@/services/admin";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const perm = await requirePermission("catalog:write");
  if (!perm.ok) {
    return NextResponse.json({ error: perm.error }, { status: perm.status });
  }

  try {
    const { id } = await context.params;
    const body: unknown = await request.json();
    const parsed = createVariantAdminSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Données de variante invalides.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const variant = await createVariantAdmin(id, parsed.data, perm.context.userId);
    return NextResponse.json({ variant }, { status: 201 });
  } catch (error) {
    if (error instanceof AdminOperationError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    console.error("POST /api/admin/products/[id]/variants error:", error);
    return NextResponse.json(
      { error: "Impossible de créer la variante (SKU ou couple couleur/taille déjà utilisé)." },
      { status: 409 }
    );
  }
}
