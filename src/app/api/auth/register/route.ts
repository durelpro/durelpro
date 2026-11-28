import { NextResponse } from "next/server";
import { RoleCode } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { hashPassword } from "@/lib/auth/password";
import { registerSchema } from "@/lib/validation/auth";
import { ROLE_DEFINITIONS } from "@/lib/auth/rbac";

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    const parsed = registerSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Données d'inscription invalides.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { name, email, phone, password } = parsed.data;

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { error: "Un compte existe déjà avec cette adresse e-mail." },
        { status: 409 }
      );
    }

    const customerRole = await prisma.role.upsert({
      where: { code: RoleCode.CUSTOMER },
      update: {},
      create: {
        code: RoleCode.CUSTOMER,
        name: ROLE_DEFINITIONS.CUSTOMER.labelFr,
        description: ROLE_DEFINITIONS.CUSTOMER.descriptionFr,
        permissions: [...ROLE_DEFINITIONS.CUSTOMER.permissions],
      },
    });

    const passwordHash = await hashPassword(password);

    const user = await prisma.$transaction(async (tx) => {
      const created = await tx.user.create({
        data: {
          name,
          email,
          phone: phone || null,
          passwordHash,
          roleId: customerRole.id,
          loyaltyAccount: {
            create: {
              pointsBalance: 0,
              lifetimePoints: 0,
              tier: "BRONZE",
            },
          },
        },
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          role: { select: { code: true, name: true } },
          createdAt: true,
        },
      });

      await tx.auditLog.create({
        data: {
          actorId: created.id,
          action: "USER_REGISTERED",
          entity: "User",
          entityId: created.id,
          metadata: { role: "CUSTOMER" },
        },
      });

      return created;
    });

    return NextResponse.json({ user }, { status: 201 });
  } catch (error) {
    console.error("POST /api/auth/register error:", error);
    return NextResponse.json(
      { error: "Impossible de créer le compte pour le moment." },
      { status: 500 }
    );
  }
}
