"use client";

import * as React from "react";
import { ExternalLink, MapPin, Navigation, Radio, ShieldAlert } from "lucide-react";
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
  customerLocation?: { lat: number; lng: number } | null;
  shippingSummary: string;
  provider?: MapProviderId;
  showNavigationLinks?: boolean;
}

function haversineDistanceKm(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number }
): number {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const lat1 = (a.lat * Math.PI) / 180;
  const lat2 = (b.lat * Math.PI) / 180;
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

/**
 * Interactive Leaflet + OpenStreetMap component.
 * STRICT HONESTY RULE:
 * - Displays the customer's exact delivery pin (green) when customerLocation is present.
 * - Displays the live courier GPS marker (gold) ONLY when `hasLiveGps === true` and real coordinates exist.
 * - Draws a dashed route line + exact distance when both points exist.
 * - Otherwise displays the static Cameroon/region reference hub zone with an explicit disclaimer.
 */
export function DeliveryLeafletMap({
  referenceHub,
  hasLiveGps,
  gps,
  customerLocation = null,
  shippingSummary,
  provider = "openstreetmap",
  showNavigationLinks = false,
}: DeliveryLeafletMapProps) {
  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const [mapReady, setMapReady] = React.useState(false);

  const hasCourier = Boolean(hasLiveGps && gps);
  const hasCustomer = Boolean(customerLocation);

  const distanceLabel = React.useMemo(() => {
    if (!hasCourier || !gps || !customerLocation) return null;
    const km = haversineDistanceKm(gps, customerLocation);
    if (km < 1) {
      return `${Math.round(km * 1000)} m`;
    }
    return `${km.toFixed(1)} km`;
  }, [customerLocation, gps, hasCourier]);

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

      const centerLat =
        hasCourier && gps
          ? gps.lat
          : customerLocation
          ? customerLocation.lat
          : referenceHub.lat;
      const centerLng =
        hasCourier && gps
          ? gps.lng
          : customerLocation
          ? customerLocation.lng
          : referenceHub.lng;
      const zoom = hasCourier || hasCustomer ? 15 : referenceHub.zoom;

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

      const boundsPoints: Array<[number, number]> = [];

      if (customerLocation) {
        boundsPoints.push([customerLocation.lat, customerLocation.lng]);
        const customerMarker = L.circleMarker(
          [customerLocation.lat, customerLocation.lng],
          {
            radius: 11,
            color: "#10B981",
            fillColor: "#34D399",
            fillOpacity: 0.92,
            weight: 3,
          }
        )
          .addTo(mapInstance)
          .bindPopup(
            `<strong>Position exacte du client (destination)</strong><br/>${customerLocation.lat.toFixed(
              5
            )}, ${customerLocation.lng.toFixed(5)}`
          );
        if (!hasCourier) {
          customerMarker.openPopup();
        }
      }

      if (hasCourier && gps) {
        boundsPoints.push([gps.lat, gps.lng]);
        L.circleMarker([gps.lat, gps.lng], {
          radius: 10,
          color: "#D4AF37",
          fillColor: "#FACC15",
          fillOpacity: 0.92,
          weight: 3,
        })
          .addTo(mapInstance)
          .bindPopup(
            `<strong>Position GPS réelle du livreur</strong><br/>${gps.lat.toFixed(
              5
            )}, ${gps.lng.toFixed(5)}`
          )
          .openPopup();
      }

      if (hasCourier && gps && customerLocation) {
        L.polyline(
          [
            [gps.lat, gps.lng],
            [customerLocation.lat, customerLocation.lng],
          ],
          {
            color: "#D4AF37",
            weight: 3,
            dashArray: "8 6",
            opacity: 0.85,
          }
        ).addTo(mapInstance);
      }

      if (boundsPoints.length >= 2) {
        mapInstance.fitBounds(boundsPoints, { padding: [44, 44], maxZoom: 16 });
      } else if (boundsPoints.length === 0) {
        L.circle([referenceHub.lat, referenceHub.lng], {
          radius: 2500,
          color: "#D4AF37",
          fillColor: "#D4AF37",
          fillOpacity: 0.14,
          weight: 2,
        })
          .addTo(mapInstance)
          .bindPopup(
            `<strong>${referenceHub.labelFr}</strong><br/>Zone de livraison indicative — aucun repère GPS précis.`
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
  }, [customerLocation, gps, hasCourier, hasCustomer, provider, referenceHub]);

  const googleMapsUrl = customerLocation
    ? `https://www.google.com/maps/dir/?api=1&destination=${customerLocation.lat},${customerLocation.lng}`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        shippingSummary
      )}`;

  const osmUrl = customerLocation
    ? `https://www.openstreetmap.org/?mlat=${customerLocation.lat}&mlon=${customerLocation.lng}#map=16/${customerLocation.lat}/${customerLocation.lng}`
    : `https://www.openstreetmap.org/search?query=${encodeURIComponent(
        shippingSummary
      )}`;

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          {hasCustomer && (
            <Badge variant="success">
              <MapPin className="h-3 w-3" /> Position client épinglée (vert)
            </Badge>
          )}
          {hasCourier ? (
            <Badge variant="gold">
              <Radio className="h-3 w-3" /> GPS livreur en direct (or)
            </Badge>
          ) : (
            <Badge variant="neutral">
              <MapPin className="h-3 w-3" />
              {hasCustomer
                ? "Livreur en mode étapes"
                : `Zone ${referenceHub.labelFr}`}
            </Badge>
          )}
          {distanceLabel && (
            <Badge variant="gold">
              <Navigation className="h-3 w-3" /> Distance : {distanceLabel}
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
        className="h-80 w-full overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-elevated)]"
      >
        {!mapReady && (
          <div className="flex h-full items-center justify-center text-xs text-[var(--color-fg-muted)]">
            Chargement de la carte OpenStreetMap ({referenceHub.labelFr})...
          </div>
        )}
      </div>

      {showNavigationLinks && (
        <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
          <a
            href={googleMapsUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-[var(--color-gold)] px-3.5 font-semibold text-[#09090B] transition hover:brightness-110"
          >
            <Navigation className="h-3.5 w-3.5" />
            Itinéraire Google Maps
            <ExternalLink className="h-3 w-3" />
          </a>
          <a
            href={osmUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-[var(--color-border-strong)] px-3.5 font-medium text-[var(--color-fg)] hover:border-[var(--color-gold)]/50"
          >
            Ouvrir dans OpenStreetMap
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      )}

      {!hasCourier && !hasCustomer && (
        <p className="flex items-start gap-1.5 text-[11px] text-[var(--color-fg-muted)]">
          <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--color-gold-text)]" />
          <span>
            Transparence ZAPATA : aucun signal GPS en direct ni repère client n&apos;a été
            transmis pour cette commande. La carte indique la zone de référence réelle sans
            simuler de position GPS fictive.
          </span>
        </p>
      )}
    </div>
  );
}
