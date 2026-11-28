import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { auth } from "@/lib/auth";
import { mergeGuestCartIntoUserCart, type CartIdentity } from "@/services/cart";

export const CART_COOKIE_NAME = "zapata_cart_sid";

export async function resolveCartIdentity(createGuestIfMissing = false): Promise<{
  identity: CartIdentity;
  newGuestSessionId?: string;
}> {
  const cookieStore = await cookies();
  const existingSid = cookieStore.get(CART_COOKIE_NAME)?.value;
  const session = await auth();

  if (session?.user?.id) {
    if (existingSid && existingSid.length >= 16) {
      await mergeGuestCartIntoUserCart(existingSid, session.user.id).catch(
        () => undefined
      );
    }
    return { identity: { userId: session.user.id } };
  }

  if (existingSid && existingSid.length >= 16) {
    return { identity: { sessionId: existingSid } };
  }

  if (createGuestIfMissing) {
    const newGuestSessionId = randomBytes(24).toString("hex");
    return {
      identity: { sessionId: newGuestSessionId },
      newGuestSessionId,
    };
  }

  return { identity: {} };
}

export function attachGuestCartCookie(
  headers: Headers,
  sessionId: string | undefined
): void {
  if (!sessionId) return;
  const secureFlag = process.env.NODE_ENV === "production" ? "; Secure" : "";
  headers.append(
    "Set-Cookie",
    `${CART_COOKIE_NAME}=${sessionId}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${60 * 60 * 24 * 30}${secureFlag}`
  );
}
