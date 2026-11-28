import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/auth";
import { buildOrdersCsv, getAdminReports } from "@/services/admin";

export async function GET(request: Request) {
  const perm = await requirePermission("admin:access");
  if (!perm.ok) {
    return NextResponse.json({ error: perm.error }, { status: perm.status });
  }

  try {
    const { searchParams } = new URL(request.url);
    const format = searchParams.get("format");
    const reports = await getAdminReports();

    if (format === "csv") {
      const csv = buildOrdersCsv(reports.ordersSummary);
      return new NextResponse(csv, {
        status: 200,
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": `attachment; filename="zapata-commandes-${new Date()
            .toISOString()
            .slice(0, 10)}.csv"`,
        },
      });
    }

    return NextResponse.json(reports, { status: 200 });
  } catch (error) {
    console.error("GET /api/admin/reports error:", error);
    return NextResponse.json(
      { error: "Impossible de générer les rapports." },
      { status: 500 }
    );
  }
}
