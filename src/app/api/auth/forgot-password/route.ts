import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { generateSecureToken } from "@/lib/auth/password";
import {
  buildPasswordResetEmail,
  EmailDeliveryError,
  getEmailTransportStatus,
  sendEmail,
} from "@/lib/email/mailer";
import { resolveAppBaseUrl } from "@/lib/url";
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

    const emailStatus = getEmailTransportStatus();
    const isProduction = process.env.NODE_ENV === "production";

    // Fail transparently BEFORE user lookup when email transport is missing in production
    // (preserves anti-enumeration while never pretending an email was delivered)
    if (!emailStatus.configured && isProduction) {
      console.error(
        "[forgot-password] Aucun service d'envoi d'e-mail configuré (RESEND_API_KEY, BREVO_API_KEY ou SMTP_HOST/SMTP_USER/SMTP_PASS)."
      );
      return NextResponse.json(
        {
          error:
            "Le service d'envoi d'e-mails n'est pas encore configuré sur le serveur. Configurez SMTP (ex. Gmail), Brevo ou Resend dans les variables d'environnement.",
        },
        { status: 503 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { email: parsed.data.email },
      select: { id: true, email: true, name: true, isActive: true },
    });

    let devResetUrl: string | undefined;

    if (user && user.isActive) {
      const { rawToken, tokenHash } = generateSecureToken();
      const now = new Date();
      const expiresAt = new Date(now.getTime() + RESET_TTL_MS);

      const createdToken = await prisma.$transaction(async (tx) => {
        // Invalidate previous unused reset tokens for this user
        await tx.passwordResetToken.updateMany({
          where: { userId: user.id, usedAt: null },
          data: { usedAt: now },
        });

        const tokenRecord = await tx.passwordResetToken.create({
          data: {
            userId: user.id,
            tokenHash,
            expiresAt,
          },
        });

        await tx.auditLog.create({
          data: {
            actorId: user.id,
            action: "PASSWORD_RESET_REQUESTED",
            entity: "User",
            entityId: user.id,
            metadata: {
              emailProvider: emailStatus.provider,
            },
          },
        });

        return tokenRecord;
      });

      const baseUrl = resolveAppBaseUrl(request);
      const resetUrl = `${baseUrl}/reinitialiser-mot-de-passe?token=${encodeURIComponent(
        rawToken
      )}`;

      if (emailStatus.configured) {
        const template = buildPasswordResetEmail({
          recipientName: user.name,
          resetUrl,
          expiresInMinutes: 60,
        });

        try {
          await sendEmail({
            to: user.email,
            subject: template.subject,
            text: template.text,
            html: template.html,
          });
        } catch (deliveryError) {
          // Roll back the unused token if mail delivery failed
          await prisma.passwordResetToken
            .delete({ where: { id: createdToken.id } })
            .catch(() => undefined);

          const detail =
            deliveryError instanceof EmailDeliveryError
              ? `[${deliveryError.provider}] ${deliveryError.message}`
              : String(deliveryError);
          console.error("POST /api/auth/forgot-password email delivery failed:", detail);

          return NextResponse.json(
            {
              error:
                "Impossible d'envoyer l'e-mail de réinitialisation pour le moment. Vérifiez la configuration e-mail du serveur ou réessayez dans quelques instants.",
            },
            { status: 502 }
          );
        }
      } else {
        // Non-production local fallback so password reset can still be tested end-to-end
        devResetUrl = resetUrl;
        console.info(
          `[DEV][forgot-password] Lien de réinitialisation pour ${user.email} : ${resetUrl}`
        );
      }
    }

    if (!emailStatus.configured && !isProduction) {
      return NextResponse.json(
        {
          message:
            "Mode développement local (aucun serveur SMTP/e-mail configuré) : utilisez le lien de réinitialisation ci-dessous s'il correspond à un compte existant.",
          devResetUrl,
        },
        { status: 200 }
      );
    }

    // Neutral response prevents account enumeration
    return NextResponse.json(
      {
        message:
          "Si un compte correspond à cette adresse, un e-mail de réinitialisation valable 1 heure vient d'être envoyé. Pensez à vérifier vos courriers indésirables (spams).",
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
