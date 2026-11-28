import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/auth";
import { createCategorySchema } from "@/lib/validation/catalog";
import { createCategory, listCategories } from "@/services/catalog";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const includeInactive = searchParams.get("all") === "true";

    if (includeInactive) {
      const perm = await requirePermission("admin:access");
      if (!perm.ok) {
        return NextResponse.json({ error: perm.error }, { status: perm.status });
      }
      const categories = await listCategories(false);
      return NextResponse.json({ categories }, { status: 200 });
    }

    const categories = await listCategories(true);
    return NextResponse.json({ categories }, { status: 200 });
  } catch (error) {
    console.error("GET /api/categories error:", error);
    return NextResponse.json(
      { error: "Impossible de récupérer les catégories." },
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
    const parsed = createCategorySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Données de catégorie invalides.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const category = await createCategory(parsed.data, perm.context.userId);
    return NextResponse.json({ category }, { status: 201 });
  } catch (error) {
    console.error("POST /api/categories error:", error);
    return NextResponse.json(
      { error: "Impossible de créer la catégorie (slug peut-être déjà utilisé)." },
      { status: 409 }
    );
  }
}
