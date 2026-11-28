import { NextResponse } from "next/server";
import { OrderStatus } from "@prisma/client";
import { requirePermission } from "@/lib/auth";
import { listAdminOrders } from "@/services/admin";

export async function GET(request: Request) {
  const perm = await requirePermission("orders:read_all");
  if (!perm.ok) {
    return NextResponse.json({ error: perm.error }, { status: perm.status });
  }

  try {
    const { searchParams } = new URL(request.url);
    const statusParam = searchParams.get("status");
    const validStatus =
      statusParam && Object.values(OrderStatus).includes(statusParam as OrderStatus)
        ? (statusParam as OrderStatus)
        : undefined;

    const orders = await listAdminOrders(validStatus);
    return NextResponse.json({ orders }, { status: 200 });
  } catch (error) {
    console.error("GET /api/admin/orders error:", error);
    return NextResponse.json(
      { error: "Impossible de récupérer les commandes." },
      { status: 500 }
    );
  }
}
