import { extractEmailAddress, sendSmtpEmail } from "./smtp";

export type EmailProviderName = "resend" | "brevo" | "smtp" | "none";

export interface EmailTransportStatus {
  configured: boolean;
  provider: EmailProviderName;
  from: string | null;
}

export interface SendEmailInput {
  to: string;
  subject: string;
  text: string;
  html: string;
}

export interface SendEmailResult {
  provider: Exclude<EmailProviderName, "none">;
  messageId?: string;
}

export class EmailDeliveryError extends Error {
  readonly provider: EmailProviderName;

  constructor(provider: EmailProviderName, message: string) {
    super(message);
    this.name = "EmailDeliveryError";
    this.provider = provider;
  }
}

function resolveDefaultFrom(provider: EmailProviderName): string | null {
  const explicitFrom = process.env.EMAIL_FROM?.trim();
  if (explicitFrom) return explicitFrom;

  if (provider === "smtp") {
    const smtpUser = process.env.SMTP_USER?.trim();
    if (smtpUser && smtpUser.includes("@")) {
      return `ZAPATA Shop <${smtpUser}>`;
    }
    return "ZAPATA Shop <no-reply@zapatashop.cm>";
  }

  if (provider === "resend") {
    return "ZAPATA Shop <onboarding@resend.dev>";
  }

  return null;
}

/**
 * Detects the active email transport from environment variables without exposing secrets.
 * Priority: explicit EMAIL_PROVIDER -> Resend -> Brevo -> SMTP.
 */
export function getEmailTransportStatus(): EmailTransportStatus {
  const preferred = process.env.EMAIL_PROVIDER?.trim().toLowerCase();
  const hasResend = Boolean(process.env.RESEND_API_KEY?.trim());
  const hasBrevo = Boolean(process.env.BREVO_API_KEY?.trim());
  const hasSmtp = Boolean(process.env.SMTP_HOST?.trim());

  let provider: EmailProviderName = "none";

  if (preferred === "resend" && hasResend) {
    provider = "resend";
  } else if (preferred === "brevo" && hasBrevo) {
    provider = "brevo";
  } else if (preferred === "smtp" && hasSmtp) {
    provider = "smtp";
  } else if (hasResend) {
    provider = "resend";
  } else if (hasBrevo) {
    provider = "brevo";
  } else if (hasSmtp) {
    provider = "smtp";
  }

  const from = resolveDefaultFrom(provider);

  // Brevo requires a verified sender email (EMAIL_FROM)
  if (provider === "brevo" && !from) {
    return { configured: false, provider: "none", from: null };
  }

  return {
    configured: provider !== "none" && Boolean(from),
    provider,
    from,
  };
}

function parseFromNameAndEmail(from: string): { name: string; email: string } {
  const email = extractEmailAddress(from);
  const match = from.match(/^(.*)<[^<>\s]+>$/);
  const name = match?.[1]?.trim().replace(/^"|"$/g, "") || "ZAPATA Shop";
  return { name, email };
}

async function sendViaResend(
  from: string,
  input: SendEmailInput
): Promise<SendEmailResult> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    throw new EmailDeliveryError("resend", "RESEND_API_KEY non configuré.");
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [input.to],
      subject: input.subject,
      text: input.text,
      html: input.html,
    }),
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new EmailDeliveryError(
      "resend",
      `Resend HTTP ${response.status}: ${detail.slice(0, 300)}`
    );
  }

  const data = (await response.json().catch(() => ({}))) as { id?: string };
  return { provider: "resend", messageId: data.id };
}

async function sendViaBrevo(
  from: string,
  input: SendEmailInput
): Promise<SendEmailResult> {
  const apiKey = process.env.BREVO_API_KEY?.trim();
  if (!apiKey) {
    throw new EmailDeliveryError("brevo", "BREVO_API_KEY non configuré.");
  }

  const sender = parseFromNameAndEmail(from);
  const response = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      "api-key": apiKey,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      sender,
      to: [{ email: input.to }],
      subject: input.subject,
      textContent: input.text,
      htmlContent: input.html,
    }),
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new EmailDeliveryError(
      "brevo",
      `Brevo HTTP ${response.status}: ${detail.slice(0, 300)}`
    );
  }

  const data = (await response.json().catch(() => ({}))) as { messageId?: string };
  return { provider: "brevo", messageId: data.messageId };
}

async function sendViaSmtp(
  from: string,
  input: SendEmailInput
): Promise<SendEmailResult> {
  const host = process.env.SMTP_HOST?.trim();
  if (!host) {
    throw new EmailDeliveryError("smtp", "SMTP_HOST non configuré.");
  }

  const port = Number.parseInt(process.env.SMTP_PORT?.trim() || "587", 10);
  const secureEnv = process.env.SMTP_SECURE?.trim().toLowerCase();
  const secure =
    secureEnv === "true" || secureEnv === "1" || (!secureEnv && port === 465);

  const user = process.env.SMTP_USER?.trim() || undefined;
  const pass = process.env.SMTP_PASS?.trim() || undefined;

  try {
    const result = await sendSmtpEmail(
      { host, port, secure, user, pass },
      {
        from,
        to: input.to,
        subject: input.subject,
        text: input.text,
        html: input.html,
      }
    );
    return { provider: "smtp", messageId: result.response };
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    throw new EmailDeliveryError("smtp", msg);
  }
}

export async function sendEmail(input: SendEmailInput): Promise<SendEmailResult> {
  const status = getEmailTransportStatus();
  if (!status.configured || !status.from || status.provider === "none") {
    throw new EmailDeliveryError(
      "none",
      "Aucun fournisseur d'e-mail configuré (SMTP, Brevo ou Resend)."
    );
  }

  switch (status.provider) {
    case "resend":
      return sendViaResend(status.from, input);
    case "brevo":
      return sendViaBrevo(status.from, input);
    case "smtp":
      return sendViaSmtp(status.from, input);
  }
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function buildPasswordResetEmail(params: {
  recipientName?: string | null;
  resetUrl: string;
  expiresInMinutes?: number;
}): { subject: string; text: string; html: string } {
  const expires = params.expiresInMinutes ?? 60;
  const greetingName = params.recipientName?.trim()
    ? `Bonjour ${params.recipientName.trim()},`
    : "Bonjour,";

  const subject = "Réinitialisation de votre mot de passe — ZAPATA Shop";

  const text = [
    greetingName,
    "",
    "Vous avez demandé la réinitialisation du mot de passe de votre compte ZAPATA Shop.",
    `Cliquez sur le lien ci-dessous pour choisir un nouveau mot de passe (valable ${expires} minutes) :`,
    "",
    params.resetUrl,
    "",
    "Si vous n'êtes pas à l'origine de cette demande, vous pouvez ignorer cet e-mail en toute sécurité : votre mot de passe actuel reste inchangé.",
    "",
    "— L'équipe ZAPATA Shop",
  ].join("\n");

  const safeGreeting = escapeHtml(greetingName);
  const safeUrl = escapeHtml(params.resetUrl);

  const html = `<!DOCTYPE html>
<html lang="fr">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(subject)}</title>
  </head>
  <body style="margin:0;padding:0;background-color:#09090B;color:#F5F2EB;font-family:Arial,Helvetica,sans-serif;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#09090B;padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background-color:#131316;border:1px solid #2A251A;border-radius:16px;overflow:hidden;">
            <tr>
              <td style="padding:28px 32px;border-bottom:1px solid #2A251A;text-align:center;">
                <p style="margin:0;font-size:11px;letter-spacing:4px;text-transform:uppercase;color:#D4AF37;font-weight:700;">
                  ZAPATA SHOP · SÉCURITÉ COMPTE
                </p>
                <h1 style="margin:12px 0 0;font-size:24px;line-height:1.25;color:#F5F2EB;font-weight:600;">
                  Réinitialiser votre mot de passe
                </h1>
              </td>
            </tr>
            <tr>
              <td style="padding:32px;font-size:15px;line-height:1.65;color:#D4D0C8;">
                <p style="margin:0 0 16px;">${safeGreeting}</p>
                <p style="margin:0 0 24px;">
                  Nous avons reçu une demande de réinitialisation du mot de passe associé à votre compte <strong style="color:#F5F2EB;">ZAPATA Shop</strong>.
                  Ce lien est strictement personnel et valable <strong style="color:#D4AF37;">${expires} minutes</strong>.
                </p>
                <table role="presentation" cellspacing="0" cellpadding="0" style="margin:0 auto 24px;">
                  <tr>
                    <td align="center" style="border-radius:10px;background-color:#D4AF37;">
                      <a href="${safeUrl}" target="_blank" rel="noopener noreferrer" style="display:inline-block;padding:14px 28px;font-size:14px;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:#09090B;text-decoration:none;">
                        Définir un nouveau mot de passe
                      </a>
                    </td>
                  </tr>
                </table>
                <p style="margin:0 0 12px;font-size:13px;color:#A19C91;">
                  Si le bouton ne fonctionne pas, copiez et collez ce lien dans votre navigateur :
                </p>
                <p style="margin:0 0 24px;padding:12px;background-color:#09090B;border:1px solid #26262A;border-radius:8px;font-size:12px;word-break:break-all;color:#E5C76B;">
                  <a href="${safeUrl}" style="color:#E5C76B;text-decoration:none;">${safeUrl}</a>
                </p>
                <p style="margin:0;font-size:12px;color:#8E8A80;border-top:1px solid #26262A;padding-top:16px;">
                  Si vous n'êtes pas à l'origine de cette demande, ignorez simplement cet e-mail. Votre mot de passe actuel ne sera pas modifié.
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  return { subject, text, html };
}
