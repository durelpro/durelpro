import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { toggleWishlistSchema } from "@/lib/validation/phase4";
import { listUserWishlist, toggleUserWishlist } from "@/services/wishlist";

export async function GET() {
  const ctx = await requireAuth();
  if (!ctx) {
    return NextResponse.json(
      { error: "Connexion requise pour consulter vos favoris." },
      { status: 401 }
    );
  }

  try {
    const items = await listUserWishlist(ctx.userId);
    return NextResponse.json({ items }, { status: 200 });
  } catch (error) {
    console.error("GET /api/wishlist error:", error);
    return NextResponse.json(
      { error: "Impossible de charger vos favoris." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const ctx = await requireAuth();
  if (!ctx) {
    return NextResponse.json(
      { error: "Connectez-vous pour enregistrer vos favoris." },
      { status: 401 }
    );
  }

  try {
    const body: unknown = await request.json();
    const parsed = toggleWishlistSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Identifiant produit invalide." },
        { status: 400 }
      );
    }

    const result = await toggleUserWishlist(ctx.userId, parsed.data.productId);
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    console.error("POST /api/wishlist error:", error);
    return NextResponse.json(
      { error: "Impossible de mettre à jour vos favoris." },
      { status: 500 }
    );
  }
}
