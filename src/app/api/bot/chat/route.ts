import { NextResponse } from "next/server";
import {
  attachGuestCartCookie,
  resolveCartIdentity,
} from "@/lib/cart-cookie";
import { botChatSchema } from "@/lib/validation/phase6";
import {
  buildRateLimitHeaders,
  checkRateLimit,
  getClientIp,
} from "@/lib/security/rate-limit";
import { handleZapataBotMessage } from "@/services/zapata-bot";

export async function POST(request: Request) {
  const rl = checkRateLimit({
    key: `bot:${getClientIp(request)}`,
    limit: 30,
    windowMs: 5 * 60 * 1000,
  });
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Trop de messages envoyés au Bot ZAPATA. Réessayez dans un instant." },
      { status: 429, headers: buildRateLimitHeaders(rl) }
    );
  }

  try {
    const body: unknown = await request.json();
    const parsed = botChatSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Message invalide." },
        { status: 400 }
      );
    }

    const { identity, newGuestSessionId } = await resolveCartIdentity(true);
    const result = await handleZapataBotMessage({
      message: parsed.data.message,
      userId: identity.userId,
      guestSessionId: identity.sessionId,
      conversationId: parsed.data.conversationId,
      currentPath: parsed.data.currentPath,
      productSlug: parsed.data.productSlug,
    });

    const response = NextResponse.json(result, { status: 200 });
    attachGuestCartCookie(response.headers, newGuestSessionId);
    return response;
  } catch (error) {
    console.error("POST /api/bot/chat error:", error);
    return NextResponse.json(
      {
        error:
          "L'assistant ZAPATA rencontre une erreur temporaire. Vous pouvez réessayer ou nous écrire depuis /contact.",
      },
      { status: 500 }
    );
  }
}
