import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/auth";
import { listAuditLogsAdmin } from "@/services/admin";

export async function GET(request: Request) {
  const perm = await requirePermission("admin:access");
  if (!perm.ok) {
    return NextResponse.json({ error: perm.error }, { status: perm.status });
  }

  try {
    const { searchParams } = new URL(request.url);
    const limitParam = Number(searchParams.get("limit") ?? "100");
    const logs = await listAuditLogsAdmin(Number.isFinite(limitParam) ? limitParam : 100);
    return NextResponse.json({ logs }, { status: 200 });
  } catch (error) {
    console.error("GET /api/admin/audit error:", error);
    return NextResponse.json(
      { error: "Impossible de charger le journal d'audit." },
      { status: 500 }
    );
  }
}
