"use client";

import * as React from "react";
import { CheckCircle2, Clock, Radio, XCircle } from "lucide-react";
import type { DeliveryZoneHub } from "@/lib/maps/providers";
import { formatPrice } from "@/lib/currency";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { DeliveryLeafletMap } from "@/components/maps/DeliveryLeafletMap";

const TIMELINE_STEPS = [
  { status: "RECEIVED", label: "Commande reçue" },
  { status: "PAYMENT_CONFIRMED", label: "Paiement confirmé" },
  { status: "PREPARING", label: "Préparation" },
  { status: "SHIPPED", label: "Expédition" },
  { status: "OUT_FOR_DELIVERY", label: "En cours de livraison" },
  { status: "DELIVERED", label: "Livrée" },
] as const;

export interface TrackingViewData {
  orderNumber: string;
  status: string;
  statusLabelFr: string;
  createdAt: string;
  updatedAt: string;
  itemCount: number;
  totalXaf: number;
  customerDisplayName: string;
  shippingSummary: string;
  canConfirmReceipt: boolean;
  payment: { provider: string; status: string; mode: string } | null;
  delivery: {
    id: string;
    status: string;
    statusLabelFr: string;
    courierFirstName: string | null;
    estimatedAt: string | null;
    deliveredAt: string | null;
    confirmationNote: string | null;
    incidentNote: string | null;
    hasLiveGps: boolean;
    gps: { lat: number; lng: number } | null;
    customerLocation?: { lat: number; lng: number } | null;
    trackingHistory: Array<{ status: string; at: string; note: string }>;
  } | null;
  referenceHub: DeliveryZoneHub;
}

interface OrderTrackingViewProps {
  initialTracking: TrackingViewData;
}

export function OrderTrackingView({ initialTracking }: OrderTrackingViewProps) {
  const [tracking, setTracking] = React.useState<TrackingViewData>(initialTracking);
  const [sseConnected, setSseConnected] = React.useState(false);
  const [confirming, setConfirming] = React.useState(false);
  const [feedback, setFeedback] = React.useState<string | null>(null);

  const refreshTracking = React.useCallback(async () => {
    try {
      const res = await fetch(
        `/api/tracking/${encodeURIComponent(tracking.orderNumber)}`,
        { cache: "no-store" }
      );
      if (res.ok) {
        const data = (await res.json()) as { tracking?: TrackingViewData };
        if (data.tracking) setTracking(data.tracking);
      }
    } catch {
      // Silencieux en cas de perte réseau temporaire
    }
  }, [tracking.orderNumber]);

  React.useEffect(() => {
    if (typeof EventSource === "undefined") return;
    const source = new EventSource(
      `/api/realtime/orders/${encodeURIComponent(tracking.orderNumber)}`
    );

    source.addEventListener("connected", () => {
      setSseConnected(true);
    });

    source.addEventListener("update", () => {
      void refreshTracking();
    });

    source.onerror = () => {
      setSseConnected(false);
    };

    return () => {
      source.close();
    };
  }, [refreshTracking, tracking.orderNumber]);

  async function handleConfirmReceipt() {
    setConfirming(true);
    setFeedback(null);
    try {
      const res = await fetch(
        `/api/orders/${encodeURIComponent(tracking.orderNumber)}/confirm-receipt`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ note: "Réception confirmée depuis l'espace client." }),
        }
      );
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setFeedback(data.error ?? "Confirmation impossible.");
        return;
      }
      setFeedback("Réception confirmée ! Merci pour votre confiance.");
      await refreshTracking();
    } finally {
      setConfirming(false);
    }
  }

  const isCancelled = tracking.status === "CANCELLED";
  const currentIndex = TIMELINE_STEPS.findIndex(
    (step) => step.status === tracking.status
  );

  return (
    <div className="space-y-6">
      <Card variant="luxury">
        <CardHeader className="flex flex-wrap flex-row items-center justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-[var(--color-fg-muted)]">
              Suivi officiel ZAPATA
            </p>
            <CardTitle className="mt-1 font-mono text-xl text-[var(--color-gold-text)]">
              {tracking.orderNumber}
            </CardTitle>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={isCancelled ? "promo" : "gold"}>
              {tracking.statusLabelFr}
            </Badge>
            <Badge variant={sseConnected ? "success" : "neutral"}>
              <Radio className="h-3 w-3" />
              {sseConnected ? "Temps réel actif" : "Synchronisé"}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid gap-3 text-xs sm:grid-cols-3">
            <div>
              <span className="text-[var(--color-fg-muted)]">Client :</span>{" "}
              <strong className="text-[var(--color-fg)]">
                {tracking.customerDisplayName}
              </strong>
            </div>
            <div>
              <span className="text-[var(--color-fg-muted)]">Articles & Montant :</span>{" "}
              <strong className="tabular-nums text-[var(--color-fg)]">
                {tracking.itemCount} article(s) ·{" "}
                {formatPrice(tracking.totalXaf, "XAF", "fr")}
              </strong>
            </div>
            <div>
              <span className="text-[var(--color-fg-muted)]">Destination :</span>{" "}
              <strong className="text-[var(--color-fg)]">
                {tracking.shippingSummary}
              </strong>
            </div>
          </div>

          {isCancelled ? (
            <div className="flex items-center gap-2 rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-200">
              <XCircle className="h-4 w-4 shrink-0" />
              <span>Cette commande a été annulée.</span>
            </div>
          ) : (
            <ol className="grid gap-2 sm:grid-cols-6">
              {TIMELINE_STEPS.map((step, idx) => {
                const done = currentIndex >= idx;
                return (
                  <li
                    key={step.status}
                    className={`rounded-lg border p-2.5 text-center text-xs ${
                      done
                        ? "border-[var(--color-gold)]/50 bg-[var(--color-gold)]/10 text-[var(--color-fg)]"
                        : "border-[var(--color-border)] text-[var(--color-fg-muted)]"
                    }`}
                  >
                    <div className="mx-auto mb-1 flex h-5 w-5 items-center justify-center">
                      {done ? (
                        <CheckCircle2 className="h-4 w-4 text-[var(--color-gold-text)]" />
                      ) : (
                        <Clock className="h-4 w-4 opacity-50" />
                      )}
                    </div>
                    <span className="font-medium">{step.label}</span>
                  </li>
                );
              })}
            </ol>
          )}

          {tracking.delivery?.incidentNote && (
            <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-200">
              <strong>Incident signalé :</strong> {tracking.delivery.incidentNote}
            </div>
          )}

          {tracking.delivery?.confirmationNote && (
            <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3 text-xs text-emerald-200">
              <strong>Confirmation de réception :</strong>{" "}
              {tracking.delivery.confirmationNote}
            </div>
          )}

          {tracking.canConfirmReceipt && (
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button
                size="sm"
                onClick={handleConfirmReceipt}
                disabled={confirming}
              >
                {confirming
                  ? "Confirmation..."
                  : "Confirmer la réception de ma commande"}
              </Button>
            </div>
          )}

          {feedback && (
            <p className="text-xs text-[var(--color-gold-text)]" role="status">
              {feedback}
            </p>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              Carte de livraison (Leaflet · OpenStreetMap)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <DeliveryLeafletMap
              referenceHub={tracking.referenceHub}
              hasLiveGps={tracking.delivery?.hasLiveGps ?? false}
              gps={tracking.delivery?.gps ?? null}
              customerLocation={tracking.delivery?.customerLocation ?? null}
              shippingSummary={tracking.shippingSummary}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              Historique réel des événements (
              {tracking.delivery?.trackingHistory.length ?? 0})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {!tracking.delivery || tracking.delivery.trackingHistory.length === 0 ? (
              <p className="text-xs text-[var(--color-fg-muted)]">
                Aucun événement logistique enregistré au-delà de la création de commande.
              </p>
            ) : (
              <ol className="space-y-3 border-l border-[var(--color-border)] pl-4 text-xs">
                {[...tracking.delivery.trackingHistory].reverse().map((evt, i) => (
                  <li key={`${evt.at}-${i}`} className="relative">
                    <span className="absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full bg-[var(--color-gold)]" />
                    <div className="font-mono text-[11px] text-[var(--color-fg-muted)]">
                      {new Date(evt.at).toLocaleString("fr-FR")} · {evt.status}
                    </div>
                    <p className="mt-0.5 text-[var(--color-fg)]">{evt.note}</p>
                  </li>
                ))}
              </ol>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
