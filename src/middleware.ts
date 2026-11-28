import { NextResponse } from "next/server";
import NextAuth from "next-auth";
import { authEdgeConfig } from "@/lib/auth/edge.config";
import { canAccessAdmin, canAccessCourierPortal } from "@/lib/auth/rbac";
import { isAllowedCsrfOrigin } from "@/lib/security/csrf";

const { auth } = NextAuth(authEdgeConfig);

export default auth((req) => {
  const { pathname } = req.nextUrl;

  // 1. Defense-in-depth CSRF Origin/Host check on state-changing API mutations (excluding signed webhooks)
  if (
    pathname.startsWith("/api/") &&
    !pathname.startsWith("/api/webhooks/") &&
    !isAllowedCsrfOrigin(req)
  ) {
    return NextResponse.json(
      { error: "Origine non autorisée (protection CSRF)." },
      { status: 403 }
    );
  }

  // 2. Strict edge RBAC & authentication redirects for protected pages
  const isLoggedIn = Boolean(req.auth?.user);
  const role = req.auth?.user?.role;

  if (pathname.startsWith("/admin")) {
    if (!isLoggedIn) {
      const loginUrl = new URL("/connexion", req.url);
      loginUrl.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(loginUrl);
    }
    if (!canAccessAdmin(role)) {
      return NextResponse.redirect(new URL("/compte?erreur=acces-refuse", req.url));
    }
  }

  if (pathname.startsWith("/livreur")) {
    if (!isLoggedIn) {
      const loginUrl = new URL("/connexion", req.url);
      loginUrl.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(loginUrl);
    }
    if (!canAccessCourierPortal(role)) {
      return NextResponse.redirect(new URL("/compte?erreur=acces-refuse", req.url));
    }
  }

  if (pathname.startsWith("/compte") || pathname.startsWith("/fidelite")) {
    if (!isLoggedIn) {
      const loginUrl = new URL("/connexion", req.url);
      loginUrl.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    "/compte/:path*",
    "/admin/:path*",
    "/livreur/:path*",
    "/fidelite/:path*",
    "/api/:path*",
  ],
};
