import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/auth";
import { listAdminPayments } from "@/services/admin";

export async function GET() {
  const perm = await requirePermission("orders:read_all");
  if (!perm.ok) {
    return NextResponse.json({ error: perm.error }, { status: perm.status });
  }

  try {
    const payments = await listAdminPayments();
    return NextResponse.json({ payments }, { status: 200 });
  } catch (error) {
    console.error("GET /api/admin/payments error:", error);
    return NextResponse.json(
      { error: "Impossible de charger les paiements." },
      { status: 500 }
    );
  }
}
