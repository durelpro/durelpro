import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import type { AuthenticatedContext } from "@/lib/auth";
import { hasPermission } from "@/lib/auth/rbac";

export const GUEST_ORDERS_COOKIE_NAME = "zapata_guest_orders";
const MAX_GUEST_ORDERS_IN_COOKIE = 15;

function getSigningSecret(): string {
  const secret =
    process.env.AUTH_SECRET ||
    process.env.NEXTAUTH_SECRET ||
    (process.env.NODE_ENV !== "production" ? "zapata-dev-order-signing-key" : "");
  if (!secret) {
    throw new Error("AUTH_SECRET is required to sign guest order access cookies.");
  }
  return secret;
}

function signPayload(payloadB64: string): string {
  return createHmac("sha256", getSigningSecret())
    .update(payloadB64)
    .digest("base64url");
}

export function encodeSignedGuestOrders(orderNumbers: string[]): string {
  const unique = [...new Set(orderNumbers.map((o) => o.trim().toUpperCase()))].slice(
    -MAX_GUEST_ORDERS_IN_COOKIE
  );
  const payloadB64 = Buffer.from(JSON.stringify(unique), "utf8").toString(
    "base64url"
  );
  const sig = signPayload(payloadB64);
  return `${payloadB64}.${sig}`;
}

export function decodeSignedGuestOrders(
  cookieValue: string | undefined
): string[] {
  if (!cookieValue) return [];
  const parts = cookieValue.split(".");
  if (parts.length !== 2) return [];
  const [payloadB64, providedSig] = parts;
  if (!payloadB64 || !providedSig) return [];

  try {
    const expectedSig = signPayload(payloadB64);
    const a = Buffer.from(providedSig, "utf8");
    const b = Buffer.from(expectedSig, "utf8");
    if (a.length !== b.length || !timingSafeEqual(a, b)) {
      return [];
    }
    const parsed: unknown = JSON.parse(
      Buffer.from(payloadB64, "base64url").toString("utf8")
    );
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((x): x is string => typeof x === "string");
  } catch {
    return [];
  }
}

export async function attachGuestOrderAccessCookie(
  headers: Headers,
  orderNumber: string
): Promise<void> {
  const cookieStore = await cookies();
  const existing = decodeSignedGuestOrders(
    cookieStore.get(GUEST_ORDERS_COOKIE_NAME)?.value
  );
  const token = encodeSignedGuestOrders([...existing, orderNumber]);
  const secureFlag = process.env.NODE_ENV === "production" ? "; Secure" : "";
  headers.append(
    "Set-Cookie",
    `${GUEST_ORDERS_COOKIE_NAME}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${
      60 * 60 * 24 * 30
    }${secureFlag}`
  );
}

export async function canAccessOrder(params: {
  order: { orderNumber: string; userId: string | null };
  authCtx: AuthenticatedContext | null;
  mode: "read" | "cancel";
}): Promise<boolean> {
  const { order, authCtx, mode } = params;

  if (authCtx) {
    const requiredStaffPerm = mode === "cancel" ? "orders:manage" : "orders:read_all";
    if (hasPermission(authCtx.role, requiredStaffPerm)) {
      return true;
    }
    if (order.userId && authCtx.userId === order.userId) {
      return true;
    }
  }

  // For guest orders (userId === null), require valid cryptographically signed guest cookie
  if (!order.userId) {
    const cookieStore = await cookies();
    const allowedNumbers = decodeSignedGuestOrders(
      cookieStore.get(GUEST_ORDERS_COOKIE_NAME)?.value
    );
    return allowedNumbers.includes(order.orderNumber.toUpperCase());
  }

  return false;
}
