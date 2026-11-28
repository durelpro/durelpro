"use client";

import * as React from "react";
import { Download, Send, ShieldCheck } from "lucide-react";
import { ROLE_DEFINITIONS } from "@/lib/auth/rbac";
import { formatPrice } from "@/lib/currency";
import {
  resolveShippingOptions,
  type ShippingConfigOverrides,
} from "@/services/shipping";
import type { ShippingMethodCode } from "@/lib/validation/phase5";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";

const ROLE_CODES = ["OWNER", "MANAGER", "SUPPORT", "COURIER", "CUSTOMER"] as const;
const PAYMENT_PROVIDERS = [
  "ORANGE_MONEY",
  "MTN_MOMO",
  "CARD",
  "CASH_ON_DELIVERY",
  "OTHER",
] as const;

interface AdminUserRow {
  id: string;
  email: string;
  name: string | null;
  phone: string | null;
  isActive: boolean;
  role: { code: string; name: string };
  _count: { orders: number; reviews: number; wishlists: number };
}

interface ReviewRow {
  id: string;
  rating: number;
  title: string | null;
  comment: string;
  isPublished: boolean;
  isVerifiedPurchase: boolean;
  user: { name: string | null; email: string };
  product: { name: string; slug: string };
}

interface QuestionRow {
  id: string;
  authorName: string;
  question: string;
  answer: string | null;
  isPublished: boolean;
  product: { name: string; slug: string };
}

interface ConversationRow {
  id: string;
  topic: string | null;
  escalatedWhatsApp: boolean;
  updatedAt: string;
  user: { name: string | null; email: string } | null;
  _count: { messages: number };
  messages: Array<{ id: string; senderType: string; content: string }>;
}

interface NotificationRow {
  id: string;
  channel: string;
  title: string;
  body: string;
  createdAt: string;
  user: { name: string | null; email: string };
}

interface AuditRow {
  id: string;
  action: string;
  entity: string;
  entityId: string | null;
  createdAt: string;
  actor: { name: string | null; email: string } | null;
}

interface ReportData {
  generatedAt: string;
  totalDiscountsXaf: number;
  totalShippingXaf: number;
  topProducts: Array<{ productName: string; unitsSold: number; revenueXaf: number }>;
  categoryCatalogDistribution: Array<{
    slug: string;
    nameFr: string;
    productCount: number;
    isActive: boolean;
  }>;
}

interface SettingsPayload {
  settings: {
    storeName: string;
    defaultLocale: "fr" | "en";
    defaultCurrency: "XAF" | "EUR" | "USD";
    fxEurToXaf: number;
    fxUsdToXaf: number;
    whatsappNumber: string | null;
    aiProvider: "none" | "gemini" | "openai";
    paymentMode: "SANDBOX" | "PRODUCTION";
    enabledPaymentProviders: string[];
    shippingConfig?: ShippingConfigOverrides | null;
  };
  envStatus: {
    geminiConfigured: boolean;
    openaiConfigured: boolean;
    whatsappEnvConfigured: boolean;
    orangeMoneyConfigured: boolean;
    mtnMomoConfigured: boolean;
    stripeConfigured: boolean;
    webhookSecretConfigured: boolean;
  };
}

interface Props {
  mode: "users" | "moderation" | "comms" | "reports" | "settings";
  canManageUsers: boolean;
  canWriteCatalog: boolean;
  canManageOrders: boolean;
  canManageSettings: boolean;
  onNotify: (msg: string, tone?: "success" | "error") => void;
  onDataChanged: () => void;
}

export function AdminPeopleGovernanceSection({
  mode,
  canManageUsers,
  canWriteCatalog,
  canManageOrders,
  canManageSettings,
  onNotify,
  onDataChanged,
}: Props) {
  const [users, setUsers] = React.useState<AdminUserRow[]>([]);
  const [reviews, setReviews] = React.useState<ReviewRow[]>([]);
  const [questions, setQuestions] = React.useState<QuestionRow[]>([]);
  const [conversations, setConversations] = React.useState<ConversationRow[]>([]);
  const [notifications, setNotifications] = React.useState<NotificationRow[]>([]);
  const [audits, setAudits] = React.useState<AuditRow[]>([]);
  const [reports, setReports] = React.useState<ReportData | null>(null);
  const [settingsData, setSettingsData] = React.useState<SettingsPayload | null>(null);
  const [loading, setLoading] = React.useState(true);

  const [answerDrafts, setAnswerDrafts] = React.useState<Record<string, string>>({});
  const [notifForm, setNotifForm] = React.useState({
    userId: "",
    title: "",
    body: "",
    linkUrl: "/compte",
  });

  const loadData = React.useCallback(async () => {
    setLoading(true);
    try {
      if (mode === "users") {
        if (!canManageUsers) {
          setUsers([]);
        } else {
          const res = await fetch("/api/admin/users");
          const data = (await res.json()) as { users?: AdminUserRow[] };
          setUsers(data.users ?? []);
        }
      } else if (mode === "moderation") {
        const res = await fetch("/api/admin/moderation");
        const data = (await res.json()) as {
          reviews?: ReviewRow[];
          questions?: QuestionRow[];
        };
        setReviews(data.reviews ?? []);
        setQuestions(data.questions ?? []);
      } else if (mode === "comms") {
        const [convRes, notifRes, userRes] = await Promise.all([
          fetch("/api/admin/conversations"),
          fetch("/api/admin/notifications"),
          canManageUsers ? fetch("/api/admin/users") : Promise.resolve(null),
        ]);
        const convData = (await convRes.json()) as {
          conversations?: ConversationRow[];
        };
        const notifData = (await notifRes.json()) as {
          notifications?: NotificationRow[];
        };
        setConversations(convData.conversations ?? []);
        setNotifications(notifData.notifications ?? []);
        if (userRes && userRes.ok) {
          const uData = (await userRes.json()) as { users?: AdminUserRow[] };
          setUsers(uData.users ?? []);
          if (uData.users?.[0] && !notifForm.userId) {
            setNotifForm((prev) => ({
              ...prev,
              userId: prev.userId || uData.users?.[0]?.id || "",
            }));
          }
        }
      } else if (mode === "reports") {
        const [repRes, audRes] = await Promise.all([
          fetch("/api/admin/reports"),
          fetch("/api/admin/audit?limit=80"),
        ]);
        setReports((await repRes.json()) as ReportData);
        const audData = (await audRes.json()) as { logs?: AuditRow[] };
        setAudits(audData.logs ?? []);
      } else if (mode === "settings") {
        const res = await fetch("/api/admin/settings");
        setSettingsData((await res.json()) as SettingsPayload);
      }
    } catch {
      onNotify("Impossible de charger ce module.", "error");
    } finally {
      setLoading(false);
    }
  }, [canManageUsers, mode, notifForm.userId, onNotify]);

  React.useEffect(() => {
    void loadData();
  }, [loadData]);

  async function updateUser(
    userId: string,
    payload: { roleCode?: string; isActive?: boolean }
  ) {
    const res = await fetch(`/api/admin/users/${userId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      onNotify(data.error ?? "Modification utilisateur refusée.", "error");
      return;
    }
    onNotify("Utilisateur mis à jour et journalisé.");
    await loadData();
    onDataChanged();
  }

  async function toggleReview(review: ReviewRow) {
    const res = await fetch(`/api/admin/reviews/${review.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isPublished: !review.isPublished }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      onNotify(data.error ?? "Modération refusée.", "error");
      return;
    }
    onNotify("Avis modéré.");
    await loadData();
  }

  async function answerQuestion(questionId: string) {
    const answer = answerDrafts[questionId]?.trim();
    if (!answer) return;
    const res = await fetch(`/api/admin/questions/${questionId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ answer, isPublished: true }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      onNotify(data.error ?? "Réponse refusée.", "error");
      return;
    }
    onNotify("Réponse enregistrée et publiée.");
    setAnswerDrafts((prev) => ({ ...prev, [questionId]: "" }));
    await loadData();
    onDataChanged();
  }

  async function sendNotification(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/notifications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(notifForm),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      onNotify(data.error ?? "Envoi notification refusé.", "error");
      return;
    }
    onNotify("Notification enregistrée et envoyée.");
    setNotifForm((prev) => ({ ...prev, title: "", body: "" }));
    await loadData();
  }

  async function saveSettings(e: React.FormEvent) {
    e.preventDefault();
    if (!settingsData) return;
    const s = settingsData.settings;
    const res = await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        storeName: s.storeName,
        defaultLocale: s.defaultLocale,
        defaultCurrency: s.defaultCurrency,
        fxEurToXaf: Number(s.fxEurToXaf),
        fxUsdToXaf: Number(s.fxUsdToXaf),
        whatsappNumber: s.whatsappNumber,
        aiProvider: s.aiProvider,
        paymentMode: s.paymentMode,
        enabledPaymentProviders: s.enabledPaymentProviders,
        ...(s.shippingConfig ? { shippingConfig: s.shippingConfig } : {}),
      }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      onNotify(data.error ?? "Enregistrement refusé.", "error");
      return;
    }
    onNotify("Paramètres boutique, IA, WhatsApp et paiements enregistrés.");
    await loadData();
    onDataChanged();
  }

  if (loading) {
    return <p className="text-sm text-[var(--color-fg-muted)]">Chargement...</p>;
  }

  if (mode === "users") {
    return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <ShieldCheck className="h-4 w-4 text-[var(--color-gold-text)]" />
              Matrice RBAC des 5 rôles ZAPATA
            </CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 md:grid-cols-5">
            {ROLE_CODES.map((code) => {
              const def = ROLE_DEFINITIONS[code];
              return (
                <div
                  key={code}
                  className="rounded-lg border border-[var(--color-border)] p-3 text-xs"
                >
                  <Badge variant="gold">{def.code}</Badge>
                  <p className="mt-1 font-semibold">{def.labelFr}</p>
                  <p className="mt-1 text-[var(--color-fg-muted)]">
                    {def.permissions.length} permission(s)
                  </p>
                </div>
              );
            })}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              Clients & Utilisateurs ({users.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            {!canManageUsers ? (
              <p className="text-xs text-[var(--color-fg-muted)]">
                La gestion des rôles et comptes est réservée au rôle Propriétaire (OWNER).
              </p>
            ) : (
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[var(--color-border)] text-[var(--color-fg-muted)]">
                  <tr>
                    <th className="py-2 pr-3">Utilisateur</th>
                    <th className="py-2 pr-3">Activité</th>
                    <th className="py-2 pr-3">Rôle</th>
                    <th className="py-2">Statut</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-border)]">
                  {users.map((u) => (
                    <tr key={u.id}>
                      <td className="py-2.5 pr-3">
                        <div className="font-medium">{u.name ?? "Sans nom"}</div>
                        <div className="text-[var(--color-fg-muted)]">{u.email}</div>
                      </td>
                      <td className="py-2.5 pr-3 text-[var(--color-fg-muted)]">
                        {u._count.orders} cmd · {u._count.reviews} avis ·{" "}
                        {u._count.wishlists} fav
                      </td>
                      <td className="py-2.5 pr-3">
                        <select
                          className="rounded border border-[var(--color-border)] bg-[var(--color-surface)] px-2 py-1 text-xs"
                          value={u.role.code}
                          onChange={(e) => updateUser(u.id, { roleCode: e.target.value })}
                        >
                          {ROLE_CODES.map((code) => (
                            <option key={code} value={code}>
                              {code}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-2.5">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => updateUser(u.id, { isActive: !u.isActive })}
                        >
                          <Badge variant={u.isActive ? "success" : "promo"}>
                            {u.isActive ? "Actif" : "Suspendu"}
                          </Badge>
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  if (mode === "moderation") {
    return (
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Avis clients ({reviews.length})</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {reviews.length === 0 ? (
              <p className="text-xs text-[var(--color-fg-muted)]">Aucun avis publié.</p>
            ) : (
              reviews.map((r) => (
                <div
                  key={r.id}
                  className="rounded-lg border border-[var(--color-border)] p-3 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold">
                      {r.product.name} · {r.rating}/5
                    </span>
                    <Badge variant={r.isPublished ? "success" : "warning"}>
                      {r.isPublished ? "Publié" : "Masqué"}
                    </Badge>
                  </div>
                  <p className="mt-1 text-[var(--color-fg-muted)]">
                    {r.user.name ?? r.user.email} : « {r.comment} »
                  </p>
                  {canWriteCatalog && (
                    <Button
                      className="mt-2"
                      variant="ghost"
                      size="sm"
                      onClick={() => toggleReview(r)}
                    >
                      {r.isPublished ? "Masquer l'avis" : "Publier l'avis"}
                    </Button>
                  )}
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              Questions produits ({questions.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {questions.length === 0 ? (
              <p className="text-xs text-[var(--color-fg-muted)]">Aucune question.</p>
            ) : (
              questions.map((q) => (
                <div
                  key={q.id}
                  className="space-y-2 rounded-lg border border-[var(--color-border)] p-3 text-xs"
                >
                  <div className="font-semibold">{q.product.name}</div>
                  <p>
                    <span className="text-[var(--color-fg-muted)]">{q.authorName} :</span>{" "}
                    {q.question}
                  </p>
                  {q.answer && (
                    <p className="rounded bg-[var(--color-surface-elevated)] p-2 text-[var(--color-gold-text)]">
                      Réponse ZAPATA : {q.answer}
                    </p>
                  )}
                  <div className="flex items-end gap-2">
                    <div className="flex-1">
                      <Input
                        label="Réponse officielle"
                        placeholder="Répondre à cette question..."
                        value={answerDrafts[q.id] ?? ""}
                        onChange={(e) =>
                          setAnswerDrafts((prev) => ({ ...prev, [q.id]: e.target.value }))
                        }
                      />
                    </div>
                    <Button size="sm" onClick={() => answerQuestion(q.id)}>
                      Répondre
                    </Button>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  if (mode === "comms") {
    return (
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              Conversations Bot ZAPATA ({conversations.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {conversations.length === 0 ? (
              <p className="text-xs text-[var(--color-fg-muted)]">
                Aucune conversation enregistrée.
              </p>
            ) : (
              conversations.map((c) => (
                <div
                  key={c.id}
                  className="rounded-lg border border-[var(--color-border)] p-3 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold">
                      {c.user?.name ?? c.user?.email ?? "Visiteur"} ·{" "}
                      {c._count.messages} msg
                    </span>
                    {c.escalatedWhatsApp && (
                      <Badge variant="warning">Escalade WhatsApp</Badge>
                    )}
                  </div>
                  <p className="mt-1 line-clamp-2 text-[var(--color-fg-muted)]">
                    {c.messages[0]?.content ?? "—"}
                  </p>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              Notifications clients ({notifications.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {canManageOrders && users.length > 0 && (
              <form onSubmit={sendNotification} className="space-y-2">
                <select
                  className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-xs"
                  value={notifForm.userId}
                  onChange={(e) => setNotifForm({ ...notifForm, userId: e.target.value })}
                  required
                >
                  {users.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name ?? u.email} ({u.role.code})
                    </option>
                  ))}
                </select>
                <Input
                  label="Titre *"
                  placeholder="Titre de la notification"
                  value={notifForm.title}
                  onChange={(e) => setNotifForm({ ...notifForm, title: e.target.value })}
                  required
                />
                <Input
                  label="Message *"
                  placeholder="Contenu de la notification"
                  value={notifForm.body}
                  onChange={(e) => setNotifForm({ ...notifForm, body: e.target.value })}
                  required
                />
                <Button type="submit" size="sm">
                  <Send className="mr-1 h-3.5 w-3.5" /> Envoyer notification
                </Button>
              </form>
            )}

            <div className="space-y-2">
              {notifications.slice(0, 10).map((n) => (
                <div
                  key={n.id}
                  className="rounded-lg border border-[var(--color-border)] p-2.5 text-xs"
                >
                  <div className="font-semibold">{n.title}</div>
                  <p className="text-[var(--color-fg-muted)]">
                    {n.user.email} · {n.body}
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (mode === "reports") {
    return (
      <div className="space-y-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-4">
            <CardTitle className="text-base">Rapports commerciaux réels</CardTitle>
            <a
              href="/api/admin/reports?format=csv"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--color-gold)] px-3 py-1.5 text-xs font-medium text-[var(--color-gold-text)] hover:bg-[var(--color-gold)]/10"
            >
              <Download className="h-3.5 w-3.5" /> Exporter CSV commandes
            </a>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2">
            <div>
              <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--color-gold-text)]">
                Top produits vendus
              </h4>
              {!reports || reports.topProducts.length === 0 ? (
                <p className="text-xs text-[var(--color-fg-muted)]">
                  Aucune vente enregistrée pour le moment.
                </p>
              ) : (
                <ul className="space-y-1.5 text-xs">
                  {reports.topProducts.map((p) => (
                    <li
                      key={p.productName}
                      className="flex items-center justify-between border-b border-[var(--color-border)] pb-1"
                    >
                      <span>
                        {p.productName} ({p.unitsSold})
                      </span>
                      <span className="tabular-nums font-semibold">
                        {formatPrice(p.revenueXaf, "XAF", "fr")}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div>
              <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--color-gold-text)]">
                Répartition du catalogue
              </h4>
              <ul className="space-y-1 text-xs">
                {reports?.categoryCatalogDistribution.map((c) => (
                  <li key={c.slug} className="flex items-center justify-between">
                    <span>{c.nameFr}</span>
                    <span className="tabular-nums text-[var(--color-fg-muted)]">
                      {c.productCount} produit(s)
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              Journal d&apos;audit des actions sensibles ({audits.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[var(--color-border)] text-[var(--color-fg-muted)]">
                <tr>
                  <th className="py-2 pr-3">Date</th>
                  <th className="py-2 pr-3">Action</th>
                  <th className="py-2 pr-3">Entité</th>
                  <th className="py-2">Acteur</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border)]">
                {audits.map((a) => (
                  <tr key={a.id}>
                    <td className="py-2 pr-3 font-mono text-[var(--color-fg-muted)]">
                      {new Date(a.createdAt).toLocaleString("fr-FR")}
                    </td>
                    <td className="py-2 pr-3 font-mono text-[var(--color-gold-text)]">
                      {a.action}
                    </td>
                    <td className="py-2 pr-3">
                      {a.entity} {a.entityId ? `(${a.entityId.slice(0, 8)})` : ""}
                    </td>
                    <td className="py-2">
                      {a.actor?.name ?? a.actor?.email ?? "Système"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      </div>
    );
  }

  // mode === "settings"
  if (!settingsData) return null;
  const s = settingsData.settings;
  const env = settingsData.envStatus;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            Paramètres Boutique, Devises, IA, WhatsApp & Paiements
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={saveSettings} className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-3">
              <Input
                label="Nom de la boutique"
                value={s.storeName}
                disabled={!canManageSettings}
                onChange={(e) =>
                  setSettingsData({
                    ...settingsData,
                    settings: { ...s, storeName: e.target.value },
                  })
                }
              />
              <Input
                label="Taux EUR → XAF"
                type="number"
                step="0.001"
                value={s.fxEurToXaf}
                disabled={!canManageSettings}
                onChange={(e) =>
                  setSettingsData({
                    ...settingsData,
                    settings: { ...s, fxEurToXaf: Number(e.target.value) },
                  })
                }
              />
              <Input
                label="Taux USD → XAF"
                type="number"
                step="0.01"
                value={s.fxUsdToXaf}
                disabled={!canManageSettings}
                onChange={(e) =>
                  setSettingsData({
                    ...settingsData,
                    settings: { ...s, fxUsdToXaf: Number(e.target.value) },
                  })
                }
              />
            </div>

            <div className="grid items-end gap-4 sm:grid-cols-3">
              <Input
                label="Numéro WhatsApp officiel"
                placeholder="+237 6XX XXX XXX"
                value={s.whatsappNumber ?? ""}
                disabled={!canManageSettings}
                onChange={(e) =>
                  setSettingsData({
                    ...settingsData,
                    settings: { ...s, whatsappNumber: e.target.value },
                  })
                }
              />
              <div>
                <label className="mb-1 block text-xs text-[var(--color-fg-muted)]">
                  Fournisseur IA du Bot ZAPATA
                </label>
                <select
                  disabled={!canManageSettings}
                  className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-sm"
                  value={s.aiProvider}
                  onChange={(e) =>
                    setSettingsData({
                      ...settingsData,
                      settings: {
                        ...s,
                        aiProvider: e.target.value as "none" | "gemini" | "openai",
                      },
                    })
                  }
                >
                  <option value="none">Déterministe PostgreSQL uniquement</option>
                  <option value="gemini">Google Gemini (si GEMINI_API_KEY présente)</option>
                  <option value="openai">OpenAI (si OPENAI_API_KEY présente)</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs text-[var(--color-fg-muted)]">
                  Mode Paiement global
                </label>
                <select
                  disabled={!canManageSettings}
                  className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-sm"
                  value={s.paymentMode}
                  onChange={(e) =>
                    setSettingsData({
                      ...settingsData,
                      settings: {
                        ...s,
                        paymentMode: e.target.value as "SANDBOX" | "PRODUCTION",
                      },
                    })
                  }
                >
                  <option value="SANDBOX">SANDBOX (Test transparent)</option>
                  <option value="PRODUCTION">PRODUCTION (Clés live requises)</option>
                </select>
              </div>
            </div>

            <div>
              <p className="mb-2 text-xs text-[var(--color-fg-muted)]">
                Moyens de paiement activés au checkout :
              </p>
              <div className="flex flex-wrap gap-3">
                {PAYMENT_PROVIDERS.map((provider) => {
                  const checked = s.enabledPaymentProviders.includes(provider);
                  return (
                    <label
                      key={provider}
                      className="flex items-center gap-2 rounded-lg border border-[var(--color-border)] px-3 py-1.5 text-xs"
                    >
                      <input
                        type="checkbox"
                        disabled={!canManageSettings}
                        checked={checked}
                        onChange={() => {
                          const next = checked
                            ? s.enabledPaymentProviders.filter((p) => p !== provider)
                            : [...s.enabledPaymentProviders, provider];
                          setSettingsData({
                            ...settingsData,
                            settings: { ...s, enabledPaymentProviders: next },
                          });
                        }}
                      />
                      {provider}
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-medium uppercase tracking-wider text-[var(--color-gold-text)]">
                Moyens & tarifs de livraison configurables (XAF)
              </p>
              <div className="grid gap-3 md:grid-cols-2">
                {(
                  Object.keys(resolveShippingOptions(s.shippingConfig)) as ShippingMethodCode[]
                ).map((code) => {
                  const opt = resolveShippingOptions(s.shippingConfig)[code];
                  return (
                    <div
                      key={code}
                      className="space-y-2 rounded-lg border border-[var(--color-border)] p-3 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold">{opt.labelFr}</span>
                        <label className="flex items-center gap-1.5">
                          <input
                            type="checkbox"
                            disabled={!canManageSettings}
                            checked={opt.enabled !== false}
                            onChange={(e) => {
                              const nextCfg: ShippingConfigOverrides = {
                                ...(s.shippingConfig ?? {}),
                                [code]: {
                                  ...(s.shippingConfig?.[code] ?? {}),
                                  enabled: e.target.checked,
                                },
                              };
                              setSettingsData({
                                ...settingsData,
                                settings: { ...s, shippingConfig: nextCfg },
                              });
                            }}
                          />
                          Actif
                        </label>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <Input
                          label="Tarif (XAF)"
                          type="number"
                          min={0}
                          disabled={!canManageSettings}
                          value={opt.feeXaf}
                          onChange={(e) => {
                            const nextCfg: ShippingConfigOverrides = {
                              ...(s.shippingConfig ?? {}),
                              [code]: {
                                ...(s.shippingConfig?.[code] ?? {}),
                                feeXaf: Number(e.target.value),
                              },
                            };
                            setSettingsData({
                              ...settingsData,
                              settings: { ...s, shippingConfig: nextCfg },
                            });
                          }}
                        />
                        <Input
                          label="Gratuit dès (XAF)"
                          type="number"
                          min={0}
                          disabled={!canManageSettings}
                          value={opt.freeAboveXaf ?? ""}
                          placeholder="Jamais"
                          onChange={(e) => {
                            const val = e.target.value.trim();
                            const nextCfg: ShippingConfigOverrides = {
                              ...(s.shippingConfig ?? {}),
                              [code]: {
                                ...(s.shippingConfig?.[code] ?? {}),
                                freeAboveXaf: val ? Number(val) : null,
                              },
                            };
                            setSettingsData({
                              ...settingsData,
                              settings: { ...s, shippingConfig: nextCfg },
                            });
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {canManageSettings ? (
              <Button type="submit">Enregistrer les paramètres</Button>
            ) : (
              <p className="text-xs text-[var(--color-fg-muted)]">
                Seul le Propriétaire (OWNER) peut modifier ces paramètres critiques.
              </p>
            )}
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            État réel des intégrations serveur (sans exposition de secrets)
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-2 text-xs sm:grid-cols-3">
          <div className="flex items-center justify-between rounded border border-[var(--color-border)] p-2.5">
            <span>GEMINI_API_KEY</span>
            <Badge variant={env.geminiConfigured ? "success" : "warning"}>
              {env.geminiConfigured ? "Configurée" : "Absente"}
            </Badge>
          </div>
          <div className="flex items-center justify-between rounded border border-[var(--color-border)] p-2.5">
            <span>OPENAI_API_KEY</span>
            <Badge variant={env.openaiConfigured ? "success" : "warning"}>
              {env.openaiConfigured ? "Configurée" : "Absente"}
            </Badge>
          </div>
          <div className="flex items-center justify-between rounded border border-[var(--color-border)] p-2.5">
            <span>ORANGE_MONEY_MERCHANT_KEY</span>
            <Badge variant={env.orangeMoneyConfigured ? "success" : "warning"}>
              {env.orangeMoneyConfigured ? "Configurée" : "Absente"}
            </Badge>
          </div>
          <div className="flex items-center justify-between rounded border border-[var(--color-border)] p-2.5">
            <span>MTN_MOMO_API_KEY</span>
            <Badge variant={env.mtnMomoConfigured ? "success" : "warning"}>
              {env.mtnMomoConfigured ? "Configurée" : "Absente"}
            </Badge>
          </div>
          <div className="flex items-center justify-between rounded border border-[var(--color-border)] p-2.5">
            <span>STRIPE_SECRET_KEY</span>
            <Badge variant={env.stripeConfigured ? "success" : "warning"}>
              {env.stripeConfigured ? "Configurée" : "Absente"}
            </Badge>
          </div>
          <div className="flex items-center justify-between rounded border border-[var(--color-border)] p-2.5">
            <span>Webhook HMAC Secret</span>
            <Badge variant={env.webhookSecretConfigured ? "success" : "warning"}>
              {env.webhookSecretConfigured ? "Configurée" : "Absente"}
            </Badge>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
