function firstHeaderValue(value: string | null): string | null {
  if (!value) return null;
  const first = value.split(",")[0]?.trim();
  return first ? first : null;
}

function isLocalhostUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return (
      parsed.hostname === "localhost" ||
      parsed.hostname === "127.0.0.1" ||
      parsed.hostname === "::1" ||
      parsed.hostname === "[::1]"
    );
  } catch {
    return false;
  }
}

function normalizeUrl(raw: string): string {
  const trimmed = raw.trim().replace(/\/+$/, "");
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

/**
 * Resolves the public canonical base URL of ZAPATA Shop for emails, SEO, and callbacks.
 * Never accidentally emits a `localhost` link when serving a public online request.
 */
export function resolveAppBaseUrl(request?: {
  headers: Headers;
  url: string;
}): string {
  const configuredRaw = process.env.NEXT_PUBLIC_APP_URL?.trim();
  const configured = configuredRaw ? normalizeUrl(configuredRaw) : null;

  if (configured && !isLocalhostUrl(configured)) {
    return configured;
  }

  const vercelProd = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercelProd) {
    return normalizeUrl(vercelProd);
  }

  if (request) {
    const forwardedHost = firstHeaderValue(
      request.headers.get("x-forwarded-host")
    );
    const host = forwardedHost ?? firstHeaderValue(request.headers.get("host"));
    if (host) {
      const forwardedProto = firstHeaderValue(
        request.headers.get("x-forwarded-proto")
      );
      const isLocalHost =
        host.startsWith("localhost") ||
        host.startsWith("127.0.0.1") ||
        host.startsWith("[::1]");
      const proto = forwardedProto ?? (isLocalHost ? "http" : "https");
      return `${proto}://${host}`.replace(/\/+$/, "");
    }

    try {
      const parsed = new URL(request.url);
      if (parsed.origin && parsed.origin !== "null") {
        return parsed.origin.replace(/\/+$/, "");
      }
    } catch {
      // Fall through to env defaults
    }
  }

  const vercelPreview = process.env.VERCEL_URL?.trim();
  if (vercelPreview) {
    return normalizeUrl(vercelPreview);
  }

  return configured ?? "http://localhost:3000";
}
