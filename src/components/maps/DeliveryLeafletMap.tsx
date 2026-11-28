"use client";

import * as React from "react";
import { MapPin, Radio, ShieldAlert } from "lucide-react";
import {
  getMapTileConfig,
  type DeliveryZoneHub,
  type MapProviderId,
} from "@/lib/maps/providers";
import { Badge } from "@/components/ui/Badge";

interface DeliveryLeafletMapProps {
  referenceHub: DeliveryZoneHub;
  hasLiveGps: boolean;
  gps: { lat: number; lng: number } | null;
  shippingSummary: string;
  provider?: MapProviderId;
}

/**
 * Interactive Leaflet + OpenStreetMap component.
 * STRICT HONESTY RULE:
 * - Only displays a live courier GPS marker when `hasLiveGps === true` and real coordinates exist.
 * - Otherwise displays the static Cameroon/region reference hub zone with an explicit disclaimer.
 */
export function DeliveryLeafletMap({
  referenceHub,
  hasLiveGps,
  gps,
  shippingSummary,
  provider = "openstreetmap",
}: DeliveryLeafletMapProps) {
  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const [mapReady, setMapReady] = React.useState(false);

  React.useEffect(() => {
    let cancelled = false;
    let mapInstance: import("leaflet").Map | null = null;

    async function initMap() {
      if (!containerRef.current) return;
      const L = await import("leaflet");
      if (cancelled || !containerRef.current) return;

      // Inject Leaflet stylesheet cleanly once on the client
      if (!document.getElementById("zapata-leaflet-css")) {
        const link = document.createElement("link");
        link.id = "zapata-leaflet-css";
        link.rel = "stylesheet";
        link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
        document.head.appendChild(link);
      }

      const centerLat = hasLiveGps && gps ? gps.lat : referenceHub.lat;
      const centerLng = hasLiveGps && gps ? gps.lng : referenceHub.lng;
      const zoom = hasLiveGps && gps ? 15 : referenceHub.zoom;

      mapInstance = L.map(containerRef.current, {
        center: [centerLat, centerLng],
        zoom,
        scrollWheelZoom: false,
      });

      const tileConfig = getMapTileConfig(provider);
      L.tileLayer(tileConfig.tileUrl, {
        attribution: tileConfig.attribution,
        maxZoom: tileConfig.maxZoom,
      }).addTo(mapInstance);

      if (hasLiveGps && gps) {
        L.circleMarker([gps.lat, gps.lng], {
          radius: 10,
          color: "#D4AF37",
          fillColor: "#FACC15",
          fillOpacity: 0.9,
          weight: 3,
        })
          .addTo(mapInstance)
          .bindPopup(
            `<strong>Position GPS réelle transmise par le livreur</strong><br/>${gps.lat.toFixed(
              5
            )}, ${gps.lng.toFixed(5)}`
          )
          .openPopup();
      } else {
        L.circle([referenceHub.lat, referenceHub.lng], {
          radius: 2500,
          color: "#D4AF37",
          fillColor: "#D4AF37",
          fillOpacity: 0.14,
          weight: 2,
        })
          .addTo(mapInstance)
          .bindPopup(
            `<strong>${referenceHub.labelFr}</strong><br/>Zone de livraison indicative — aucun signal GPS en direct.`
          )
          .openPopup();
      }

      setMapReady(true);
    }

    void initMap();

    return () => {
      cancelled = true;
      if (mapInstance) {
        mapInstance.remove();
        mapInstance = null;
      }
    };
  }, [gps, hasLiveGps, provider, referenceHub]);

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2">
          {hasLiveGps && gps ? (
            <Badge variant="success">
              <Radio className="h-3 w-3" /> Signal GPS réel transmis par le livreur
            </Badge>
          ) : (
            <Badge variant="neutral">
              <MapPin className="h-3 w-3" /> Suivi par étapes — Zone {referenceHub.labelFr}
            </Badge>
          )}
        </div>
        <span className="text-[11px] text-[var(--color-fg-muted)]">
          Carte Leaflet · OpenStreetMap
        </span>
      </div>

      <div
        ref={containerRef}
        aria-label={`Carte de suivi pour ${shippingSummary}`}
        className="h-72 w-full overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-elevated)]"
      >
        {!mapReady && (
          <div className="flex h-full items-center justify-center text-xs text-[var(--color-fg-muted)]">
            Chargement de la carte OpenStreetMap ({referenceHub.labelFr})...
          </div>
        )}
      </div>

      {!hasLiveGps && (
        <p className="flex items-start gap-1.5 text-[11px] text-[var(--color-fg-muted)]">
          <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--color-gold-text)]" />
          <span>
            Transparence ZAPATA : aucun signal GPS en direct n&apos;a été transmis par le
            livreur pour cette étape. La carte indique la zone de référence réelle sans
            simuler de position GPS fictive.
          </span>
        </p>
      )}
    </div>
  );
}
