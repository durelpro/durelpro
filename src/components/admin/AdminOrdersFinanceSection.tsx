"use client";

import * as React from "react";
import Link from "next/link";
import { Plus, Trash2 } from "lucide-react";
import { formatPrice } from "@/lib/currency";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";

const ORDER_STATUSES = [
  "RECEIVED",
  "PAYMENT_CONFIRMED",
  "PREPARING",
  "SHIPPED",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
  "CANCELLED",
] as const;

const PAYMENT_STATUSES = [
  "PENDING",
  "AUTHORIZED",
  "CAPTURED",
  "FAILED",
  "REFUNDED",
  "CANCELLED",
] as const;

const DELIVERY_STATUSES = [
  "PENDING_ASSIGNMENT",
  "ASSIGNED",
  "PICKED_UP",
  "IN_TRANSIT",
  "DELIVERED",
  "INCIDENT",
  "CANCELLED",
] as const;

interface OrderRow {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  status: string;
  totalXaf: number;
  createdAt: string;
  items: Array<{ id: string; productName: string; quantity: number }>;
  payments: Array<{ provider: string; status: string; mode: string }>;
  delivery?: { status: string; courier?: { name: string | null; email: string } | null } | null;
}

interface PaymentRow {
  id: string;
  provider: string;
  mode: string;
  status: string;
  amountXaf: number;
  externalRef: string | null;
  createdAt: string;
  order: { orderNumber: string; customerName: string; status: string };
}

interface DeliveryRow {
  id: string;
  status: string;
  courierId: string | null;
  confirmationNote: string | null;
  incidentNote: string | null;
  order: {
    orderNumber: string;
    customerName: string;
    customerPhone: string;
    shippingSummary: string | null;
  };
  courier?: { id: string; name: string | null; email: string } | null;
}

interface CourierOption {
  id: string;
  name: string | null;
  email: string;
}

interface PromoRow {
  id: string;
  code: string | null;
  name: string;
  type: "PERCENTAGE" | "FIXED_XAF";
  value: number;
  minOrderXaf: number | null;
  maxUses: number | null;
  usedCount: number;
  isActive: boolean;
}

interface Props {
  mode: "orders" | "payments" | "deliveries" | "promotions";
  canManageOrders: boolean;
  canManageDeliveries: boolean;
  canManagePromotions: boolean;
  onNotify: (msg: string, tone?: "success" | "error") => void;
  onDataChanged: () => void;
}

export function AdminOrdersFinanceSection({
  mode,
  canManageOrders,
  canManageDeliveries,
  canManagePromotions,
  onNotify,
  onDataChanged,
}: Props) {
  const [orders, setOrders] = React.useState<OrderRow[]>([]);
  const [orderStatusFilter, setOrderStatusFilter] = React.useState<string>("");
  const [payments, setPayments] = React.useState<PaymentRow[]>([]);
  const [deliveries, setDeliveries] = React.useState<DeliveryRow[]>([]);
  const [couriers, setCouriers] = React.useState<CourierOption[]>([]);
  const [promotions, setPromotions] = React.useState<PromoRow[]>([]);
  const [loading, setLoading] = React.useState(true);

  const [newPromo, setNewPromo] = React.useState({
    code: "",
    name: "",
    type: "PERCENTAGE" as "PERCENTAGE" | "FIXED_XAF",
    value: "10",
    minOrderXaf: "20000",
    maxUses: "100",
  });

  const loadData = React.useCallback(async () => {
    setLoading(true);
    try {
      if (mode === "orders") {
        const qs = orderStatusFilter ? `?status=${encodeURIComponent(orderStatusFilter)}` : "";
        const res = await fetch(`/api/admin/orders${qs}`);
        const data = (await res.json()) as { orders?: OrderRow[] };
        setOrders(data.orders ?? []);
      } else if (mode === "payments") {
        const res = await fetch("/api/admin/payments");
        const data = (await res.json()) as { payments?: PaymentRow[] };
        setPayments(data.payments ?? []);
      } else if (mode === "deliveries") {
        const res = await fetch("/api/admin/deliveries");
        const data = (await res.json()) as {
          deliveries?: DeliveryRow[];
          couriers?: CourierOption[];
        };
        setDeliveries(data.deliveries ?? []);
        setCouriers(data.couriers ?? []);
      } else if (mode === "promotions") {
        const res = await fetch(
          canManagePromotions ? "/api/promotions?all=true" : "/api/promotions"
        );
        const data = (await res.json()) as { promotions?: PromoRow[] };
        setPromotions(data.promotions ?? []);
      }
    } catch {
      onNotify("Impossible de charger ce module.", "error");
    } finally {
      setLoading(false);
    }
  }, [canManagePromotions, mode, onNotify, orderStatusFilter]);

  React.useEffect(() => {
    void loadData();
  }, [loadData]);

  async function updateOrderStatus(orderId: string, status: string) {
    const res = await fetch(`/api/admin/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      onNotify(data.error ?? "Mise à jour refusée.", "error");
      return;
    }
    onNotify(`Commande passée à ${status}.`);
    await loadData();
    onDataChanged();
  }

  async function updatePaymentStatus(paymentId: string, status: string) {
    const res = await fetch(`/api/admin/payments/${paymentId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      onNotify(data.error ?? "Mise à jour paiement refusée.", "error");
      return;
    }
    onNotify(`Paiement passé à ${status}.`);
    await loadData();
    onDataChanged();
  }

  async function updateDelivery(
    deliveryId: string,
    payload: { status?: string; courierId?: string | null }
  ) {
    const res = await fetch(`/api/admin/deliveries/${deliveryId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      onNotify(data.error ?? "Mise à jour livraison refusée.", "error");
      return;
    }
    onNotify("Livraison mise à jour.");
    await loadData();
    onDataChanged();
  }

  async function handleCreatePromo(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/promotions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code: newPromo.code.trim() ? newPromo.code.trim().toUpperCase() : null,
        name: newPromo.name,
        type: newPromo.type,
        value: Number(newPromo.value),
        minOrderXaf: newPromo.minOrderXaf ? Number(newPromo.minOrderXaf) : null,
        maxUses: newPromo.maxUses ? Number(newPromo.maxUses) : null,
        isActive: true,
      }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      onNotify(data.error ?? "Création promotion impossible.", "error");
      return;
    }
    onNotify("Promotion créée.");
    setNewPromo({
      code: "",
      name: "",
      type: "PERCENTAGE",
      value: "10",
      minOrderXaf: "20000",
      maxUses: "100",
    });
    await loadData();
    onDataChanged();
  }

  async function togglePromo(promo: PromoRow) {
    const res = await fetch(`/api/promotions/${promo.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !promo.isActive }),
    });
    if (!res.ok) {
      onNotify("Impossible de modifier cette promotion.", "error");
      return;
    }
    onNotify(`Promotion « ${promo.name} » mise à jour.`);
    await loadData();
    onDataChanged();
  }

  async function deletePromo(promoId: string) {
    if (!window.confirm("Supprimer cette promotion ?")) return;
    const res = await fetch(`/api/promotions/${promoId}`, { method: "DELETE" });
    if (!res.ok) {
      onNotify("Suppression impossible.", "error");
      return;
    }
    onNotify("Promotion supprimée.");
    await loadData();
    onDataChanged();
  }

  if (loading) {
    return <p className="text-sm text-[var(--color-fg-muted)]">Chargement...</p>;
  }

  if (mode === "orders") {
    return (
      <Card>
        <CardHeader className="flex flex-wrap flex-row items-center justify-between gap-3">
          <CardTitle className="text-base">Commandes ({orders.length})</CardTitle>
          <select
            aria-label="Filtrer par statut de commande"
            className="rounded-lg border border-[var(--color-border-strong)] bg-[var(--color-bg-subtle)] px-3 py-1.5 text-xs"
            value={orderStatusFilter}
            onChange={(e) => setOrderStatusFilter(e.target.value)}
          >
            <option value="">Tous les statuts</option>
            {ORDER_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          {orders.length === 0 ? (
            <p className="text-xs text-[var(--color-fg-muted)]">
              Aucune commande enregistrée pour le moment.
            </p>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[var(--color-border)] text-[var(--color-fg-muted)]">
                <tr>
                  <th className="py-2 pr-3">Commande</th>
                  <th className="py-2 pr-3">Client</th>
                  <th className="py-2 pr-3">Montant</th>
                  <th className="py-2 pr-3">Paiement</th>
                  <th className="py-2 pr-3">Statut</th>
                  <th className="py-2">Facture</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border)]">
                {orders.map((order) => (
                  <tr key={order.id}>
                    <td className="py-2.5 pr-3 font-mono font-semibold">
                      <Link
                        href={`/commandes/${order.orderNumber}`}
                        className="text-[var(--color-gold-text)] hover:underline"
                      >
                        {order.orderNumber}
                      </Link>
                    </td>
                    <td className="py-2.5 pr-3">
                      {order.customerName}
                      <div className="text-[var(--color-fg-muted)]">
                        {order.customerPhone}
                      </div>
                    </td>
                    <td className="py-2.5 pr-3 tabular-nums font-medium">
                      {formatPrice(order.totalXaf, "XAF", "fr")}
                    </td>
                    <td className="py-2.5 pr-3">
                      {order.payments[0] ? (
                        <Badge variant="neutral">
                          {order.payments[0].provider} · {order.payments[0].status}
                        </Badge>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="py-2.5 pr-3">
                      {canManageOrders ? (
                        <select
                          aria-label={`Statut commande ${order.orderNumber}`}
                          className="rounded border border-[var(--color-border)] bg-[var(--color-surface)] px-2 py-1 text-xs"
                          value={order.status}
                          onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                        >
                          {ORDER_STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <Badge variant="gold">{order.status}</Badge>
                      )}
                    </td>
                    <td className="py-2.5">
                      <a
                        href={`/api/orders/${order.orderNumber}/invoice`}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[var(--color-gold-text)] hover:underline"
                      >
                        Facture ↗
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>
    );
  }

  if (mode === "payments") {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Transactions de paiement ({payments.length})</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          {payments.length === 0 ? (
            <p className="text-xs text-[var(--color-fg-muted)]">
              Aucune transaction de paiement enregistrée.
            </p>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[var(--color-border)] text-[var(--color-fg-muted)]">
                <tr>
                  <th className="py-2 pr-3">Commande</th>
                  <th className="py-2 pr-3">Fournisseur</th>
                  <th className="py-2 pr-3">Mode</th>
                  <th className="py-2 pr-3">Montant</th>
                  <th className="py-2 pr-3">Réf. externe</th>
                  <th className="py-2">Statut</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border)]">
                {payments.map((p) => (
                  <tr key={p.id}>
                    <td className="py-2.5 pr-3 font-mono">{p.order.orderNumber}</td>
                    <td className="py-2.5 pr-3">{p.provider}</td>
                    <td className="py-2.5 pr-3">
                      <Badge variant={p.mode === "PRODUCTION" ? "success" : "warning"}>
                        {p.mode}
                      </Badge>
                    </td>
                    <td className="py-2.5 pr-3 tabular-nums">
                      {formatPrice(p.amountXaf, "XAF", "fr")}
                    </td>
                    <td className="py-2.5 pr-3 font-mono text-[var(--color-fg-muted)]">
                      {p.externalRef ?? "—"}
                    </td>
                    <td className="py-2.5">
                      {canManageOrders ? (
                        <select
                          className="rounded border border-[var(--color-border)] bg-[var(--color-surface)] px-2 py-1 text-xs"
                          value={p.status}
                          onChange={(e) => updatePaymentStatus(p.id, e.target.value)}
                        >
                          {PAYMENT_STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <Badge variant="neutral">{p.status}</Badge>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>
    );
  }

  if (mode === "deliveries") {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            Livraisons & Attribution Livreurs ({deliveries.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          {deliveries.length === 0 ? (
            <p className="text-xs text-[var(--color-fg-muted)]">
              Aucune mission de livraison enregistrée.
            </p>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[var(--color-border)] text-[var(--color-fg-muted)]">
                <tr>
                  <th className="py-2 pr-3">Commande</th>
                  <th className="py-2 pr-3">Client & Adresse</th>
                  <th className="py-2 pr-3">Livreur</th>
                  <th className="py-2">Statut livraison</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border)]">
                {deliveries.map((d) => (
                  <tr key={d.id}>
                    <td className="py-2.5 pr-3 font-mono font-semibold">
                      {d.order.orderNumber}
                    </td>
                    <td className="py-2.5 pr-3">
                      {d.order.customerName} ({d.order.customerPhone})
                      <div className="text-[var(--color-fg-muted)]">
                        {d.order.shippingSummary ?? "Adresse non précisée"}
                      </div>
                    </td>
                    <td className="py-2.5 pr-3">
                      {canManageDeliveries ? (
                        <select
                          className="rounded border border-[var(--color-border)] bg-[var(--color-surface)] px-2 py-1 text-xs"
                          value={d.courierId ?? ""}
                          onChange={(e) =>
                            updateDelivery(d.id, {
                              courierId: e.target.value || null,
                            })
                          }
                        >
                          <option value="">Non assigné</option>
                          {couriers.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.name ?? c.email}
                            </option>
                          ))}
                        </select>
                      ) : (
                        d.courier?.name ?? d.courier?.email ?? "Non assigné"
                      )}
                    </td>
                    <td className="py-2.5">
                      {canManageDeliveries ? (
                        <select
                          className="rounded border border-[var(--color-border)] bg-[var(--color-surface)] px-2 py-1 text-xs"
                          value={d.status}
                          onChange={(e) =>
                            updateDelivery(d.id, { status: e.target.value })
                          }
                        >
                          {DELIVERY_STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <Badge variant="neutral">{d.status}</Badge>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {canManagePromotions && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Créer une promotion serveur</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreatePromo} className="grid items-end gap-3 sm:grid-cols-6">
              <Input
                label="Code"
                placeholder="Optionnel"
                value={newPromo.code}
                onChange={(e) => setNewPromo({ ...newPromo, code: e.target.value })}
              />
              <Input
                label="Nom campagne *"
                placeholder="ex: Or de Saison"
                value={newPromo.name}
                onChange={(e) => setNewPromo({ ...newPromo, name: e.target.value })}
                required
              />
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium uppercase tracking-[0.14em] text-[var(--color-fg-muted)]">
                  Type
                </label>
                <select
                  className="min-h-11 rounded-lg border border-[var(--color-border-strong)] bg-[var(--color-bg-subtle)] px-2 py-2 text-xs"
                  value={newPromo.type}
                  onChange={(e) =>
                    setNewPromo({
                      ...newPromo,
                      type: e.target.value as "PERCENTAGE" | "FIXED_XAF",
                    })
                  }
                >
                  <option value="PERCENTAGE">Pourcentage (%)</option>
                  <option value="FIXED_XAF">Montant fixe (XAF)</option>
                </select>
              </div>
              <Input
                label="Valeur *"
                type="number"
                min={1}
                placeholder="10"
                value={newPromo.value}
                onChange={(e) => setNewPromo({ ...newPromo, value: e.target.value })}
                required
              />
              <Input
                label="Min XAF"
                type="number"
                min={0}
                placeholder="20000"
                value={newPromo.minOrderXaf}
                onChange={(e) =>
                  setNewPromo({ ...newPromo, minOrderXaf: e.target.value })
                }
              />
              <Button type="submit" size="sm">
                <Plus className="mr-1 h-4 w-4" /> Créer
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Promotions ({promotions.length})</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[var(--color-border)] text-[var(--color-fg-muted)]">
              <tr>
                <th className="py-2 pr-3">Nom / Code</th>
                <th className="py-2 pr-3">Remise</th>
                <th className="py-2 pr-3">Utilisations</th>
                <th className="py-2 pr-3">Statut</th>
                {canManagePromotions && <th className="py-2">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              {promotions.map((promo) => (
                <tr key={promo.id}>
                  <td className="py-2.5 pr-3 font-medium">
                    {promo.name}
                    {promo.code && (
                      <span className="ml-2 rounded bg-[var(--color-surface-elevated)] px-1.5 py-0.5 font-mono text-[var(--color-gold-text)]">
                        {promo.code}
                      </span>
                    )}
                  </td>
                  <td className="py-2.5 pr-3">
                    {promo.type === "PERCENTAGE"
                      ? `-${promo.value}%`
                      : `-${formatPrice(promo.value, "XAF", "fr")}`}
                  </td>
                  <td className="py-2.5 pr-3 tabular-nums">
                    {promo.usedCount}
                    {promo.maxUses ? ` / ${promo.maxUses}` : ""}
                  </td>
                  <td className="py-2.5 pr-3">
                    <Badge variant={promo.isActive ? "success" : "neutral"}>
                      {promo.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </td>
                  {canManagePromotions && (
                    <td className="flex gap-2 py-2.5">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => togglePromo(promo)}
                      >
                        {promo.isActive ? "Désactiver" : "Activer"}
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => deletePromo(promo.id)}
                      >
                        <Trash2 className="h-4 w-4 text-red-400" />
                      </Button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
