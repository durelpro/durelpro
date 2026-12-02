import net from "node:net";
import tls from "node:tls";
import { randomBytes } from "node:crypto";

export interface SmtpConfig {
  host: string;
  port: number;
  secure: boolean;
  user?: string;
  pass?: string;
  timeoutMs?: number;
  ehloHost?: string;
}

export interface SmtpMessage {
  from: string;
  to: string;
  subject: string;
  text: string;
  html: string;
}

interface SmtpResponse {
  code: number;
  lines: string[];
  raw: string;
}

function sanitizeHeaderValue(value: string): string {
  return value.replace(/[\r\n]+/g, " ").trim();
}

export function extractEmailAddress(formatted: string): string {
  const sanitized = sanitizeHeaderValue(formatted);
  const match = sanitized.match(/<([^<>\s]+)>/);
  const address = (match?.[1] ?? sanitized).trim();
  if (!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(address)) {
    throw new Error(`Adresse e-mail SMTP invalide : "${sanitized}"`);
  }
  return address;
}

function encodeRfc2047(value: string): string {
  const clean = sanitizeHeaderValue(value);
  if (/^[\x20-\x7E]*$/.test(clean)) {
    return clean;
  }
  return `=?UTF-8?B?${Buffer.from(clean, "utf8").toString("base64")}?=`;
}

function formatFromHeader(from: string): string {
  const clean = sanitizeHeaderValue(from);
  const match = clean.match(/^(.*)<([^<>\s]+)>$/);
  if (!match) {
    return clean;
  }
  const displayName = match[1]?.trim().replace(/^"|"$/g, "") ?? "";
  const address = match[2]?.trim() ?? "";
  if (!displayName) {
    return `<${address}>`;
  }
  return `${encodeRfc2047(displayName)} <${address}>`;
}

function wrapBase64(input: string): string {
  const b64 = Buffer.from(input, "utf8").toString("base64");
  return b64.replace(/.{1,76}/g, "$&\r\n").replace(/\r\n$/, "");
}

function dotStuff(body: string): string {
  return body
    .replace(/\r?\n/g, "\r\n")
    .replace(/^\./gm, "..");
}

export function buildMimeMessage(message: SmtpMessage): string {
  const boundary = `zpt_${randomBytes(12).toString("hex")}`;
  const fromAddr = extractEmailAddress(message.from);
  const domain = fromAddr.split("@")[1] ?? "zapatashop.cm";
  const messageId = `<${Date.now()}.${randomBytes(8).toString("hex")}@${domain}>`;
  const dateHeader = new Date().toUTCString();

  const headers = [
    `Date: ${dateHeader}`,
    `From: ${formatFromHeader(message.from)}`,
    `To: ${sanitizeHeaderValue(message.to)}`,
    `Subject: ${encodeRfc2047(message.subject)}`,
    `Message-ID: ${messageId}`,
    "MIME-Version: 1.0",
    `Content-Type: multipart/alternative; boundary="${boundary}"`,
  ];

  const parts = [
    `--${boundary}`,
    'Content-Type: text/plain; charset="UTF-8"',
    "Content-Transfer-Encoding: base64",
    "",
    wrapBase64(message.text),
    `--${boundary}`,
    'Content-Type: text/html; charset="UTF-8"',
    "Content-Transfer-Encoding: base64",
    "",
    wrapBase64(message.html),
    `--${boundary}--`,
  ];

  return `${headers.join("\r\n")}\r\n\r\n${parts.join("\r\n")}`;
}

class SmtpConnection {
  private socket: net.Socket | tls.TLSSocket;
  private buffer = "";
  private pendingResolve: ((res: SmtpResponse) => void) | null = null;
  private pendingReject: ((err: Error) => void) | null = null;
  private queuedResponses: SmtpResponse[] = [];
  private closedError: Error | null = null;

  constructor(socket: net.Socket | tls.TLSSocket) {
    this.socket = socket;
    this.attachListeners(socket);
  }

  private attachListeners(socket: net.Socket | tls.TLSSocket): void {
    socket.on("data", (chunk: Buffer) => {
      this.buffer += chunk.toString("utf8");
      this.drainBuffer();
    });
    socket.on("error", (err: Error) => {
      this.fail(err);
    });
    socket.on("timeout", () => {
      const err = new Error("Délai d'attente SMTP dépassé.");
      socket.destroy(err);
      this.fail(err);
    });
    socket.on("close", () => {
      if (this.pendingReject) {
        this.fail(new Error("Connexion SMTP fermée prématurément."));
      }
    });
  }

  private fail(err: Error): void {
    this.closedError = err;
    if (this.pendingReject) {
      const reject = this.pendingReject;
      this.pendingResolve = null;
      this.pendingReject = null;
      reject(err);
    }
  }

  private drainBuffer(): void {
    const lines: string[] = [];
    let cursor = 0;

    while (true) {
      const nlIndex = this.buffer.indexOf("\n", cursor);
      if (nlIndex === -1) break;
      const line = this.buffer.slice(cursor, nlIndex).replace(/\r$/, "");
      cursor = nlIndex + 1;

      if (line.length === 0) continue;
      lines.push(line);

      const match = line.match(/^(\d{3})([ -])(.*)$/);
      if (match && match[2] === " ") {
        const response: SmtpResponse = {
          code: Number.parseInt(match[1] ?? "0", 10),
          lines: [...lines],
          raw: lines.join("\n"),
        };
        lines.length = 0;
        this.buffer = this.buffer.slice(cursor);
        cursor = 0;

        if (this.pendingResolve) {
          const resolve = this.pendingResolve;
          this.pendingResolve = null;
          this.pendingReject = null;
          resolve(response);
        } else {
          this.queuedResponses.push(response);
        }
      }
    }
  }

  readResponse(): Promise<SmtpResponse> {
    const queued = this.queuedResponses.shift();
    if (queued) {
      return Promise.resolve(queued);
    }
    if (this.closedError) {
      return Promise.reject(this.closedError);
    }
    return new Promise<SmtpResponse>((resolve, reject) => {
      this.pendingResolve = resolve;
      this.pendingReject = reject;
    });
  }

  async command(cmd: string, expectedCodes: number[]): Promise<SmtpResponse> {
    this.socket.write(`${cmd}\r\n`);
    const res = await this.readResponse();
    if (!expectedCodes.includes(res.code)) {
      throw new Error(
        `Erreur SMTP (${res.code}) sur "${cmd.split(" ")[0]}": ${res.raw}`
      );
    }
    return res;
  }

  async sendRawData(payload: string): Promise<SmtpResponse> {
    this.socket.write(`${dotStuff(payload)}\r\n.\r\n`);
    const res = await this.readResponse();
    if (res.code !== 250) {
      throw new Error(`Erreur SMTP lors de l'envoi du message (${res.code}): ${res.raw}`);
    }
    return res;
  }

  async upgradeToTls(host: string, timeoutMs: number): Promise<void> {
    const plainSocket = this.socket;
    plainSocket.removeAllListeners("data");
    plainSocket.removeAllListeners("error");
    plainSocket.removeAllListeners("timeout");
    plainSocket.removeAllListeners("close");

    this.buffer = "";
    this.queuedResponses = [];

    const tlsSocket = await new Promise<tls.TLSSocket>((resolve, reject) => {
      const upgraded = tls.connect(
        {
          socket: plainSocket,
          servername: host,
          minVersion: "TLSv1.2",
        },
        () => resolve(upgraded)
      );
      upgraded.once("error", reject);
    });

    tlsSocket.setTimeout(timeoutMs);
    this.socket = tlsSocket;
    this.attachListeners(tlsSocket);
  }

  close(): void {
    try {
      this.socket.end();
      this.socket.destroy();
    } catch {
      // Ignore cleanup errors
    }
  }
}

function connectSocket(config: SmtpConfig): Promise<net.Socket | tls.TLSSocket> {
  const timeoutMs = config.timeoutMs ?? 15_000;
  return new Promise((resolve, reject) => {
    const onError = (err: Error) => {
      reject(err);
    };

    const socket = config.secure
      ? tls.connect(
          {
            host: config.host,
            port: config.port,
            servername: config.host,
            minVersion: "TLSv1.2",
          },
          () => {
            socket.off("error", onError);
            socket.setTimeout(timeoutMs);
            resolve(socket);
          }
        )
      : net.connect({ host: config.host, port: config.port }, () => {
          socket.off("error", onError);
          socket.setTimeout(timeoutMs);
          resolve(socket);
        });

    socket.setTimeout(timeoutMs, () => {
      const err = new Error(
        `Impossible de joindre le serveur SMTP ${config.host}:${config.port} (timeout).`
      );
      socket.destroy(err);
      reject(err);
    });
    socket.once("error", onError);
  });
}

/**
 * Sends an email over SMTP (supports implicit TLS 465, STARTTLS 587/25, AUTH PLAIN & AUTH LOGIN).
 */
export async function sendSmtpEmail(
  config: SmtpConfig,
  message: SmtpMessage
): Promise<{ response: string }> {
  const timeoutMs = config.timeoutMs ?? 15_000;
  const fromAddr = extractEmailAddress(message.from);
  const toAddr = extractEmailAddress(message.to);
  const ehloHost = config.ehloHost ?? "zapatashop.cm";

  const socket = await connectSocket(config);
  const conn = new SmtpConnection(socket);

  try {
    const greeting = await conn.readResponse();
    if (greeting.code !== 220) {
      throw new Error(`Salut SMTP inattendu (${greeting.code}): ${greeting.raw}`);
    }

    let ehlo = await conn.command(`EHLO ${ehloHost}`, [250]);
    const supportsStartTls = ehlo.lines.some((line) =>
      /\bSTARTTLS\b/i.test(line)
    );

    if (!config.secure && supportsStartTls) {
      await conn.command("STARTTLS", [220]);
      await conn.upgradeToTls(config.host, timeoutMs);
      ehlo = await conn.command(`EHLO ${ehloHost}`, [250]);
    }

    if (config.user && config.pass) {
      const authLine = ehlo.lines.find((line) => /\bAUTH\b/i.test(line)) ?? "";
      const supportsPlain = /\bPLAIN\b/i.test(authLine);
      const supportsLogin = /\bLOGIN\b/i.test(authLine);

      if (supportsPlain || !supportsLogin) {
        const creds = Buffer.from(`\u0000${config.user}\u0000${config.pass}`, "utf8").toString(
          "base64"
        );
        await conn.command(`AUTH PLAIN ${creds}`, [235]);
      } else {
        await conn.command("AUTH LOGIN", [334]);
        await conn.command(Buffer.from(config.user, "utf8").toString("base64"), [334]);
        await conn.command(Buffer.from(config.pass, "utf8").toString("base64"), [235]);
      }
    }

    await conn.command(`MAIL FROM:<${fromAddr}>`, [250]);
    await conn.command(`RCPT TO:<${toAddr}>`, [250, 251]);
    await conn.command("DATA", [354]);

    const mime = buildMimeMessage(message);
    const sent = await conn.sendRawData(mime);

    try {
      await conn.command("QUIT", [221]);
    } catch {
      // Message already accepted by server
    }

    return { response: sent.raw };
  } finally {
    conn.close();
  }
}
