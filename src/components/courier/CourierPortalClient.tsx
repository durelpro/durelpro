"use client";

import * as React from "react";
import { AlertTriangle, CheckCircle2, MapPin, Navigation, PackageCheck, Truck } from "lucide-react";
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
  };
}

interface CourierPortalClientProps {
  role: string;
  userEmail: string;
  initialDeliveries: CourierMission[];
}

export function CourierPortalClient({
  role,
  userEmail,
  initialDeliveries,
}: CourierPortalClientProps) {
  const [missions, setMissions] = React.useState<CourierMission[]>(initialDeliveries);
  const [selectedId, setSelectedId] = React.useState<string | null>(
    initialDeliveries[0]?.id ?? null
  );
  const [noteDraft, setNoteDraft] = React.useState("");
  const [statusMessage, setStatusMessage] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);

  const selected = missions.find((m) => m.id === selectedId) ?? missions[0] ?? null;

  async function refreshMissions() {
    const res = await fetch("/api/courier/deliveries", { cache: "no-store" });
    if (res.ok) {
      const data = (await res.json()) as { deliveries?: CourierMission[] };
      setMissions(data.deliveries ?? []);
    }
  }

  async function updateMission(
    deliveryId: string,
    payload: {
      status?: "PICKED_UP" | "IN_TRANSIT" | "DELIVERED" | "INCIDENT";
      confirmationNote?: string;
      incidentNote?: string;
      gps?: { lat: number; lng: number };
    }
  ) {
    setBusy(true);
    setStatusMessage(null);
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
      setStatusMessage("Mission mise à jour et synchronisée avec le client.");
      setNoteDraft("");
      await refreshMissions();
    } finally {
      setBusy(false);
    }
  }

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

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-border)] pb-4">
        <div>
          <Badge variant="gold">Espace Livreur ZAPATA · {role}</Badge>
          <h1 className="mt-2 font-display text-3xl font-semibold">
            Missions de livraison autorisées
          </h1>
          <p className="text-xs text-[var(--color-fg-muted)]">
            {userEmail} · Vous ne voyez que les missions autorisées par votre rôle.
          </p>
        </div>
      </div>

      {statusMessage && (
        <div
          role="status"
          className="rounded-xl border border-[var(--color-gold)]/40 bg-[var(--color-gold)]/10 px-4 py-3 text-xs"
        >
          {statusMessage}
        </div>
      )}

      {missions.length === 0 ? (
        <Card>
          <CardContent className="py-10 text-center text-sm text-[var(--color-fg-muted)]">
            Aucune mission de livraison assignée pour le moment.
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
          <div className="space-y-3">
            {missions.map((m) => {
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
                    <Badge variant="neutral">{m.status}</Badge>
                  </div>
                  <p className="mt-1 text-sm font-medium">{m.order.customerName}</p>
                  <p className="mt-0.5 line-clamp-2 text-xs text-[var(--color-fg-muted)]">
                    {m.order.shippingSummary ?? m.referenceHub.labelFr}
                  </p>
                </button>
              );
            })}
          </div>

          {selected && (
            <div className="space-y-6">
              <Card variant="luxury">
                <CardHeader>
                  <CardTitle className="flex flex-wrap items-center justify-between gap-2 text-base">
                    <span className="font-mono text-[var(--color-gold-text)]">
                      {selected.order.orderNumber}
                    </span>
                    <Badge variant="gold">{selected.statusLabelFr}</Badge>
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
                      <span className="text-[var(--color-fg-muted)]">Total :</span>{" "}
                      <strong className="tabular-nums">
                        {formatPrice(selected.order.totalXaf, "XAF", "fr")}
                      </strong>{" "}
                      ({selected.order.itemCount} article(s))
                    </div>
                    <div className="sm:col-span-2">
                      <span className="text-[var(--color-fg-muted)]">Adresse :</span>{" "}
                      <strong>{selected.order.shippingSummary}</strong>
                    </div>
                  </div>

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
                    <Button
                      size="sm"
                      variant="ghost"
                      disabled={busy}
                      onClick={() => transmitRealGps(selected.id)}
                    >
                      <Navigation className="mr-1 h-3.5 w-3.5 text-[var(--color-gold-text)]" />
                      Transmettre ma position GPS réelle
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <MapPin className="h-4 w-4 text-[var(--color-gold-text)]" />
                    Carte OpenStreetMap de la mission
                  </CardTitle>
                </CardHeader>
                <CardContent>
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
                    shippingSummary={
                      selected.order.shippingSummary ?? selected.referenceHub.labelFr
                    }
                  />
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
