import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { hashPassword, hashToken } from "@/lib/auth/password";
import { resetPasswordSchema } from "@/lib/validation/auth";
import {
  buildRateLimitHeaders,
  checkRateLimit,
  getClientIp,
} from "@/lib/security/rate-limit";

export async function GET(request: Request) {
  const rl = checkRateLimit({
    key: `reset-pw-check:${getClientIp(request)}`,
    limit: 20,
    windowMs: 15 * 60 * 1000,
  });
  if (!rl.allowed) {
    return NextResponse.json(
      { valid: false, error: "Trop de vérifications. Patientez quelques minutes." },
      { status: 429, headers: buildRateLimitHeaders(rl) }
    );
  }

  try {
    const url = new URL(request.url);
    const token = url.searchParams.get("token")?.trim() ?? "";

    if (token.length < 32) {
      return NextResponse.json(
        { valid: false, error: "Lien de réinitialisation invalide." },
        { status: 400 }
      );
    }

    const tokenHash = hashToken(token);
    const resetRecord = await prisma.passwordResetToken.findUnique({
      where: { tokenHash },
      select: { id: true, usedAt: true, expiresAt: true },
    });

    if (
      !resetRecord ||
      resetRecord.usedAt !== null ||
      resetRecord.expiresAt < new Date()
    ) {
      return NextResponse.json(
        {
          valid: false,
          error: "Ce lien de réinitialisation est invalide ou a expiré.",
        },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        valid: true,
        expiresAt: resetRecord.expiresAt.toISOString(),
      },
      {
        status: 200,
        headers: { "Cache-Control": "private, no-store, max-age=0" },
      }
    );
  } catch (error) {
    console.error("GET /api/auth/reset-password error:", error);
    return NextResponse.json(
      { valid: false, error: "Impossible de vérifier le lien pour le moment." },
      { status: 500 }
    );
  }
}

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
    const now = new Date();

    await prisma.$transaction([
      prisma.user.update({
        where: { id: resetRecord.userId },
        data: { passwordHash: newPasswordHash },
      }),
      prisma.passwordResetToken.updateMany({
        where: { userId: resetRecord.userId, usedAt: null },
        data: { usedAt: now },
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
