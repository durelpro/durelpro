import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/auth";
import {
  AdminOperationError,
  deleteProductImageAdmin,
  setPrimaryProductImageAdmin,
} from "@/services/admin";

export async function PATCH(
  _request: Request,
  context: { params: Promise<{ imageId: string }> }
) {
  const perm = await requirePermission("catalog:write");
  if (!perm.ok) {
    return NextResponse.json({ error: perm.error }, { status: perm.status });
  }

  try {
    const { imageId } = await context.params;
    const image = await setPrimaryProductImageAdmin(imageId, perm.context.userId);
    return NextResponse.json({ image }, { status: 200 });
  } catch (error) {
    if (error instanceof AdminOperationError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    console.error("PATCH /api/admin/images/[imageId] error:", error);
    return NextResponse.json(
      { error: "Impossible de définir l'image principale." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ imageId: string }> }
) {
  const perm = await requirePermission("catalog:write");
  if (!perm.ok) {
    return NextResponse.json({ error: perm.error }, { status: perm.status });
  }

  try {
    const { imageId } = await context.params;
    const result = await deleteProductImageAdmin(imageId, perm.context.userId);
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    if (error instanceof AdminOperationError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    console.error("DELETE /api/admin/images/[imageId] error:", error);
    return NextResponse.json(
      { error: "Impossible de supprimer l'image produit." },
      { status: 500 }
    );
  }
}
