"use client";

import * as React from "react";
import {
  AlertTriangle,
  CheckCircle2,
  MapPin,
  MessageCircle,
  Navigation,
  Package,
  PackageCheck,
  Phone,
  Radio,
  RefreshCw,
  Truck,
} from "lucide-react";
import type { DeliveryZoneHub } from "@/lib/maps/providers";
import { formatPrice } from "@/lib/currency";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { DeliveryLeafletMap } from "@/components/maps/DeliveryLeafletMap";

export interface CourierMission {
  id: string;
  status: string;
  statusLabelFr: string;
  courierId: string | null;
  courierName: string | null;
  confirmationNote: string | null;
  incidentNote: string | null;
  hasLiveGps: boolean;
  lastKnownLat: number | null;
  lastKnownLng: number | null;
  customerLocation?: { lat: number; lng: number } | null;
  trackingHistory: Array<{ status: string; at: string; note: string }>;
  referenceHub: DeliveryZoneHub;
  order: {
    id: string;
    orderNumber: string;
    status: string;
    customerName: string;
    customerPhone: string;
    shippingSummary: string | null;
    totalXaf: number;
    notes: string | null;
    itemCount: number;
    items?: Array<{
      id: string;
      productName: string;
      colorName: string;
      size: string;
      quantity: number;
    }>;
  };
}

interface CourierPortalClientProps {
  role: string;
  userEmail: string;
  initialDeliveries: CourierMission[];
}

type MissionFilter = "ALL" | "ACTIVE" | "DELIVERED" | "INCIDENT";

function normalizeWhatsAppPhone(phone: string): string {
  return phone.replace(/[^0-9]/g, "");
}

export function CourierPortalClient({
  role,
  userEmail,
  initialDeliveries,
}: CourierPortalClientProps) {
  const [missions, setMissions] = React.useState<CourierMission[]>(initialDeliveries);
  const [filter, setFilter] = React.useState<MissionFilter>("ALL");
  const [selectedId, setSelectedId] = React.useState<string | null>(
    initialDeliveries[0]?.id ?? null
  );
  const [noteDraft, setNoteDraft] = React.useState("");
  const [statusMessage, setStatusMessage] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);
  const [liveTrackingId, setLiveTrackingId] = React.useState<string | null>(null);
  const watchIdRef = React.useRef<number | null>(null);
  const lastGpsPushAtRef = React.useRef<number>(0);

  const filteredMissions = React.useMemo(() => {
    return missions.filter((m) => {
      if (filter === "ACTIVE") {
        return ["PENDING_ASSIGNMENT", "ASSIGNED", "PICKED_UP", "IN_TRANSIT"].includes(
          m.status
        );
      }
      if (filter === "DELIVERED") return m.status === "DELIVERED";
      if (filter === "INCIDENT") return m.status === "INCIDENT";
      return true;
    });
  }, [filter, missions]);

  const selected =
    filteredMissions.find((m) => m.id === selectedId) ?? filteredMissions[0] ?? null;

  const activeCount = missions.filter((m) =>
    ["PENDING_ASSIGNMENT", "ASSIGNED", "PICKED_UP", "IN_TRANSIT"].includes(m.status)
  ).length;
  const deliveredCount = missions.filter((m) => m.status === "DELIVERED").length;
  const incidentCount = missions.filter((m) => m.status === "INCIDENT").length;

  const refreshMissions = React.useCallback(async () => {
    const res = await fetch("/api/courier/deliveries", { cache: "no-store" });
    if (res.ok) {
      const data = (await res.json()) as { deliveries?: CourierMission[] };
      setMissions(data.deliveries ?? []);
    }
  }, []);

  const updateMission = React.useCallback(
    async (
      deliveryId: string,
      payload: {
        status?: "PICKED_UP" | "IN_TRANSIT" | "DELIVERED" | "INCIDENT";
        confirmationNote?: string;
        incidentNote?: string;
        gps?: { lat: number; lng: number };
      },
      silent = false
    ) => {
      if (!silent) {
        setBusy(true);
        setStatusMessage(null);
      }
      try {
        const res = await fetch(`/api/courier/deliveries/${deliveryId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = (await res.json()) as { error?: string };
        if (!res.ok) {
          setStatusMessage(data.error ?? "Mise à jour refusée.");
          return;
        }
        if (!silent) {
          setStatusMessage("Mission mise à jour et synchronisée avec le client.");
          setNoteDraft("");
        } else {
          setStatusMessage(
            `Position GPS en direct actualisée (${new Date().toLocaleTimeString("fr-FR")}).`
          );
        }
        await refreshMissions();
      } finally {
        if (!silent) setBusy(false);
      }
    },
    [refreshMissions]
  );

  const stopContinuousGps = React.useCallback(() => {
    if (
      watchIdRef.current !== null &&
      typeof navigator !== "undefined" &&
      navigator.geolocation
    ) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    setLiveTrackingId(null);
  }, []);

  React.useEffect(() => {
    return () => {
      stopContinuousGps();
    };
  }, [stopContinuousGps]);

  function transmitRealGps(deliveryId: string) {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setStatusMessage(
        "La géolocalisation n'est pas disponible sur cet appareil. Aucune position simulée ne sera envoyée."
      );
      return;
    }

    setBusy(true);
    setStatusMessage("Acquisition de votre position GPS réelle...");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        void updateMission(deliveryId, {
          gps: { lat: pos.coords.latitude, lng: pos.coords.longitude },
        });
      },
      () => {
        setBusy(false);
        setStatusMessage(
          "Autorisation GPS refusée ou signal indisponible. Le suivi reste en mode étapes."
        );
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  function toggleContinuousGps(deliveryId: string) {
    if (liveTrackingId === deliveryId) {
      stopContinuousGps();
      setStatusMessage("Suivi GPS continu mis en pause.");
      return;
    }

    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setStatusMessage(
        "La géolocalisation n'est pas disponible sur cet appareil."
      );
      return;
    }

    stopContinuousGps();
    setLiveTrackingId(deliveryId);
    setStatusMessage("Suivi GPS continu activé (synchronisation toutes les 15s)...");
    lastGpsPushAtRef.current = 0;

    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        const now = Date.now();
        if (now - lastGpsPushAtRef.current < 15_000) return;
        lastGpsPushAtRef.current = now;
        void updateMission(
          deliveryId,
          { gps: { lat: pos.coords.latitude, lng: pos.coords.longitude } },
          true
        );
      },
      () => {
        stopContinuousGps();
        setStatusMessage(
          "Impossible de maintenir le suivi GPS continu (autorisation ou signal)."
        );
      },
      { enableHighAccuracy: true, maximumAge: 10_000, timeout: 15_000 }
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-border)] pb-4">
        <div>
          <Badge variant="gold">Espace Livreur ZAPATA · {role}</Badge>
          <h1 className="mt-2 font-display text-3xl font-semibold">
            Missions & Navigation Livreur
          </h1>
          <p className="text-xs text-[var(--color-fg-muted)]">
            {userEmail} · Carte position client, itinéraire GPS réel, contact client et suivi
            en direct.
          </p>
        </div>
        <Button
          size="sm"
          variant="secondary"
          disabled={busy}
          onClick={() => void refreshMissions()}
        >
          <RefreshCw className="mr-1.5 h-3.5 w-3.5" /> Actualiser
        </Button>
      </div>

      {/* Filtres & compteurs rapides */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { key: "ALL", label: `Toutes (${missions.length})` },
            { key: "ACTIVE", label: `À livrer (${activeCount})` },
            { key: "DELIVERED", label: `Livrées (${deliveredCount})` },
            { key: "INCIDENT", label: `Incidents (${incidentCount})` },
          ] as const
        ).map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setFilter(tab.key)}
            className={`rounded-lg border px-3.5 py-1.5 text-xs font-medium transition ${
              filter === tab.key
                ? "border-[var(--color-gold)] bg-[var(--color-gold)] text-[#09090B]"
                : "border-[var(--color-border)] text-[var(--color-fg-muted)] hover:text-[var(--color-fg)]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {statusMessage && (
        <div
          role="status"
          className="rounded-xl border border-[var(--color-gold)]/40 bg-[var(--color-gold)]/10 px-4 py-3 text-xs"
        >
          {statusMessage}
        </div>
      )}

      {filteredMissions.length === 0 ? (
        <Card>
          <CardContent className="py-10 text-center text-sm text-[var(--color-fg-muted)]">
            Aucune mission de livraison dans cette catégorie pour le moment.
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
          <div className="space-y-3">
            {filteredMissions.map((m) => {
              const isSelected = selected?.id === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setSelectedId(m.id)}
                  className={`w-full rounded-xl border p-4 text-left transition ${
                    isSelected
                      ? "border-[var(--color-gold)] bg-[var(--color-surface-elevated)]"
                      : "border-[var(--color-border)] bg-[var(--color-surface)] hover:border-[var(--color-border-strong)]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-[var(--color-gold-text)]">
                      {m.order.orderNumber}
                    </span>
                    <Badge
                      variant={
                        m.status === "DELIVERED"
                          ? "success"
                          : m.status === "INCIDENT"
                          ? "promo"
                          : "neutral"
                      }
                    >
                      {m.status}
                    </Badge>
                  </div>
                  <p className="mt-1 text-sm font-medium">{m.order.customerName}</p>
                  <p className="mt-0.5 line-clamp-2 text-xs text-[var(--color-fg-muted)]">
                    {m.order.shippingSummary ?? m.referenceHub.labelFr}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    {m.customerLocation ? (
                      <Badge variant="success">
                        <MapPin className="h-3 w-3" /> Position client sur carte
                      </Badge>
                    ) : (
                      <Badge variant="neutral">Adresse textuelle</Badge>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {selected && (
            <div className="space-y-6">
              {/* Carte prioritaire avec position client + GPS livreur + Itinéraire */}
              <Card variant="luxury">
                <CardHeader>
                  <CardTitle className="flex flex-wrap items-center justify-between gap-2 text-base">
                    <span className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-[var(--color-gold-text)]" />
                      Carte Mission & Position du client
                    </span>
                    <Badge variant="gold">{selected.statusLabelFr}</Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <DeliveryLeafletMap
                    referenceHub={selected.referenceHub}
                    hasLiveGps={selected.hasLiveGps}
                    gps={
                      selected.hasLiveGps &&
                      selected.lastKnownLat != null &&
                      selected.lastKnownLng != null
                        ? { lat: selected.lastKnownLat, lng: selected.lastKnownLng }
                        : null
                    }
                    customerLocation={selected.customerLocation ?? null}
                    shippingSummary={
                      selected.order.shippingSummary ?? selected.referenceHub.labelFr
                    }
                    showNavigationLinks
                  />

                  <div className="flex flex-wrap gap-2 border-t border-[var(--color-border)] pt-3">
                    <Button
                      size="sm"
                      variant={liveTrackingId === selected.id ? "primary" : "secondary"}
                      disabled={busy}
                      onClick={() => toggleContinuousGps(selected.id)}
                    >
                      <Radio className="mr-1.5 h-3.5 w-3.5" />
                      {liveTrackingId === selected.id
                        ? "Arrêter suivi GPS continu"
                        : "Activer suivi GPS continu (15s)"}
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      disabled={busy}
                      onClick={() => transmitRealGps(selected.id)}
                    >
                      <Navigation className="mr-1.5 h-3.5 w-3.5 text-[var(--color-gold-text)]" />
                      Envoyer ma position maintenant
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Détails client, contact direct & actions de statut */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex flex-wrap items-center justify-between gap-2 text-base">
                    <span className="font-mono text-[var(--color-gold-text)]">
                      {selected.order.orderNumber}
                    </span>
                    <div className="flex flex-wrap gap-2">
                      <a
                        href={`tel:${selected.order.customerPhone}`}
                        className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-[var(--color-border-strong)] px-3 text-xs font-medium text-[var(--color-fg)] hover:border-[var(--color-gold)]/50"
                      >
                        <Phone className="h-3.5 w-3.5 text-[var(--color-gold-text)]" />
                        Appeler
                      </a>
                      {normalizeWhatsAppPhone(selected.order.customerPhone).length >= 8 && (
                        <a
                          href={`https://wa.me/${normalizeWhatsAppPhone(
                            selected.order.customerPhone
                          )}?text=${encodeURIComponent(
                            `Bonjour ${selected.order.customerName}, je suis votre livreur ZAPATA Shop pour la commande ${selected.order.orderNumber}.`
                          )}`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 text-xs font-medium text-emerald-300 hover:bg-emerald-500/20"
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                          WhatsApp Client
                        </a>
                      )}
                    </div>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 text-xs">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <span className="text-[var(--color-fg-muted)]">Client :</span>{" "}
                      <strong>{selected.order.customerName}</strong> (
                      {selected.order.customerPhone})
                    </div>
                    <div>
                      <span className="text-[var(--color-fg-muted)]">Montant commande :</span>{" "}
                      <strong className="tabular-nums">
                        {formatPrice(selected.order.totalXaf, "XAF", "fr")}
                      </strong>{" "}
                      ({selected.order.itemCount} article(s))
                    </div>
                    <div className="sm:col-span-2">
                      <span className="text-[var(--color-fg-muted)]">Adresse & repère :</span>{" "}
                      <strong>{selected.order.shippingSummary}</strong>
                    </div>
                    {selected.order.notes && (
                      <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-2.5 sm:col-span-2">
                        <span className="font-semibold text-amber-300">
                          Instructions du client :
                        </span>{" "}
                        {selected.order.notes}
                      </div>
                    )}
                  </div>

                  {/* Contenu du colis */}
                  {selected.order.items && selected.order.items.length > 0 && (
                    <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-subtle)] p-3">
                      <p className="mb-2 flex items-center gap-1.5 font-semibold uppercase tracking-wider text-[var(--color-gold-text)]">
                        <Package className="h-3.5 w-3.5" /> Contenu du colis à remettre
                      </p>
                      <ul className="divide-y divide-[var(--color-border)]">
                        {selected.order.items.map((item) => (
                          <li
                            key={item.id}
                            className="flex items-center justify-between py-1.5"
                          >
                            <span>
                              <strong>{item.productName}</strong> · {item.colorName} · T.
                              {item.size}
                            </span>
                            <Badge variant="neutral">× {item.quantity}</Badge>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <Input
                    label="Note de remise ou motif d'incident (optionnel)"
                    placeholder="ex: Remis en main propre au destinataire / Client injoignable"
                    value={noteDraft}
                    onChange={(e) => setNoteDraft(e.target.value)}
                  />

                  <div className="flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      variant="secondary"
                      disabled={busy}
                      onClick={() =>
                        updateMission(selected.id, {
                          status: "PICKED_UP",
                          confirmationNote: noteDraft || undefined,
                        })
                      }
                    >
                      <PackageCheck className="mr-1 h-3.5 w-3.5" /> Pris en charge
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      disabled={busy}
                      onClick={() =>
                        updateMission(selected.id, {
                          status: "IN_TRANSIT",
                          confirmationNote: noteDraft || undefined,
                        })
                      }
                    >
                      <Truck className="mr-1 h-3.5 w-3.5" /> En transit
                    </Button>
                    <Button
                      size="sm"
                      disabled={busy}
                      onClick={() =>
                        updateMission(selected.id, {
                          status: "DELIVERED",
                          confirmationNote:
                            noteDraft || "Livraison confirmée par le livreur.",
                        })
                      }
                    >
                      <CheckCircle2 className="mr-1 h-3.5 w-3.5" /> Confirmer livré
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      disabled={busy}
                      onClick={() =>
                        updateMission(selected.id, {
                          status: "INCIDENT",
                          incidentNote:
                            noteDraft || "Incident signalé par le livreur.",
                        })
                      }
                    >
                      <AlertTriangle className="mr-1 h-3.5 w-3.5 text-amber-400" />{" "}
                      Signaler incident
                    </Button>
                  </div>

                  {/* Historique de la mission */}
                  {selected.trackingHistory.length > 0 && (
                    <div className="border-t border-[var(--color-border)] pt-3">
                      <p className="mb-2 font-semibold uppercase tracking-wider text-[var(--color-fg-muted)]">
                        Historique de la mission ({selected.trackingHistory.length})
                      </p>
                      <ol className="space-y-1.5 border-l border-[var(--color-border)] pl-3">
                        {[...selected.trackingHistory].reverse().slice(0, 6).map((evt, idx) => (
                          <li key={`${evt.at}-${idx}`}>
                            <span className="font-mono text-[10px] text-[var(--color-fg-muted)]">
                              {new Date(evt.at).toLocaleString("fr-FR")} · {evt.status}
                            </span>
                            <p className="text-[var(--color-fg)]">{evt.note}</p>
                          </li>
                        ))}
                      </ol>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
