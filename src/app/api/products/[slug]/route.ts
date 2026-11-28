import { NextResponse } from "next/server";
import { ProductStatus } from "@prisma/client";
import { requirePermission } from "@/lib/auth";
import { getProductBySlug } from "@/services/catalog";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const product = await getProductBySlug(slug);
    if (!product) {
      return NextResponse.json(
        { error: "Produit introuvable." },
        { status: 404 }
      );
    }

    if (product.status !== ProductStatus.ACTIVE) {
      const perm = await requirePermission("admin:access");
      if (!perm.ok) {
        return NextResponse.json(
          { error: "Produit introuvable." },
          { status: 404 }
        );
      }
    }

    return NextResponse.json({ product }, { status: 200 });
  } catch (error) {
    console.error("GET /api/products/[slug] error:", error);
    return NextResponse.json(
      { error: "Erreur lors de la récupération du produit." },
      { status: 500 }
    );
  }
}
