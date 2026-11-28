import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { canAccessCourierPortal } from "@/lib/auth/rbac";
import { listCourierDeliveries } from "@/services/delivery";
import { CourierPortalClient } from "@/components/courier/CourierPortalClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Espace Livreur — ZAPATA Shop",
  description:
    "Portail sécurisé des livreurs ZAPATA : gestion des missions assignées, confirmation de réception, signalement d'incident et GPS réel.",
};

export default async function LivreurPage() {
  const session = await auth();

  if (!session?.user?.id || !session.user.email) {
    redirect("/connexion?callbackUrl=/livreur");
  }

  if (!canAccessCourierPortal(session.user.role)) {
    redirect("/compte?erreur=acces-refuse");
  }

  const deliveries = await listCourierDeliveries(
    session.user.id,
    session.user.role
  );

  return (
    <CourierPortalClient
      role={session.user.role}
      userEmail={session.user.email}
      initialDeliveries={deliveries}
    />
  );
}
