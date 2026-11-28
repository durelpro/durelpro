import { describe, expect, it } from "vitest";
import { getMapTileConfig, resolveReferenceHub } from "@/lib/maps/providers";
import { courierUpdateDeliverySchema } from "@/lib/validation/phase8";
import { getRealtimeTransport } from "@/services/realtime";
import { calculateShippingFeeXaf, resolveShippingOptions } from "@/services/shipping";

describe("Phase 8 — Maps Abstraction, GPS Validation, Shipping Overrides & Realtime SSE", () => {
  it("defaults to OpenStreetMap and resolves Cameroon/Europe reference hubs honestly", () => {
    const osm = getMapTileConfig();
    expect(osm.provider).toBe("openstreetmap");
    expect(osm.tileUrl).toContain("tile.openstreetmap.org");

    const yaounde = resolveReferenceHub("Coursier dédié · Yaoundé, Bastos, Cameroun");
    expect(yaounde.key).toBe("yaounde");

    const europe = resolveReferenceHub("Expédition internationale · Paris, Europe");
    expect(europe.key).toBe("paris");
  });

  it("strictly validates GPS coordinate bounds and courier payloads", () => {
    expect(
      courierUpdateDeliverySchema.safeParse({
        status: "IN_TRANSIT",
        gps: { lat: 4.0511, lng: 9.7679 },
      }).success
    ).toBe(true);

    expect(
      courierUpdateDeliverySchema.safeParse({
        gps: { lat: 120, lng: 9.7679 },
      }).success
    ).toBe(false);
  });

  it("publishes and delivers realtime order updates through the transport abstraction", () => {
    const transport = getRealtimeTransport();
    const received: string[] = [];
    const unsub = transport.subscribeOrder("ZPT-TEST-1", (evt) => {
      received.push(`${evt.type}:${evt.orderStatus}`);
    });

    transport.publishOrderUpdate({
      type: "DELIVERY_UPDATED",
      orderNumber: "ZPT-TEST-1",
      orderStatus: "OUT_FOR_DELIVERY",
      deliveryStatus: "IN_TRANSIT",
      hasLiveGps: false,
      timestamp: new Date().toISOString(),
    });
    unsub();

    expect(received).toEqual(["DELIVERY_UPDATED:OUT_FOR_DELIVERY"]);
  });

  it("applies administrable StoreSettings shipping overrides server-side", () => {
    const custom = resolveShippingOptions({
      CAMEROON_MAJOR: { feeXaf: 3500, freeAboveXaf: 100000, enabled: true },
    });
    expect(calculateShippingFeeXaf("CAMEROON_MAJOR", 50000, custom)).toBe(3500);
    expect(calculateShippingFeeXaf("CAMEROON_MAJOR", 100000, custom)).toBe(0);
  });
});
