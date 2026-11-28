import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/auth";
import { createProductImageAdminSchema } from "@/lib/validation/phase7";
import { addProductImageAdmin, AdminOperationError } from "@/services/admin";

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
    const parsed = createProductImageAdminSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Données d'image invalides.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const image = await addProductImageAdmin(id, parsed.data, perm.context.userId);
    return NextResponse.json({ image }, { status: 201 });
  } catch (error) {
    if (error instanceof AdminOperationError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    console.error("POST /api/admin/products/[id]/images error:", error);
    return NextResponse.json(
      { error: "Impossible d'ajouter l'image produit." },
      { status: 500 }
    );
  }
}
