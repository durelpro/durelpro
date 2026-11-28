import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { prisma } from "@/lib/db/prisma";
import { loginSchema } from "@/lib/validation/auth";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { authEdgeConfig } from "./edge.config";
import { verifyPassword } from "./password";
import { hasPermission, isAppRoleCode, type AppRoleCode, type Permission } from "./rbac";

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authEdgeConfig,
  providers: [
    Credentials({
      name: "Identifiants ZAPATA",
      credentials: {
        email: { label: "E-mail", type: "email" },
        password: { label: "Mot de passe", type: "password" },
      },
      async authorize(credentials) {
        const parsed = loginSchema.safeParse(credentials);
        if (!parsed.success) {
          return null;
        }

        const rl = checkRateLimit({
          key: `login:${parsed.data.email}`,
          limit: 10,
          windowMs: 15 * 60 * 1000,
        });
        if (!rl.allowed) {
          return null;
        }

        const user = await prisma.user.findUnique({
          where: { email: parsed.data.email },
          include: { role: true },
        });

        if (!user || !user.isActive || !user.passwordHash) {
          return null;
        }

        const isValid = await verifyPassword(
          parsed.data.password,
          user.passwordHash
        );
        if (!isValid) {
          return null;
        }

        const roleCode: AppRoleCode = isAppRoleCode(user.role.code)
          ? user.role.code
          : "CUSTOMER";

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          image: user.image,
          role: roleCode,
        };
      },
    }),
  ],
});

export interface AuthenticatedContext {
  userId: string;
  email: string;
  role: AppRoleCode;
}

export async function requireAuth(): Promise<AuthenticatedContext | null> {
  const session = await auth();
  if (!session?.user?.id || !session.user.email) {
    return null;
  }
  return {
    userId: session.user.id,
    email: session.user.email,
    role: session.user.role,
  };
}

export async function requirePermission(
  permission: Permission
): Promise<
  | { ok: true; context: AuthenticatedContext }
  | { ok: false; status: 401 | 403; error: string }
> {
  const ctx = await requireAuth();
  if (!ctx) {
    return { ok: false, status: 401, error: "Authentification requise." };
  }
  if (!hasPermission(ctx.role, permission)) {
    return {
      ok: false,
      status: 403,
      error: "Permissions insuffisantes pour cette opération.",
    };
  }
  return { ok: true, context: ctx };
}
