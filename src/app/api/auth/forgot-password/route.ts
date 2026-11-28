import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { generateSecureToken } from "@/lib/auth/password";
import { forgotPasswordSchema } from "@/lib/validation/auth";
import {
  buildRateLimitHeaders,
  checkRateLimit,
  getClientIp,
} from "@/lib/security/rate-limit";

const RESET_TTL_MS = 60 * 60 * 1000; // 1 hour

export async function POST(request: Request) {
  const rl = checkRateLimit({
    key: `forgot-pw:${getClientIp(request)}`,
    limit: 5,
    windowMs: 15 * 60 * 1000,
  });
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Trop de demandes de réinitialisation. Patientez quelques minutes." },
      { status: 429, headers: buildRateLimitHeaders(rl) }
    );
  }

  try {
    const body: unknown = await request.json();
    const parsed = forgotPasswordSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Adresse e-mail invalide." },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { email: parsed.data.email },
      select: { id: true, isActive: true },
    });

    if (user && user.isActive) {
      const { tokenHash } = generateSecureToken();
      await prisma.passwordResetToken.create({
        data: {
          userId: user.id,
          tokenHash,
          expiresAt: new Date(Date.now() + RESET_TTL_MS),
        },
      });

      await prisma.auditLog.create({
        data: {
          actorId: user.id,
          action: "PASSWORD_RESET_REQUESTED",
          entity: "User",
          entityId: user.id,
        },
      });
    }

    // Neutral response prevents account enumeration
    return NextResponse.json(
      {
        message:
          "Si un compte correspond à cette adresse, un lien de réinitialisation valable 1 heure a été préparé.",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("POST /api/auth/forgot-password error:", error);
    return NextResponse.json(
      { error: "Erreur lors de la demande de réinitialisation." },
      { status: 500 }
    );
  }
}
