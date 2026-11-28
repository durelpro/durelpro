/**
 * Strictly validates an internal post-login redirect path to eliminate Open Redirects.
 * Allows only relative same-origin paths starting with a single "/".
 */
export function sanitizeSafeRedirectPath(
  raw: string | null | undefined,
  fallback = "/compte"
): string {
  if (!raw) return fallback;
  const trimmed = raw.trim();
  if (
    !trimmed.startsWith("/") ||
    trimmed.startsWith("//") ||
    trimmed.startsWith("/\\") ||
    trimmed.includes("\\") ||
    trimmed.includes("\r") ||
    trimmed.includes("\n")
  ) {
    return fallback;
  }
  return trimmed;
}
