import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { hashPassword, hashToken } from "@/lib/auth/password";
import { resetPasswordSchema } from "@/lib/validation/auth";
import {
  buildRateLimitHeaders,
  checkRateLimit,
  getClientIp,
} from "@/lib/security/rate-limit";

export async function POST(request: Request) {
  const rl = checkRateLimit({
    key: `reset-pw:${getClientIp(request)}`,
    limit: 5,
    windowMs: 15 * 60 * 1000,
  });
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Trop de tentatives de réinitialisation. Patientez quelques minutes." },
      { status: 429, headers: buildRateLimitHeaders(rl) }
    );
  }

  try {
    const body: unknown = await request.json();
    const parsed = resetPasswordSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Données de réinitialisation invalides.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const tokenHash = hashToken(parsed.data.token);
    const resetRecord = await prisma.passwordResetToken.findUnique({
      where: { tokenHash },
    });

    if (
      !resetRecord ||
      resetRecord.usedAt !== null ||
      resetRecord.expiresAt < new Date()
    ) {
      return NextResponse.json(
        { error: "Jeton de réinitialisation invalide ou expiré." },
        { status: 400 }
      );
    }

    const newPasswordHash = await hashPassword(parsed.data.password);

    await prisma.$transaction([
      prisma.user.update({
        where: { id: resetRecord.userId },
        data: { passwordHash: newPasswordHash },
      }),
      prisma.passwordResetToken.update({
        where: { id: resetRecord.id },
        data: { usedAt: new Date() },
      }),
      prisma.auditLog.create({
        data: {
          actorId: resetRecord.userId,
          action: "PASSWORD_RESET_COMPLETED",
          entity: "User",
          entityId: resetRecord.userId,
        },
      }),
    ]);

    return NextResponse.json(
      { message: "Votre mot de passe a été mis à jour avec succès." },
      { status: 200 }
    );
  } catch (error) {
    console.error("POST /api/auth/reset-password error:", error);
    return NextResponse.json(
      { error: "Impossible de réinitialiser le mot de passe." },
      { status: 500 }
    );
  }
}
