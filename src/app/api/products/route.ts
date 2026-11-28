import { NextResponse } from "next/server";
import { ProductStatus } from "@prisma/client";
import { requirePermission } from "@/lib/auth";
import { createProductSchema } from "@/lib/validation/catalog";
import { createProductWithVariants, listProducts } from "@/services/catalog";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const categorySlug = searchParams.get("categorie") ?? undefined;
    const search = searchParams.get("q") ?? undefined;
    const statusParam = searchParams.get("status");
    const wantsNonActive =
      statusParam === "ALL" ||
      statusParam === ProductStatus.DRAFT ||
      statusParam === ProductStatus.ARCHIVED;

    let status: ProductStatus | "ALL" = ProductStatus.ACTIVE;
    if (wantsNonActive) {
      const perm = await requirePermission("admin:access");
      if (!perm.ok) {
        return NextResponse.json({ error: perm.error }, { status: perm.status });
      }
      status =
        statusParam === "ALL"
          ? "ALL"
          : (statusParam as ProductStatus);
    }

    const products = await listProducts({ categorySlug, search, status });
    return NextResponse.json({ products }, { status: 200 });
  } catch (error) {
    console.error("GET /api/products error:", error);
    return NextResponse.json(
      { error: "Impossible de récupérer les produits." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const perm = await requirePermission("catalog:write");
  if (!perm.ok) {
    return NextResponse.json({ error: perm.error }, { status: perm.status });
  }

  try {
    const body: unknown = await request.json();
    const parsed = createProductSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Données produit invalides.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const product = await createProductWithVariants(
      parsed.data,
      perm.context.userId
    );
    return NextResponse.json({ product }, { status: 201 });
  } catch (error) {
    console.error("POST /api/products error:", error);
    return NextResponse.json(
      { error: "Impossible de créer le produit (slug ou SKU peut-être déjà existant)." },
      { status: 409 }
    );
  }
}
