import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/auth";
import { listAdminConversations } from "@/services/admin";

export async function GET() {
  const perm = await requirePermission("admin:access");
  if (!perm.ok) {
    return NextResponse.json({ error: perm.error }, { status: perm.status });
  }

  try {
    const conversations = await listAdminConversations();
    return NextResponse.json({ conversations }, { status: 200 });
  } catch (error) {
    console.error("GET /api/admin/conversations error:", error);
    return NextResponse.json(
      { error: "Impossible de charger les conversations du Bot ZAPATA." },
      { status: 500 }
    );
  }
}
