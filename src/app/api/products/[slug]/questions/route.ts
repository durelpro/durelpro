import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { requireAuth, requirePermission } from "@/lib/auth";
import {
  answerQuestionSchema,
  createQuestionSchema,
} from "@/lib/validation/phase4";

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

    const questions = await prisma.productQuestion.findMany({
      where: { productId: product.id, isPublished: true },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(
      {
        questions: questions.map((q) => ({
          id: q.id,
          authorName: q.authorName,
          question: q.question,
          answer: q.answer,
          answeredAt: q.answeredAt ? q.answeredAt.toISOString() : null,
          createdAt: q.createdAt.toISOString(),
        })),
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("GET /api/products/[slug]/questions error:", error);
    return NextResponse.json(
      { error: "Impossible de charger les questions." },
      { status: 500 }
    );
  }
}

export async function POST(
  request: Request,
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

    const body: unknown = await request.json();
    const parsed = createQuestionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Question invalide.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const ctx = await requireAuth();
    let authorName = parsed.data.authorName?.trim();
    if (!authorName && ctx) {
      const user = await prisma.user.findUnique({
        where: { id: ctx.userId },
        select: { name: true, email: true },
      });
      authorName = user?.name ?? user?.email.split("@")[0] ?? "Client ZAPATA";
    }
    if (!authorName) {
      return NextResponse.json(
        { error: "Veuillez indiquer votre nom ou vous connecter." },
        { status: 400 }
      );
    }

    const created = await prisma.productQuestion.create({
      data: {
        productId: product.id,
        userId: ctx?.userId ?? null,
        authorName,
        question: parsed.data.question,
      },
    });

    return NextResponse.json(
      {
        question: {
          id: created.id,
          authorName: created.authorName,
          question: created.question,
          answer: created.answer,
          answeredAt: null,
          createdAt: created.createdAt.toISOString(),
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/products/[slug]/questions error:", error);
    return NextResponse.json(
      { error: "Impossible d'enregistrer votre question." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  const perm = await requirePermission("admin:access");
  if (!perm.ok) {
    return NextResponse.json({ error: perm.error }, { status: perm.status });
  }

  try {
    const body: unknown = await request.json();
    const parsed = answerQuestionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Réponse invalide." },
        { status: 400 }
      );
    }

    const updated = await prisma.productQuestion.update({
      where: { id: parsed.data.questionId },
      data: {
        answer: parsed.data.answer,
        answeredAt: new Date(),
      },
    });

    return NextResponse.json({ question: updated }, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: "Question introuvable." },
      { status: 404 }
    );
  }
}
