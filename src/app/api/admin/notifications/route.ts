import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/auth";
import { createNotificationAdminSchema } from "@/lib/validation/phase7";
import {
  AdminOperationError,
  listAdminNotifications,
  sendAdminNotification,
} from "@/services/admin";

export async function GET() {
  const perm = await requirePermission("admin:access");
  if (!perm.ok) {
    return NextResponse.json({ error: perm.error }, { status: perm.status });
  }

  try {
    const notifications = await listAdminNotifications();
    return NextResponse.json({ notifications }, { status: 200 });
  } catch (error) {
    console.error("GET /api/admin/notifications error:", error);
    return NextResponse.json(
      { error: "Impossible de charger les notifications." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const perm = await requirePermission("orders:manage");
  if (!perm.ok) {
    return NextResponse.json({ error: perm.error }, { status: perm.status });
  }

  try {
    const body: unknown = await request.json();
    const parsed = createNotificationAdminSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Données de notification invalides.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const notification = await sendAdminNotification(
      parsed.data,
      perm.context.userId
    );
    return NextResponse.json({ notification }, { status: 201 });
  } catch (error) {
    if (error instanceof AdminOperationError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    console.error("POST /api/admin/notifications error:", error);
    return NextResponse.json(
      { error: "Impossible d'envoyer la notification." },
      { status: 500 }
    );
  }
}
