import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { getEmailTransportStatus } from "@/lib/email/mailer";

export const dynamic = "force-dynamic";

export async function GET() {
  const timestamp = new Date().toISOString();
  const emailStatus = getEmailTransportStatus();

  try {
    await prisma.$queryRaw`SELECT 1`;
    return NextResponse.json(
      {
        status: "ok",
        service: "zapata-shop",
        database: "connected",
        email: {
          configured: emailStatus.configured,
          provider: emailStatus.provider,
        },
        timestamp,
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store, max-age=0",
        },
      }
    );
  } catch {
    return NextResponse.json(
      {
        status: "degraded",
        service: "zapata-shop",
        database: "disconnected",
        email: {
          configured: emailStatus.configured,
          provider: emailStatus.provider,
        },
        timestamp,
      },
      {
        status: 503,
        headers: {
          "Cache-Control": "no-store, max-age=0",
        },
      }
    );
  }
}
