import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { requireAuth } from "@/lib/auth";
import {
  buildRateLimitHeaders,
  checkRateLimit,
  getClientIp,
} from "@/lib/security/rate-limit";
import { createReviewSchema } from "@/lib/validation/phase4";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const product = await prisma.product.findUnique({
      where: { slug },
      select: { id: true },
    });
    if (!product) {
      return NextResponse.json({ error: "Produit introuvable." }, { status: 404 });
    }

    const reviews = await prisma.review.findMany({
      where: { productId: product.id, isPublished: true },
      orderBy: { createdAt: "desc" },
      include: { user: { select: { name: true, email: true } } },
    });

    return NextResponse.json(
      {
        reviews: reviews.map((r) => ({
          id: r.id,
          authorName: r.user.name ?? r.user.email.split("@")[0] ?? "Client ZAPATA",
          rating: r.rating,
          title: r.title,
          comment: r.comment,
          isVerifiedPurchase: r.isVerifiedPurchase,
          createdAt: r.createdAt.toISOString(),
        })),
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("GET /api/products/[slug]/reviews error:", error);
    return NextResponse.json(
      { error: "Impossible de charger les avis." },
      { status: 500 }
    );
  }
}

export async function POST(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const rl = checkRateLimit({
    key: `review:${getClientIp(request)}`,
    limit: 10,
    windowMs: 10 * 60 * 1000,
  });
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Trop d'avis soumis en peu de temps. Réessayez plus tard." },
      { status: 429, headers: buildRateLimitHeaders(rl) }
    );
  }

  const ctx = await requireAuth();
  if (!ctx) {
    return NextResponse.json(
      { error: "Connectez-vous pour publier un avis vérifié." },
      { status: 401 }
    );
  }

  try {
    const { slug } = await context.params;
    const product = await prisma.product.findUnique({
      where: { slug },
      select: { id: true },
    });
    if (!product) {
      return NextResponse.json({ error: "Produit introuvable." }, { status: 404 });
    }

    const body: unknown = await request.json();
    const parsed = createReviewSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Avis invalide.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const hasDeliveredOrder = await prisma.orderItem.findFirst({
      where: {
        variant: { productId: product.id },
        order: { userId: ctx.userId, status: "DELIVERED" },
      },
      select: { id: true },
    });

    const review = await prisma.review.upsert({
      where: {
        userId_productId: { userId: ctx.userId, productId: product.id },
      },
      update: {
        rating: parsed.data.rating,
        title: parsed.data.title ?? null,
        comment: parsed.data.comment,
        isVerifiedPurchase: Boolean(hasDeliveredOrder),
      },
      create: {
        userId: ctx.userId,
        productId: product.id,
        rating: parsed.data.rating,
        title: parsed.data.title ?? null,
        comment: parsed.data.comment,
        isVerifiedPurchase: Boolean(hasDeliveredOrder),
      },
      include: { user: { select: { name: true, email: true } } },
    });

    return NextResponse.json(
      {
        review: {
          id: review.id,
          authorName:
            review.user.name ?? review.user.email.split("@")[0] ?? "Client ZAPATA",
          rating: review.rating,
          title: review.title,
          comment: review.comment,
          isVerifiedPurchase: review.isVerifiedPurchase,
          createdAt: review.createdAt.toISOString(),
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/products/[slug]/reviews error:", error);
    return NextResponse.json(
      { error: "Impossible d'enregistrer votre avis." },
      { status: 500 }
    );
  }
}
