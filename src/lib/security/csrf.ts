const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

/**
 * Verifies same-origin for browser state-changing API requests (defense-in-depth CSRF guard).
 * Allows server-to-server requests without an Origin header (e.g., signed webhooks or curl).
 */
export function isAllowedCsrfOrigin(request: {
  method: string;
  headers: Headers;
  url: string;
}): boolean {
  if (SAFE_METHODS.has(request.method.toUpperCase())) {
    return true;
  }

  const origin = request.headers.get("origin");
  if (!origin) {
    return true;
  }

  const host =
    request.headers.get("x-forwarded-host") ??
    request.headers.get("host") ??
    new URL(request.url).host;

  try {
    const parsedOrigin = new URL(origin);
    return parsedOrigin.host.toLowerCase() === host.toLowerCase();
  } catch {
    return false;
  }
}
