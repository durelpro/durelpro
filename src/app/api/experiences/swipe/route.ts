import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db/prisma";
import { swipeActionSchema } from "@/lib/validation/phase9";
import { getStyleSwipeRecommendations } from "@/services/styling";

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    const parsed = swipeActionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Action swipe invalide." },
        { status: 400 }
      );
    }

    const { productId, decision, likedProductIds, passedProductIds, saveToWishlist } =
      parsed.data;

    let savedToWishlist = false;
    if (decision === "LIKE" && saveToWishlist) {
      const session = await auth();
      if (session?.user?.id) {
        await prisma.wishlist.upsert({
          where: {
            userId_productId: {
              userId: session.user.id,
              productId,
            },
          },
          update: {},
          create: {
            userId: session.user.id,
            productId,
          },
        });
        savedToWishlist = true;
      }
    }

    const nextLiked =
      decision === "LIKE"
        ? [...new Set([...likedProductIds, productId])]
        : likedProductIds;
    const nextPassed =
      decision === "PASS"
        ? [...new Set([...passedProductIds, productId])]
        : passedProductIds;

    const recs = await getStyleSwipeRecommendations(nextLiked, nextPassed);

    return NextResponse.json(
      {
        savedToWishlist,
        likedCount: nextLiked.length,
        ...recs,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("POST /api/experiences/swipe error:", error);
    return NextResponse.json(
      { error: "Impossible d'actualiser vos préférences de style." },
      { status: 500 }
    );
  }
}
