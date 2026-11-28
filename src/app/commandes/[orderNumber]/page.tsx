import Link from "next/link";
import { notFound } from "next/navigation";
import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { getOrderByNumber } from "@/services/orders";
import { formatPrice } from "@/lib/currency";
import { Badge } from "@/components/ui/Badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { OrderDetailActions } from "@/components/orders/OrderDetailActions";

export const dynamic = "force-dynamic";

export default async function OrderDetailPage(props: {
  params: Promise<{ orderNumber: string }>;
}) {
  const { orderNumber } = await props.params;
  const order = await getOrderByNumber(orderNumber);

  if (!order) {
    notFound();
  }

  const latestPayment = order.payments[0];
  const isSandbox = latestPayment?.mode === "SANDBOX";
  const canCancel =
    order.status === "RECEIVED" ||
    order.status === "PAYMENT_CONFIRMED" ||
    order.status === "PREPARING";

  const history = Array.isArray(order.delivery?.trackingHistory)
    ? (order.delivery.trackingHistory as Array<{
        status: string;
        label: string;
        timestamp: string;
      }>)
    : [];

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-12 sm:px-6 lg:px-10">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="gold">COMMANDE {order.orderNumber}</Badge>
            <Badge
              variant={
                order.status === "CANCELLED"
                  ? "promo"
                  : order.status === "DELIVERED"
                    ? "success"
                    : "neutral"
              }
            >
              {order.status}
            </Badge>
          </div>
          <h1 className="font-display text-4xl font-semibold text-[var(--color-fg)]">
            Confirmation & Suivi de Commande
          </h1>
          <p className="text-xs text-[var(--color-fg-muted)]">
            Enregistrée le {order.createdAt.toLocaleString("fr-FR")} · Client :{" "}
            {order.customerName} ({order.customerPhone})
          </p>
        </div>

        <OrderDetailActions
          orderNumber={order.orderNumber}
          canCancel={canCancel}
        />
      </div>

      {isSandbox && (
        <div
          role="note"
          className="flex items-start gap-3 rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-xs text-amber-200"
        >
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" aria-hidden="true" />
          <p>
            <strong>Paiement en mode Test / Sandbox :</strong> cette commande a
            été enregistrée avec le fournisseur{" "}
            <code>{latestPayment?.provider}</code> en mode{" "}
            <code>SANDBOX</code>. Aucun débit réel n&apos;a été effectué.
          </p>
        </div>
      )}

      <div className="grid gap-6 md:grid-cols-3">
        <Card variant="luxury" className="md:col-span-2">
          <CardHeader>
            <CardTitle>Articles commandés ({order.items.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="divide-y divide-[var(--color-border)]">
              {order.items.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between gap-4 py-3 text-sm"
                >
                  <div>
                    <p className="font-semibold text-[var(--color-fg)]">
                      {item.productName}
                    </p>
                    <p className="text-xs text-[var(--color-fg-muted)]">
                      {item.colorName} · Taille {item.size} · SKU {item.sku} ·
                      Qté {item.quantity}
                    </p>
                  </div>
                  <span className="tabular-nums font-semibold text-[var(--color-gold-text)]">
                    {formatPrice(item.totalXaf, "XAF", "fr")}
                  </span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card variant="elevated">
          <CardHeader>
            <CardTitle>Totaux & Paiement</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5 text-sm">
            <div className="flex justify-between">
              <span>Sous-total</span>
              <span className="tabular-nums text-[var(--color-fg)]">
                {formatPrice(order.subtotalXaf, "XAF", "fr")}
              </span>
            </div>
            {order.discountXaf > 0 && (
              <div className="flex justify-between text-[var(--color-emerald-text)]">
                <span>Remise</span>
                <span className="tabular-nums">
                  -{formatPrice(order.discountXaf, "XAF", "fr")}
                </span>
              </div>
            )}
            <div className="flex justify-between">
              <span>Livraison</span>
              <span className="tabular-nums text-[var(--color-fg)]">
                {formatPrice(order.shippingXaf, "XAF", "fr")}
              </span>
            </div>
            <div className="flex justify-between border-t border-[var(--color-border)] pt-3 text-base font-semibold text-[var(--color-fg)]">
              <span>Total</span>
              <span className="tabular-nums text-[var(--color-gold-text)]">
                {formatPrice(order.totalXaf, "XAF", "fr")}
              </span>
            </div>
            {latestPayment && (
              <div className="mt-4 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-subtle)] p-3 text-xs space-y-1">
                <p>
                  Fournisseur :{" "}
                  <strong className="text-[var(--color-fg)]">
                    {latestPayment.provider}
                  </strong>
                </p>
                <p>
                  Mode :{" "}
                  <strong className="text-[var(--color-gold-text)]">
                    {latestPayment.mode}
                  </strong>
                </p>
                <p>
                  Statut paiement :{" "}
                  <strong className="text-[var(--color-fg)]">
                    {latestPayment.status}
                  </strong>
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Real Event Timeline */}
      <Card>
        <CardHeader>
          <CardTitle>Historique des événements</CardTitle>
        </CardHeader>
        <CardContent>
          <ol className="space-y-3">
            {history.map((entry, idx) => (
              <li key={`${entry.timestamp}-${idx}`} className="flex items-start gap-3 text-xs">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-gold-text)]" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-[var(--color-fg)]">
                    {entry.label}
                  </p>
                  <p className="text-[var(--color-fg-muted)]">
                    {new Date(entry.timestamp).toLocaleString("fr-FR")} ·{" "}
                    <code>{entry.status}</code>
                  </p>
                </div>
              </li>
            ))}
          </ol>
          {order.shippingSummary && (
            <p className="mt-4 border-t border-[var(--color-border)] pt-3 text-xs text-[var(--color-fg-muted)]">
              Destination : <strong className="text-[var(--color-fg)]">{order.shippingSummary}</strong>
            </p>
          )}
        </CardContent>
      </Card>

      <div>
        <Link
          href="/catalogue"
          className="text-sm font-medium text-[var(--color-gold-text)] hover:underline"
        >
          ← Continuer vos achats sur ZAPATA Shop
        </Link>
      </div>
    </div>
  );
}
