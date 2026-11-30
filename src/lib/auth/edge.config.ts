import type { NextAuthConfig } from "next-auth";
import {
  canAccessAdmin,
  canAccessCourierPortal,
  isAppRoleCode,
  type AppRoleCode,
} from "./rbac";

/**
 * Edge-safe Auth.js configuration (no Node/Prisma imports).
 * Shared between Next.js Middleware and the full server Auth.js instance.
 */
export const authEdgeConfig: NextAuthConfig = {
  trustHost: true,
  session: {
    strategy: "jwt",
    maxAge: 60 * 60 * 24 * 7, // 7 days
  },
  pages: {
    signIn: "/connexion",
  },
  providers: [],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        if (user.id) token.sub = user.id;
        if (isAppRoleCode(user.role)) {
          token.role = user.role;
        }
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        if (typeof token.sub === "string") {
          session.user.id = token.sub;
        }
        session.user.role = isAppRoleCode(token.role)
          ? (token.role as AppRoleCode)
          : "CUSTOMER";
      }
      return session;
    },
    authorized({ auth, request }) {
      const { pathname } = request.nextUrl;
      const isLoggedIn = Boolean(auth?.user);
      const role = auth?.user?.role;

      if (pathname.startsWith("/admin")) {
        if (!isLoggedIn) return false;
        if (!canAccessAdmin(role)) {
          return Response.redirect(new URL("/compte?erreur=acces-refuse", request.url));
        }
        return true;
      }

      if (pathname.startsWith("/livreur")) {
        if (!isLoggedIn) return false;
        if (!canAccessCourierPortal(role)) {
          return Response.redirect(new URL("/compte?erreur=acces-refuse", request.url));
        }
        return true;
      }

      if (pathname.startsWith("/compte") || pathname.startsWith("/fidelite")) {
        return isLoggedIn;
      }

      return true;
    },
  },
};
