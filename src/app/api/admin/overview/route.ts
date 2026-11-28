import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/auth";
import { getAdminDashboardOverview } from "@/services/admin";

export async function GET() {
  const perm = await requirePermission("admin:access");
  if (!perm.ok) {
    return NextResponse.json({ error: perm.error }, { status: perm.status });
  }

  try {
    const overview = await getAdminDashboardOverview();
    return NextResponse.json(overview, { status: 200 });
  } catch (error) {
    console.error("GET /api/admin/overview error:", error);
    return NextResponse.json(
      { error: "Impossible de charger le tableau de bord administrateur." },
      { status: 500 }
    );
  }
}
