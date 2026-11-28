import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/auth";
import { updateOrderStatusAdminSchema } from "@/lib/validation/phase7";
import { AdminOperationError, updateOrderStatusAdmin } from "@/services/admin";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const perm = await requirePermission("orders:manage");
  if (!perm.ok) {
    return NextResponse.json({ error: perm.error }, { status: perm.status });
  }

  try {
    const { id } = await context.params;
    const body: unknown = await request.json();
    const parsed = updateOrderStatusAdminSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Statut de commande invalide.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const order = await updateOrderStatusAdmin(id, parsed.data, perm.context.userId);
    return NextResponse.json({ order }, { status: 200 });
  } catch (error) {
    if (error instanceof AdminOperationError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    console.error("PATCH /api/admin/orders/[id] error:", error);
    return NextResponse.json(
      { error: "Impossible de mettre à jour la commande." },
      { status: 500 }
    );
  }
}
