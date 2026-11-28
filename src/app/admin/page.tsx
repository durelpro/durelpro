import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { canAccessAdmin } from "@/lib/auth/rbac";
import { getAdminDashboardOverview } from "@/services/admin";
import { AdminWorkspace } from "@/components/admin/AdminWorkspace";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Administration — ZAPATA Shop",
  description:
    "Console d'administration RBAC de ZAPATA Shop : catalogue, stocks, commandes, paiements, livraisons, clients, IA et paramètres.",
};

export default async function AdminPage() {
  const session = await auth();

  if (!session?.user?.id || !session.user.email) {
    redirect("/connexion?callbackUrl=/admin");
  }

  if (!canAccessAdmin(session.user.role)) {
    redirect("/compte?erreur=acces-refuse");
  }

  const initialOverview = await getAdminDashboardOverview();

  return (
    <AdminWorkspace
      role={session.user.role}
      userEmail={session.user.email}
      initialOverview={initialOverview}
    />
  );
}
