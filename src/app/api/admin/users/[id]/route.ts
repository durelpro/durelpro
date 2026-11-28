import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/auth";
import { updateUserAdminSchema } from "@/lib/validation/phase7";
import { AdminOperationError, updateUserAdmin } from "@/services/admin";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const perm = await requirePermission("users:manage");
  if (!perm.ok) {
    return NextResponse.json({ error: perm.error }, { status: perm.status });
  }

  try {
    const { id } = await context.params;
    const body: unknown = await request.json();
    const parsed = updateUserAdminSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Mise à jour utilisateur invalide.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const user = await updateUserAdmin(id, parsed.data, perm.context.userId);
    return NextResponse.json({ user }, { status: 200 });
  } catch (error) {
    if (error instanceof AdminOperationError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    console.error("PATCH /api/admin/users/[id] error:", error);
    return NextResponse.json(
      { error: "Impossible de mettre à jour cet utilisateur." },
      { status: 500 }
    );
  }
}
