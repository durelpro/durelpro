export type MapProviderId = "openstreetmap" | "carto_dark" | "mapbox";

export interface MapTileConfig {
  readonly provider: MapProviderId;
  readonly tileUrl: string;
  readonly attribution: string;
  readonly maxZoom: number;
}

export interface DeliveryZoneHub {
  readonly key: string;
  readonly labelFr: string;
  readonly lat: number;
  readonly lng: number;
  readonly zoom: number;
}

export const CAMEROON_DELIVERY_HUBS: readonly DeliveryZoneHub[] = [
  { key: "douala", labelFr: "Douala — Hub ZAPATA Cameroun", lat: 4.0511, lng: 9.7679, zoom: 12 },
  { key: "yaounde", labelFr: "Yaoundé — Zone Centre", lat: 3.848, lng: 11.5021, zoom: 12 },
  { key: "bafoussam", labelFr: "Bafoussam — Ouest", lat: 5.4778, lng: 10.4176, zoom: 12 },
  { key: "kribi", labelFr: "Kribi — Sud", lat: 2.9373, lng: 9.9077, zoom: 12 },
  { key: "limbe", labelFr: "Limbé — Sud-Ouest", lat: 4.0242, lng: 9.2149, zoom: 12 },
  { key: "garoua", labelFr: "Garoua — Nord", lat: 9.3014, lng: 13.3977, zoom: 12 },
  { key: "bamenda", labelFr: "Bamenda — Nord-Ouest", lat: 5.9631, lng: 10.1591, zoom: 12 },
  { key: "paris", labelFr: "Europe — Expédition internationale", lat: 48.8566, lng: 2.3522, zoom: 6 },
];

/**
 * Resolves the active map tile provider behind an interchangeable abstraction.
 * Defaults strictly to OpenStreetMap (no API key required).
 */
export function getMapTileConfig(preferred?: MapProviderId): MapTileConfig {
  const mapboxToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;
  if (preferred === "mapbox" && mapboxToken) {
    return {
      provider: "mapbox",
      tileUrl: `https://api.mapbox.com/styles/v1/mapbox/dark-v11/tiles/{z}/{x}/{y}?access_token=${mapboxToken}`,
      attribution: "© Mapbox © OpenStreetMap",
      maxZoom: 18,
    };
  }

  if (preferred === "carto_dark") {
    return {
      provider: "carto_dark",
      tileUrl: "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
      attribution: "© OpenStreetMap contributors © CARTO",
      maxZoom: 19,
    };
  }

  return {
    provider: "openstreetmap",
    tileUrl: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
    attribution: "© OpenStreetMap contributors",
    maxZoom: 19,
  };
}

/**
 * Matches an order's shipping summary text to a reference hub for zone display.
 * Never represents a live courier GPS fix — strictly a static reference hub.
 */
export function resolveReferenceHub(shippingSummary?: string | null): DeliveryZoneHub {
  const normalized = (shippingSummary ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

  for (const hub of CAMEROON_DELIVERY_HUBS) {
    if (normalized.includes(hub.key)) {
      return hub;
    }
  }

  if (normalized.includes("europe") || normalized.includes("france") || normalized.includes("belgique")) {
    return CAMEROON_DELIVERY_HUBS[CAMEROON_DELIVERY_HUBS.length - 1]!;
  }

  return CAMEROON_DELIVERY_HUBS[0]!;
}
