import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/auth";
import { updateVariantAdminSchema } from "@/lib/validation/phase7";
import { AdminOperationError, updateVariantAdmin } from "@/services/admin";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ variantId: string }> }
) {
  const perm = await requirePermission("catalog:write");
  if (!perm.ok) {
    return NextResponse.json({ error: perm.error }, { status: perm.status });
  }

  try {
    const { variantId } = await context.params;
    const body: unknown = await request.json();
    const parsed = updateVariantAdminSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Mise à jour de variante invalide.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const variant = await updateVariantAdmin(
      variantId,
      parsed.data,
      perm.context.userId
    );
    return NextResponse.json({ variant }, { status: 200 });
  } catch (error) {
    if (error instanceof AdminOperationError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    console.error("PATCH /api/admin/variants/[variantId] error:", error);
    return NextResponse.json(
      { error: "Impossible de mettre à jour la variante." },
      { status: 500 }
    );
  }
}
