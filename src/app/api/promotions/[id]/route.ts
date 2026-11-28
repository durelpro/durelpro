import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { requirePermission } from "@/lib/auth";

const patchPromoSchema = z.object({
  isActive: z.boolean().optional(),
  name: z.string().trim().min(2).max(120).optional(),
  maxUses: z.number().int().positive().nullable().optional(),
  endsAt: z.coerce.date().nullable().optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const perm = await requirePermission("promotions:manage");
  if (!perm.ok) {
    return NextResponse.json({ error: perm.error }, { status: perm.status });
  }

  try {
    const { id } = await context.params;
    const body: unknown = await request.json();
    const parsed = patchPromoSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Paramètres invalides." },
        { status: 400 }
      );
    }

    const updated = await prisma.promotion.update({
      where: { id },
      data: parsed.data,
    });

    await prisma.auditLog.create({
      data: {
        actorId: perm.context.userId,
        action: "PROMOTION_UPDATED",
        entity: "Promotion",
        entityId: updated.id,
        metadata: parsed.data,
      },
    });

    return NextResponse.json({ promotion: updated }, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: "Promotion introuvable ou mise à jour impossible." },
      { status: 404 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const perm = await requirePermission("promotions:manage");
  if (!perm.ok) {
    return NextResponse.json({ error: perm.error }, { status: perm.status });
  }

  try {
    const { id } = await context.params;
    await prisma.promotion.delete({ where: { id } });
    await prisma.auditLog.create({
      data: {
        actorId: perm.context.userId,
        action: "PROMOTION_DELETED",
        entity: "Promotion",
        entityId: id,
      },
    });
    return NextResponse.json({ deleted: true }, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: "Promotion introuvable." },
      { status: 404 }
    );
  }
}
