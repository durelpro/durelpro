import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/auth";
import { listAdminDeliveries } from "@/services/admin";

export async function GET() {
  const perm = await requirePermission("orders:read_all");
  if (!perm.ok) {
    return NextResponse.json({ error: perm.error }, { status: perm.status });
  }

  try {
    const data = await listAdminDeliveries();
    return NextResponse.json(data, { status: 200 });
  } catch (error) {
    console.error("GET /api/admin/deliveries error:", error);
    return NextResponse.json(
      { error: "Impossible de charger les livraisons." },
      { status: 500 }
    );
  }
}
