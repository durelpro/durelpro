"use client";

import * as React from "react";
import { Crosshair, MapPin, Trash2 } from "lucide-react";
import { getMapTileConfig, resolveReferenceHub } from "@/lib/maps/providers";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

interface LocationPickerMapProps {
  cityHint: string;
  value: { lat: number; lng: number } | null;
  onChange: (coords: { lat: number; lng: number } | null) => void;
}

/**
 * Interactive Leaflet + OpenStreetMap picker allowing customers at checkout
 * to share their real GPS position or tap directly on the map so the courier
 * can see their exact delivery point.
 */
export function LocationPickerMap({
  cityHint,
  value,
  onChange,
}: LocationPickerMapProps) {
  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const mapRef = React.useRef<import("leaflet").Map | null>(null);
  const markerRef = React.useRef<import("leaflet").CircleMarker | null>(null);
  const onChangeRef = React.useRef(onChange);
  onChangeRef.current = onChange;

  const [locating, setLocating] = React.useState(false);
  const [geoNotice, setGeoNotice] = React.useState<string | null>(null);

  const hub = React.useMemo(() => resolveReferenceHub(cityHint), [cityHint]);

  React.useEffect(() => {
    let cancelled = false;

    async function init() {
      if (!containerRef.current) return;
      const L = await import("leaflet");
      if (cancelled || !containerRef.current) return;

      if (!document.getElementById("zapata-leaflet-css")) {
        const link = document.createElement("link");
        link.id = "zapata-leaflet-css";
        link.rel = "stylesheet";
        link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
        document.head.appendChild(link);
      }

      const initialLat = value?.lat ?? hub.lat;
      const initialLng = value?.lng ?? hub.lng;
      const initialZoom = value ? 15 : hub.zoom;

      const map = L.map(containerRef.current, {
        center: [initialLat, initialLng],
        zoom: initialZoom,
        scrollWheelZoom: false,
      });

      const tileConfig = getMapTileConfig("openstreetmap");
      L.tileLayer(tileConfig.tileUrl, {
        attribution: tileConfig.attribution,
        maxZoom: tileConfig.maxZoom,
      }).addTo(map);

      if (value) {
        markerRef.current = L.circleMarker([value.lat, value.lng], {
          radius: 10,
          color: "#10B981",
          fillColor: "#34D399",
          fillOpacity: 0.9,
          weight: 3,
        })
          .addTo(map)
          .bindPopup("<strong>Votre point de livraison</strong>")
          .openPopup();
      }

      map.on("click", (evt: import("leaflet").LeafletMouseEvent) => {
        const next = {
          lat: Number(evt.latlng.lat.toFixed(6)),
          lng: Number(evt.latlng.lng.toFixed(6)),
        };
        if (markerRef.current) {
          markerRef.current.setLatLng([next.lat, next.lng]);
        } else {
          markerRef.current = L.circleMarker([next.lat, next.lng], {
            radius: 10,
            color: "#10B981",
            fillColor: "#34D399",
            fillOpacity: 0.9,
            weight: 3,
          })
            .addTo(map)
            .bindPopup("<strong>Votre point de livraison</strong>")
            .openPopup();
        }
        setGeoNotice(null);
        onChangeRef.current(next);
      });

      mapRef.current = map;
    }

    void init();

    return () => {
      cancelled = true;
      markerRef.current = null;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
    // Re-center map when the selected city hub changes and no pin is set yet
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hub.lat, hub.lng, hub.zoom]);

  React.useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    async function syncPin() {
      const L = await import("leaflet");
      if (!mapRef.current) return;

      if (!value) {
        if (markerRef.current) {
          markerRef.current.remove();
          markerRef.current = null;
        }
        return;
      }

      if (markerRef.current) {
        markerRef.current.setLatLng([value.lat, value.lng]);
      } else {
        markerRef.current = L.circleMarker([value.lat, value.lng], {
          radius: 10,
          color: "#10B981",
          fillColor: "#34D399",
          fillOpacity: 0.9,
          weight: 3,
        })
          .addTo(mapRef.current)
          .bindPopup("<strong>Votre point de livraison</strong>")
          .openPopup();
      }
      mapRef.current.setView([value.lat, value.lng], Math.max(mapRef.current.getZoom(), 15));
    }

    void syncPin();
  }, [value]);

  function handleUseMyGps() {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setGeoNotice(
        "La géolocalisation n'est pas disponible sur ce navigateur. Cliquez directement sur la carte pour placer votre repère."
      );
      return;
    }

    setLocating(true);
    setGeoNotice("Acquisition de votre position GPS exacte...");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        setGeoNotice("Position GPS enregistrée pour votre livreur.");
        onChange({
          lat: Number(pos.coords.latitude.toFixed(6)),
          lng: Number(pos.coords.longitude.toFixed(6)),
        });
      },
      () => {
        setLocating(false);
        setGeoNotice(
          "Autorisation GPS refusée. Vous pouvez simplement cliquer sur la carte pour indiquer votre point de livraison."
        );
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  return (
    <div className="space-y-3 rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-bg-subtle)] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--color-gold-text)]">
            <MapPin className="h-4 w-4" />
            Position exacte sur la carte (recommandé pour le livreur)
          </p>
          <p className="mt-0.5 text-[11px] text-[var(--color-fg-muted)]">
            Cliquez sur votre quartier/maison sur la carte ou utilisez votre GPS pour que le
            livreur vous retrouve rapidement.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            size="sm"
            variant="secondary"
            disabled={locating}
            onClick={handleUseMyGps}
          >
            <Crosshair className="mr-1.5 h-3.5 w-3.5" />
            {locating ? "Localisation..." : "Ma position GPS"}
          </Button>
          {value && (
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => {
                setGeoNotice(null);
                onChange(null);
              }}
            >
              <Trash2 className="mr-1 h-3.5 w-3.5" /> Effacer
            </Button>
          )}
        </div>
      </div>

      <div
        ref={containerRef}
        aria-label="Carte interactive pour choisir votre point de livraison"
        className="h-60 w-full overflow-hidden rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)]"
      />

      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
        {value ? (
          <Badge variant="success">
            Repère client enregistré : {value.lat.toFixed(5)}, {value.lng.toFixed(5)}
          </Badge>
        ) : (
          <span className="text-[var(--color-fg-muted)]">
            Aucun repère GPS placé (facultatif — le livreur utilisera votre adresse textuelle).
          </span>
        )}
        {geoNotice && <span className="text-[var(--color-gold-text)]">{geoNotice}</span>}
      </div>
    </div>
  );
}
