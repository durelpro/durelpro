import { redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/lib/auth";
import {
  canAccessAdmin,
  canAccessCourierPortal,
  ROLE_DEFINITIONS,
} from "@/lib/auth/rbac";
import { prisma } from "@/lib/db/prisma";
import { formatPrice } from "@/lib/currency";
import { listUserOrders } from "@/services/orders";
import { Badge } from "@/components/ui/Badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Avatar } from "@/components/ui/Avatar";
import { SignOutButton } from "@/components/auth/SignOutButton";

export default async function ComptePage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/connexion");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: {
      role: true,
      loyaltyAccount: true,
      _count: { select: { orders: true, wishlists: true, addresses: true } },
    },
  });

  if (!user) {
    redirect("/connexion");
  }

  const orders = await listUserOrders(user.id);
  const roleMeta = ROLE_DEFINITIONS[session.user.role];

  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-12 sm:px-6 lg:px-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Avatar name={user.name ?? user.email} size="lg" />
          <div>
            <Badge variant="gold">{roleMeta.labelFr}</Badge>
            <h1 className="mt-1 font-display text-3xl font-semibold text-[var(--color-fg)]">
              {user.name ?? user.email}
            </h1>
            <p className="text-xs text-[var(--color-fg-muted)]">{user.email}</p>
          </div>
        </div>
        <SignOutButton />
      </div>

      <div className="grid gap-5 sm:grid-cols-3">
        <Card variant="elevated">
          <CardHeader>
            <CardTitle className="text-base">Commandes</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-display text-3xl font-semibold text-[var(--color-gold-text)]">
              {user._count.orders}
            </p>
          </CardContent>
        </Card>
        <Card variant="elevated">
          <CardHeader>
            <CardTitle className="text-base">Favoris</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-display text-3xl font-semibold text-[var(--color-gold-text)]">
              {user._count.wishlists}
            </p>
          </CardContent>
        </Card>
        <Card variant="luxury">
          <CardHeader>
            <CardTitle className="text-base">Fidélité ZAPATA</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-display text-3xl font-semibold text-[var(--color-gold-text)]">
              {user.loyaltyAccount?.pointsBalance ?? 0} pts
            </p>
            <p className="mt-1 text-xs uppercase tracking-widest text-[var(--color-camel)]">
              Niveau {user.loyaltyAccount?.tier ?? "BRONZE"}
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Historique de vos commandes ({orders.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {orders.length === 0 ? (
            <p className="text-xs text-[var(--color-fg-muted)]">
              Vous n&apos;avez pas encore passé de commande.
            </p>
          ) : (
            <ul className="divide-y divide-[var(--color-border)]">
              {orders.map((order) => (
                <li
                  key={order.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"
                >
                  <div>
                    <Link
                      href={`/commandes/${order.orderNumber}`}
                      className="font-mono font-semibold text-[var(--color-gold-text)] hover:underline"
                    >
                      {order.orderNumber}
                    </Link>
                    <p className="text-xs text-[var(--color-fg-muted)]">
                      {order.createdAt.toLocaleDateString("fr-FR")} ·{" "}
                      {order.items.length} article(s) · {order.status}
                    </p>
                  </div>
                  <span className="tabular-nums font-semibold text-[var(--color-fg)]">
                    {formatPrice(order.totalXaf, "XAF", "fr")}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Permissions du rôle ({roleMeta.labelFr})</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p>{roleMeta.descriptionFr}</p>
          <div className="flex flex-wrap gap-2">
            {roleMeta.permissions.map((perm) => (
              <Badge key={perm} variant="neutral">
                {perm}
              </Badge>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-4 pt-2">
            <Link
              href="/catalogue"
              className="text-sm font-medium text-[var(--color-gold-text)] hover:underline"
            >
              Explorer le catalogue →
            </Link>
            <Link
              href="/suivi"
              className="text-sm font-medium text-[var(--color-gold-text)] hover:underline"
            >
              Suivre une commande →
            </Link>
            <Link
              href="/fidelite"
              className="text-sm font-medium text-[var(--color-gold-text)] hover:underline"
            >
              Fidélité & Parrainage →
            </Link>
            <Link
              href="/tenues"
              className="text-sm font-medium text-[var(--color-gold-text)] hover:underline"
            >
              Outfit Builder & Styliste IA →
            </Link>
            {canAccessCourierPortal(session.user.role) && (
              <Link
                href="/livreur"
                className="rounded-lg border border-[var(--color-border-strong)] px-3 py-1.5 text-sm font-medium text-[var(--color-fg)] hover:border-[var(--color-gold)]"
              >
                Portail Livreur →
              </Link>
            )}
            {canAccessAdmin(session.user.role) && (
              <Link
                href="/admin"
                className="rounded-lg border border-[var(--color-gold)]/50 bg-[var(--color-gold)]/10 px-3 py-1.5 text-sm font-semibold text-[var(--color-gold-text)] hover:bg-[var(--color-gold)]/20"
              >
                Ouvrir l&apos;espace Administration →
              </Link>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
