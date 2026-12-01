"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  BarChart3,
  CreditCard,
  Layers,
  LayoutDashboard,
  MessageSquare,
  Package,
  Percent,
  Settings,
  ShoppingBag,
  Star,
  Truck,
  Users,
} from "lucide-react";
import { hasPermission, type AppRoleCode } from "@/lib/auth/rbac";
import { formatPrice } from "@/lib/currency";
import { Badge } from "@/components/ui/Badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { AdminCatalogSection } from "./AdminCatalogSection";
import { AdminOrdersFinanceSection } from "./AdminOrdersFinanceSection";
import { AdminPeopleGovernanceSection } from "./AdminPeopleGovernanceSection";

type AdminTab =
  | "dashboard"
  | "products"
  | "categories"
  | "orders"
  | "payments"
  | "deliveries"
  | "promotions"
  | "users"
  | "moderation"
  | "comms"
  | "reports"
  | "settings";

export interface AdminOverviewData {
  kpis: {
    totalRevenueXaf: number;
    averageOrderXaf: number;
    totalOrders: number;
    activeOrders: number;
    deliveredOrders: number;
    cancelledOrders: number;
    productsCount: number;
    activeProductsCount: number;
    categoriesCount: number;
    usersCount: number;
    promotionsActiveCount: number;
    reviewsCount: number;
    unansweredQuestionsCount: number;
    conversationsCount: number;
    escalatedConversationsCount: number;
    lowStockCount: number;
  };
  ordersByStatus: Record<string, number>;
  lowStockAlerts: Array<{
    inventoryId: string;
    variantId: string;
    sku: string;
    productName: string;
    productSlug: string;
    colorName: string;
    size: string;
    available: number;
    lowStockThreshold: number;
  }>;
  recentOrders: Array<{
    id: string;
    orderNumber: string;
    customerName: string;
    status: string;
    totalXaf: number;
    paymentStatus: string;
    createdAt: string;
  }>;
  recentAudits: Array<{
    id: string;
    action: string;
    entity: string;
    actorLabel: string;
    createdAt: string;
  }>;
  integrationsStatus: {
    aiConfigured: boolean;
    whatsappConfigured: boolean;
    paymentMode: string;
    livePaymentProvidersReady: string[];
  };
}

interface AdminWorkspaceProps {
  role: AppRoleCode;
  userEmail: string;
  initialOverview: AdminOverviewData;
}

const NAV_ITEMS: ReadonlyArray<{
  id: AdminTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: "dashboard", label: "Tableau de bord", icon: LayoutDashboard },
  { id: "products", label: "Produits · Variantes · Stocks", icon: Package },
  { id: "categories", label: "Catégories", icon: Layers },
  { id: "orders", label: "Commandes", icon: ShoppingBag },
  { id: "payments", label: "Paiements", icon: CreditCard },
  { id: "deliveries", label: "Livraisons", icon: Truck },
  { id: "promotions", label: "Promotions", icon: Percent },
  { id: "users", label: "Clients & Rôles", icon: Users },
  { id: "moderation", label: "Avis & Questions", icon: Star },
  { id: "comms", label: "Bot & Notifications", icon: MessageSquare },
  { id: "reports", label: "Rapports & Audit", icon: BarChart3 },
  { id: "settings", label: "Paramètres · IA · WhatsApp", icon: Settings },
];

export function AdminWorkspace({
  role,
  userEmail,
  initialOverview,
}: AdminWorkspaceProps) {
  const [activeTab, setActiveTab] = React.useState<AdminTab>("dashboard");
  const [overview, setOverview] = React.useState<AdminOverviewData>(initialOverview);
  const [banner, setBanner] = React.useState<{
    message: string;
    tone: "success" | "error";
  } | null>(null);

  const notify = React.useCallback(
    (message: string, tone: "success" | "error" = "success") => {
      setBanner({ message, tone });
    },
    []
  );

  const refreshOverview = React.useCallback(async () => {
    try {
      const res = await fetch("/api/admin/overview");
      if (res.ok) {
        const data = (await res.json()) as AdminOverviewData;
        setOverview(data);
      }
    } catch {
      // Silencieux en cas de rafraîchissement secondaire
    }
  }, []);

  const canWriteCatalog = hasPermission(role, "catalog:write");
  const canWriteInventory = hasPermission(role, "inventory:write");
  const canManageOrders = hasPermission(role, "orders:manage");
  const canManageDeliveries = hasPermission(role, "deliveries:manage_all");
  const canManagePromotions = hasPermission(role, "promotions:manage");
  const canManageUsers = hasPermission(role, "users:manage");
  const canManageSettings = hasPermission(role, "settings:manage");

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--color-border)] pb-5">
        <div>
          <div className="flex items-center gap-2">
            <Badge variant="gold">Console Administration</Badge>
            <Badge variant="neutral">{role}</Badge>
          </div>
          <h1 className="mt-2 font-display text-3xl font-semibold text-[var(--color-fg)]">
            ZAPATA Shop — Pilotage & Gestion
          </h1>
          <p className="text-xs text-[var(--color-fg-muted)]">
            Connecté en tant que {userEmail} · Toutes les opérations sensibles sont
            vérifiées côté serveur et journalisées dans AuditLog.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-xs font-medium">
          <Link
            href="/livreur"
            className="rounded-lg border border-[var(--color-border-strong)] px-3 py-1.5 text-[var(--color-fg)] hover:border-[var(--color-gold)]/50 hover:text-[var(--color-gold-text)]"
          >
            Portail Livreur →
          </Link>
          <Link
            href="/"
            className="rounded-lg border border-[var(--color-border-strong)] px-3 py-1.5 text-[var(--color-fg)] hover:border-[var(--color-gold)]/50 hover:text-[var(--color-gold-text)]"
          >
            Voir la boutique ↗
          </Link>
          <Link
            href="/compte"
            className="text-[var(--color-gold-text)] hover:underline"
          >
            ← Mon compte
          </Link>
        </div>
      </div>

      {banner && (
        <div
          role="status"
          className={`flex items-center justify-between rounded-xl border px-4 py-3 text-xs ${
            banner.tone === "error"
              ? "border-red-500/40 bg-red-500/10 text-red-200"
              : "border-[var(--color-gold)]/40 bg-[var(--color-gold)]/10 text-[var(--color-fg)]"
          }`}
        >
          <span>{banner.message}</span>
          <button
            type="button"
            className="ml-4 underline"
            onClick={() => setBanner(null)}
          >
            Fermer
          </button>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
        <nav
          aria-label="Modules d'administration"
          className="flex flex-row gap-1.5 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs font-medium transition ${
                  active
                    ? "border border-[var(--color-gold)]/50 bg-[var(--color-surface-elevated)] text-[var(--color-gold-text)]"
                    : "border border-transparent text-[var(--color-fg-muted)] hover:bg-[var(--color-surface)] hover:text-[var(--color-fg)]"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <section className="min-w-0 space-y-6">
          {activeTab === "dashboard" && (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <Card variant="luxury">
                  <CardHeader>
                    <CardTitle className="text-xs uppercase tracking-wider text-[var(--color-fg-muted)]">
                      Chiffre d&apos;affaires réel
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="font-display text-2xl font-semibold text-[var(--color-gold-text)]">
                      {formatPrice(overview.kpis.totalRevenueXaf, "XAF", "fr")}
                    </p>
                    <p className="mt-1 text-xs text-[var(--color-fg-muted)]">
                      Panier moyen :{" "}
                      {formatPrice(overview.kpis.averageOrderXaf, "XAF", "fr")}
                    </p>
                  </CardContent>
                </Card>

                <Card variant="elevated">
                  <CardHeader>
                    <CardTitle className="text-xs uppercase tracking-wider text-[var(--color-fg-muted)]">
                      Commandes
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="font-display text-2xl font-semibold">
                      {overview.kpis.totalOrders}
                    </p>
                    <p className="mt-1 text-xs text-[var(--color-fg-muted)]">
                      {overview.kpis.activeOrders} en cours ·{" "}
                      {overview.kpis.deliveredOrders} livrées
                    </p>
                  </CardContent>
                </Card>

                <Card variant="elevated">
                  <CardHeader>
                    <CardTitle className="text-xs uppercase tracking-wider text-[var(--color-fg-muted)]">
                      Catalogue & Stocks
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="font-display text-2xl font-semibold">
                      {overview.kpis.activeProductsCount} / {overview.kpis.productsCount}
                    </p>
                    <p className="mt-1 text-xs text-[var(--color-fg-muted)]">
                      {overview.kpis.categoriesCount} catégories ·{" "}
                      {overview.kpis.lowStockCount} alerte(s) stock
                    </p>
                  </CardContent>
                </Card>

                <Card variant="elevated">
                  <CardHeader>
                    <CardTitle className="text-xs uppercase tracking-wider text-[var(--color-fg-muted)]">
                      Clients, Bot & Avis
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="font-display text-2xl font-semibold">
                      {overview.kpis.usersCount}
                    </p>
                    <p className="mt-1 text-xs text-[var(--color-fg-muted)]">
                      {overview.kpis.conversationsCount} conv. Bot ·{" "}
                      {overview.kpis.unansweredQuestionsCount} Q&A sans réponse
                    </p>
                  </CardContent>
                </Card>
              </div>

              <div className="grid gap-6 lg:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-base">
                      <AlertTriangle className="h-4 w-4 text-amber-400" />
                      Alertes stock faible ({overview.lowStockAlerts.length})
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {overview.lowStockAlerts.length === 0 ? (
                      <p className="text-xs text-[var(--color-fg-muted)]">
                        Aucune variante sous le seuil d&apos;alerte.
                      </p>
                    ) : (
                      <ul className="divide-y divide-[var(--color-border)] text-xs">
                        {overview.lowStockAlerts.slice(0, 8).map((a) => (
                          <li
                            key={a.inventoryId}
                            className="flex items-center justify-between py-2"
                          >
                            <div>
                              <span className="font-medium">{a.productName}</span>
                              <span className="ml-2 text-[var(--color-fg-muted)]">
                                {a.colorName} · T.{a.size} ({a.sku})
                              </span>
                            </div>
                            <Badge variant={a.available === 0 ? "promo" : "warning"}>
                              {a.available} dispo
                            </Badge>
                          </li>
                        ))}
                      </ul>
                    )}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">
                      État des intégrations live
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span>Mode paiements boutique</span>
                      <Badge
                        variant={
                          overview.integrationsStatus.paymentMode === "PRODUCTION"
                            ? "success"
                            : "warning"
                        }
                      >
                        {overview.integrationsStatus.paymentMode}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>IA générative Bot ZAPATA</span>
                      <Badge
                        variant={
                          overview.integrationsStatus.aiConfigured
                            ? "success"
                            : "neutral"
                        }
                      >
                        {overview.integrationsStatus.aiConfigured
                          ? "Clé active"
                          : "Mode déterministe PostgreSQL"}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Numéro WhatsApp Boutique</span>
                      <Badge
                        variant={
                          overview.integrationsStatus.whatsappConfigured
                            ? "success"
                            : "warning"
                        }
                      >
                        {overview.integrationsStatus.whatsappConfigured
                          ? "Configuré"
                          : "À renseigner"}
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="grid gap-6 lg:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Dernières commandes</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {overview.recentOrders.length === 0 ? (
                      <p className="text-xs text-[var(--color-fg-muted)]">
                        Aucune commande récente.
                      </p>
                    ) : (
                      <ul className="divide-y divide-[var(--color-border)] text-xs">
                        {overview.recentOrders.map((o) => (
                          <li
                            key={o.id}
                            className="flex items-center justify-between py-2"
                          >
                            <div>
                              <Link
                                href={`/commandes/${o.orderNumber}`}
                                className="font-mono font-semibold text-[var(--color-gold-text)] hover:underline"
                              >
                                {o.orderNumber}
                              </Link>
                              <span className="ml-2 text-[var(--color-fg-muted)]">
                                {o.customerName}
                              </span>
                            </div>
                            <span className="tabular-nums font-medium">
                              {formatPrice(o.totalXaf, "XAF", "fr")}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Journal d&apos;audit récent</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {overview.recentAudits.length === 0 ? (
                      <p className="text-xs text-[var(--color-fg-muted)]">
                        Aucune entrée d&apos;audit.
                      </p>
                    ) : (
                      <ul className="divide-y divide-[var(--color-border)] text-xs">
                        {overview.recentAudits.slice(0, 8).map((a) => (
                          <li
                            key={a.id}
                            className="flex items-center justify-between gap-2 py-2"
                          >
                            <span className="font-mono text-[var(--color-gold-text)]">
                              {a.action}
                            </span>
                            <span className="truncate text-[var(--color-fg-muted)]">
                              {a.actorLabel}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          )}

          {(activeTab === "products" || activeTab === "categories") && (
            <AdminCatalogSection
              mode={activeTab}
              canWriteCatalog={canWriteCatalog}
              canWriteInventory={canWriteInventory}
              onNotify={notify}
              onDataChanged={refreshOverview}
            />
          )}

          {(activeTab === "orders" ||
            activeTab === "payments" ||
            activeTab === "deliveries" ||
            activeTab === "promotions") && (
            <AdminOrdersFinanceSection
              mode={activeTab}
              canManageOrders={canManageOrders}
              canManageDeliveries={canManageDeliveries}
              canManagePromotions={canManagePromotions}
              onNotify={notify}
              onDataChanged={refreshOverview}
            />
          )}

          {(activeTab === "users" ||
            activeTab === "moderation" ||
            activeTab === "comms" ||
            activeTab === "reports" ||
            activeTab === "settings") && (
            <AdminPeopleGovernanceSection
              mode={activeTab}
              canManageUsers={canManageUsers}
              canWriteCatalog={canWriteCatalog}
              canManageOrders={canManageOrders}
              canManageSettings={canManageSettings}
              onNotify={notify}
              onDataChanged={refreshOverview}
            />
          )}
        </section>
      </div>
    </div>
  );
}
