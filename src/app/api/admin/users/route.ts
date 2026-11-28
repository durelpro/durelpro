import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/auth";
import { listAdminUsers } from "@/services/admin";

export async function GET() {
  const perm = await requirePermission("users:manage");
  if (!perm.ok) {
    return NextResponse.json({ error: perm.error }, { status: perm.status });
  }

  try {
    const data = await listAdminUsers();
    return NextResponse.json(data, { status: 200 });
  } catch (error) {
    console.error("GET /api/admin/users error:", error);
    return NextResponse.json(
      { error: "Impossible de récupérer les utilisateurs." },
      { status: 500 }
    );
  }
}
