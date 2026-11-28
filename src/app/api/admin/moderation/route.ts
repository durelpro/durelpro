import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/auth";
import { listAdminReviewsAndQuestions } from "@/services/admin";

export async function GET() {
  const perm = await requirePermission("admin:access");
  if (!perm.ok) {
    return NextResponse.json({ error: perm.error }, { status: perm.status });
  }

  try {
    const data = await listAdminReviewsAndQuestions();
    return NextResponse.json(data, { status: 200 });
  } catch (error) {
    console.error("GET /api/admin/moderation error:", error);
    return NextResponse.json(
      { error: "Impossible de charger les avis et questions." },
      { status: 500 }
    );
  }
}
