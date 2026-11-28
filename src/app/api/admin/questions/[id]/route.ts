import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/auth";
import { answerQuestionAdminSchema } from "@/lib/validation/phase7";
import { AdminOperationError, answerQuestionAdmin } from "@/services/admin";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const perm = await requirePermission("admin:access");
  if (!perm.ok) {
    return NextResponse.json({ error: perm.error }, { status: perm.status });
  }

  try {
    const { id } = await context.params;
    const body: unknown = await request.json();
    const parsed = answerQuestionAdminSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Réponse ou statut invalide.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const question = await answerQuestionAdmin(
      id,
      parsed.data,
      perm.context.userId
    );
    return NextResponse.json({ question }, { status: 200 });
  } catch (error) {
    if (error instanceof AdminOperationError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    console.error("PATCH /api/admin/questions/[id] error:", error);
    return NextResponse.json(
      { error: "Impossible de mettre à jour la question." },
      { status: 500 }
    );
  }
}
