import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/auth";
import { updateProductAdminSchema } from "@/lib/validation/phase7";
import {
  AdminOperationError,
  deleteProductAdmin,
  updateProductAdmin,
} from "@/services/admin";

export async function PATCH(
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
    const parsed = updateProductAdminSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Données produit invalides.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const product = await updateProductAdmin(id, parsed.data, perm.context.userId);
    return NextResponse.json({ product }, { status: 200 });
  } catch (error) {
    if (error instanceof AdminOperationError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    console.error("PATCH /api/admin/products/[id] error:", error);
    return NextResponse.json(
      { error: "Impossible de modifier le produit." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const perm = await requirePermission("catalog:write");
  if (!perm.ok) {
    return NextResponse.json({ error: perm.error }, { status: perm.status });
  }

  try {
    const { id } = await context.params;
    const result = await deleteProductAdmin(id, perm.context.userId);
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    if (error instanceof AdminOperationError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    console.error("DELETE /api/admin/products/[id] error:", error);
    return NextResponse.json(
      { error: "Impossible de supprimer le produit." },
      { status: 500 }
    );
  }
}
