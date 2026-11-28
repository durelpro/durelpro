import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/auth";
import { updateDeliveryAdminSchema } from "@/lib/validation/phase7";
import { AdminOperationError, updateDeliveryAdmin } from "@/services/admin";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const perm = await requirePermission("deliveries:manage_all");
  if (!perm.ok) {
    return NextResponse.json({ error: perm.error }, { status: perm.status });
  }

  try {
    const { id } = await context.params;
    const body: unknown = await request.json();
    const parsed = updateDeliveryAdminSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Mise à jour de livraison invalide.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const delivery = await updateDeliveryAdmin(
      id,
      parsed.data,
      perm.context.userId
    );
    return NextResponse.json({ delivery }, { status: 200 });
  } catch (error) {
    if (error instanceof AdminOperationError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    console.error("PATCH /api/admin/deliveries/[id] error:", error);
    return NextResponse.json(
      { error: "Impossible de mettre à jour la livraison." },
      { status: 500 }
    );
  }
}
