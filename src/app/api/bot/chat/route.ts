import { NextResponse } from "next/server";
import { resolveCartIdentity } from "@/lib/cart-cookie";
import { botChatSchema } from "@/lib/validation/phase6";
import { handleZapataBotMessage } from "@/services/zapata-bot";

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    const parsed = botChatSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Message invalide." },
        { status: 400 }
      );
    }

    const { identity } = await resolveCartIdentity(false);
    const result = await handleZapataBotMessage({
      message: parsed.data.message,
      userId: identity.userId,
      guestSessionId: identity.sessionId,
      conversationId: parsed.data.conversationId,
      currentPath: parsed.data.currentPath,
      productSlug: parsed.data.productSlug,
    });

    return NextResponse.json(result, { status: 200 });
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
