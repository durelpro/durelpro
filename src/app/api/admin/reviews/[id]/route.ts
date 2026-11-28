import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/auth";
import { moderateReviewAdminSchema } from "@/lib/validation/phase7";
import { AdminOperationError, moderateReviewAdmin } from "@/services/admin";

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
    const parsed = moderateReviewAdminSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Décision de modération invalide." },
        { status: 400 }
      );
    }

    const review = await moderateReviewAdmin(
      id,
      parsed.data.isPublished,
      perm.context.userId
    );
    return NextResponse.json({ review }, { status: 200 });
  } catch (error) {
    if (error instanceof AdminOperationError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    console.error("PATCH /api/admin/reviews/[id] error:", error);
    return NextResponse.json(
      { error: "Impossible de modérer cet avis." },
      { status: 500 }
    );
  }
}
