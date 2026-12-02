import net from "node:net";
import { afterEach, describe, expect, it } from "vitest";
import {
  buildPasswordResetEmail,
  getEmailTransportStatus,
} from "@/lib/email/mailer";
import {
  buildMimeMessage,
  extractEmailAddress,
  sendSmtpEmail,
} from "@/lib/email/smtp";
import { isAllowedCsrfOrigin } from "@/lib/security/csrf";
import { resolveAppBaseUrl } from "@/lib/url";

const ORIGINAL_ENV = { ...process.env };

afterEach(() => {
  process.env = { ...ORIGINAL_ENV };
});

describe("Canonical public URL & proxy CSRF resolution", () => {
  it("never emits localhost when serving a public forwarded host", () => {
    process.env.NEXT_PUBLIC_APP_URL = "http://localhost:3000";
    delete process.env.VERCEL_PROJECT_PRODUCTION_URL;
    delete process.env.VERCEL_URL;

    const req = {
      url: "http://internal:3000/api/auth/forgot-password",
      headers: new Headers({
        "x-forwarded-proto": "https, http",
        "x-forwarded-host": "zapata-shop.vercel.app, edge-proxy.internal",
      }),
    };

    expect(resolveAppBaseUrl(req)).toBe("https://zapata-shop.vercel.app");
  });

  it("prefers explicit public NEXT_PUBLIC_APP_URL over Vercel preview URLs", () => {
    process.env.NEXT_PUBLIC_APP_URL = "https://zapatashop.cm/";
    process.env.VERCEL_URL = "preview-123.vercel.app";

    expect(resolveAppBaseUrl()).toBe("https://zapatashop.cm");
  });

  it("falls back to VERCEL_PROJECT_PRODUCTION_URL when NEXT_PUBLIC_APP_URL is localhost", () => {
    process.env.NEXT_PUBLIC_APP_URL = "http://localhost:3000";
    process.env.VERCEL_PROJECT_PRODUCTION_URL = "durelpro.vercel.app";

    expect(resolveAppBaseUrl()).toBe("https://durelpro.vercel.app");
  });

  it("handles comma-separated x-forwarded-host in CSRF origin checks", () => {
    const req = {
      method: "POST",
      url: "https://durelpro.vercel.app/api/auth/forgot-password",
      headers: new Headers({
        "x-forwarded-host": "durelpro.vercel.app, internal-hop",
        origin: "https://durelpro.vercel.app",
      }),
    };
    expect(isAllowedCsrfOrigin(req)).toBe(true);
  });
});

describe("Email transport detection & password reset template", () => {
  function clearEmailEnv() {
    delete process.env.EMAIL_PROVIDER;
    delete process.env.EMAIL_FROM;
    delete process.env.RESEND_API_KEY;
    delete process.env.BREVO_API_KEY;
    delete process.env.SMTP_HOST;
    delete process.env.SMTP_PORT;
    delete process.env.SMTP_SECURE;
    delete process.env.SMTP_USER;
    delete process.env.SMTP_PASS;
  }

  it("reports unconfigured when no provider env vars are present", () => {
    clearEmailEnv();
    expect(getEmailTransportStatus()).toEqual({
      configured: false,
      provider: "none",
      from: null,
    });
  });

  it("detects SMTP and derives sender from SMTP_USER when EMAIL_FROM is omitted", () => {
    clearEmailEnv();
    process.env.SMTP_HOST = "smtp.gmail.com";
    process.env.SMTP_USER = "boutique@gmail.com";
    process.env.SMTP_PASS = "app-password-16ch";

    expect(getEmailTransportStatus()).toEqual({
      configured: true,
      provider: "smtp",
      from: "ZAPATA Shop <boutique@gmail.com>",
    });
  });

  it("requires EMAIL_FROM for Brevo and respects EMAIL_PROVIDER override", () => {
    clearEmailEnv();
    process.env.BREVO_API_KEY = "brevo-test-key";
    expect(getEmailTransportStatus().configured).toBe(false);

    process.env.EMAIL_FROM = "ZAPATA Shop <contact@zapatashop.cm>";
    expect(getEmailTransportStatus()).toEqual({
      configured: true,
      provider: "brevo",
      from: "ZAPATA Shop <contact@zapatashop.cm>",
    });

    process.env.SMTP_HOST = "smtp.gmail.com";
    process.env.EMAIL_PROVIDER = "smtp";
    expect(getEmailTransportStatus().provider).toBe("smtp");
  });

  it("builds safe escaped HTML and plain text reset emails", () => {
    const mail = buildPasswordResetEmail({
      recipientName: "Durel <Admin>",
      resetUrl: "https://zapatashop.cm/reinitialiser-mot-de-passe?token=abc123",
      expiresInMinutes: 60,
    });

    expect(mail.subject).toContain("ZAPATA Shop");
    expect(mail.text).toContain("https://zapatashop.cm/reinitialiser-mot-de-passe?token=abc123");
    expect(mail.html).toContain("Durel &lt;Admin&gt;");
    expect(mail.html).not.toContain("Durel <Admin>");
    expect(mail.html).toContain("https://zapatashop.cm/reinitialiser-mot-de-passe?token=abc123");
  });
});

describe("Native SMTP client", () => {
  it("extracts email addresses and builds UTF-8 multipart MIME messages", () => {
    expect(extractEmailAddress("ZAPATA Shop <no-reply@zapatashop.cm>")).toBe(
      "no-reply@zapatashop.cm"
    );
    expect(() => extractEmailAddress("not-an-email")).toThrow();

    const mime = buildMimeMessage({
      from: "ZAPATA Shop <no-reply@zapatashop.cm>",
      to: "client@example.com",
      subject: "Réinitialisation de votre mot de passe",
      text: "Lien : https://zapatashop.cm/reinitialiser-mot-de-passe?token=test",
      html: "<p>Réinitialisation</p>",
    });

    expect(mime).toContain("Subject: =?UTF-8?B?");
    expect(mime).toContain("multipart/alternative");
    expect(mime).toContain('Content-Type: text/html; charset="UTF-8"');
  });

  it("completes an authenticated SMTP transaction against a local TCP server", async () => {
    const receivedCommands: string[] = [];
    let receivedData = "";

    const server = net.createServer((socket) => {
      let inData = false;
      let buf = "";
      socket.write("220 mock.smtp.local ESMTP Ready\r\n");

      socket.on("data", (chunk) => {
        buf += chunk.toString("utf8");

        if (inData) {
          const endIdx = buf.indexOf("\r\n.\r\n");
          if (endIdx !== -1) {
            receivedData = buf.slice(0, endIdx);
            buf = buf.slice(endIdx + 5);
            inData = false;
            socket.write("250 2.0.0 Message accepted for delivery\r\n");
          }
          return;
        }

        while (buf.includes("\r\n")) {
          const idx = buf.indexOf("\r\n");
          const line = buf.slice(0, idx);
          buf = buf.slice(idx + 2);
          receivedCommands.push(line);

          if (line.startsWith("EHLO")) {
            socket.write("250-mock.smtp.local\r\n250 AUTH PLAIN LOGIN\r\n");
          } else if (line.startsWith("AUTH PLAIN")) {
            socket.write("235 2.7.0 Authentication successful\r\n");
          } else if (line.startsWith("MAIL FROM:")) {
            socket.write("250 OK\r\n");
          } else if (line.startsWith("RCPT TO:")) {
            socket.write("250 OK\r\n");
          } else if (line === "DATA") {
            inData = true;
            socket.write("354 End data with <CR><LF>.<CR><LF>\r\n");
            break;
          } else if (line === "QUIT") {
            socket.write("221 Bye\r\n");
            socket.end();
          }
        }
      });
    });

    await new Promise<void>((resolve) => {
      server.listen(0, "127.0.0.1", () => resolve());
    });

    const address = server.address();
    if (!address || typeof address === "string") {
      throw new Error("Mock SMTP server failed to bind port");
    }

    try {
      const result = await sendSmtpEmail(
        {
          host: "127.0.0.1",
          port: address.port,
          secure: false,
          user: "boutique@gmail.com",
          pass: "secret-pass",
          timeoutMs: 5000,
        },
        {
          from: "ZAPATA Shop <boutique@gmail.com>",
          to: "client@example.com",
          subject: "Réinitialisation mot de passe",
          text: ".Line starting with dot\nHello ZAPATA",
          html: "<p>Hello ZAPATA</p>",
        }
      );

      expect(result.response).toContain("250");
      expect(receivedCommands.some((c) => c.startsWith("AUTH PLAIN "))).toBe(true);
      expect(receivedCommands).toContain("MAIL FROM:<boutique@gmail.com>");
      expect(receivedCommands).toContain("RCPT TO:<client@example.com>");
      expect(receivedData).toContain("To: client@example.com");
      expect(receivedData).toContain("MIME-Version: 1.0");
    } finally {
      await new Promise<void>((resolve) => server.close(() => resolve()));
    }
  });
});
