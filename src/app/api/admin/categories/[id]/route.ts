import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/auth";
import { updateCategoryAdminSchema } from "@/lib/validation/phase7";
import { AdminOperationError, updateCategoryAdmin } from "@/services/admin";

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
    const parsed = updateCategoryAdminSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Données de catégorie invalides.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const category = await updateCategoryAdmin(id, parsed.data, perm.context.userId);
    return NextResponse.json({ category }, { status: 200 });
  } catch (error) {
    if (error instanceof AdminOperationError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    console.error("PATCH /api/admin/categories/[id] error:", error);
    return NextResponse.json(
      { error: "Impossible de mettre à jour la catégorie." },
      { status: 500 }
    );
  }
}
