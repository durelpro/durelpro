import type { DefaultSession } from "next-auth";
import type { AppRoleCode } from "@/lib/auth/rbac";

declare module "next-auth" {
  interface User {
    role?: AppRoleCode;
  }

  interface Session {
    user: {
      id: string;
      role: AppRoleCode;
    } & DefaultSession["user"];
  }
}
