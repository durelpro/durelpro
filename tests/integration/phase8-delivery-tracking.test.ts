// @vitest-environment node
import { describe, expect, it } from "vitest";
import { DeliveryStatus, OrderStatus, RoleCode } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import {
  confirmOrderReceiptByCustomer,
  DeliveryAccessError,
  getOrderTrackingDetails,
  listCourierDeliveries,
  updateCourierDelivery,
} from "@/services/delivery";

describe("Phase 8 — Delivery Authorization, GPS Honesty, Incidents & Customer Receipt (PostgreSQL)", () => {
  it("isolates courier missions strictly, tracks real events & GPS honestly, notifies customer, and confirms receipt", async () => {
    const suffix = Date.now().toString();
    const [courierRole, customerRole] = await Promise.all([
      prisma.role.findUniqueOrThrow({ where: { code: RoleCode.COURIER } }),
      prisma.role.findUniqueOrThrow({ where: { code: RoleCode.CUSTOMER } }),
    ]);

    const [courierA, courierB, customer] = await Promise.all([
      prisma.user.create({
        data: {
          email: `courier-a-${suffix}@zapata.test`,
          name: "Jean Livreur",
          roleId: courierRole.id,
        },
      }),
      prisma.user.create({
        data: {
          email: `courier-b-${suffix}@zapata.test`,
          name: "Paul Autre",
          roleId: courierRole.id,
        },
      }),
      prisma.user.create({
        data: {
          email: `client-p8-${suffix}@zapata.test`,
          name: "Amina Cliente",
          roleId: customerRole.id,
        },
      }),
    ]);

    const orderNumber = `ZPT-P8-${suffix}`;
    const order = await prisma.order.create({
      data: {
        orderNumber,
        userId: customer.id,
        status: OrderStatus.PREPARING,
        subtotalXaf: 50000,
        discountXaf: 0,
        shippingXaf: 2500,
        totalXaf: 52500,
        customerName: "Amina Cliente",
        customerPhone: "+237 699 000 000",
        shippingSummary: "Coursier dédié — Douala & Yaoundé · Douala, Bonapriso, Cameroun",
        delivery: {
          create: {
            courierId: courierA.id,
            status: DeliveryStatus.ASSIGNED,
            hasLiveGps: false,
            trackingHistory: [
              {
                status: "ASSIGNED",
                at: new Date().toISOString(),
                note: "Livreur assigné à la commande.",
              },
            ],
          },
        },
      },
      include: { delivery: true },
    });

    const deliveryId = order.delivery!.id;

    try {
      // 1. Isolation stricte : courierA voit la mission, courierB ne la voit PAS et ne peut PAS la modifier
      const missionsA = await listCourierDeliveries(courierA.id, "COURIER");
      const missionsB = await listCourierDeliveries(courierB.id, "COURIER");
      expect(missionsA.some((m) => m.id === deliveryId)).toBe(true);
      expect(missionsB.some((m) => m.id === deliveryId)).toBe(false);

      await expect(
        updateCourierDelivery(deliveryId, courierB.id, "COURIER", {
          status: DeliveryStatus.IN_TRANSIT,
        })
      ).rejects.toBeInstanceOf(DeliveryAccessError);

      // 2. Avant tout signal GPS, hasLiveGps doit être STRICTEMENT false
      const trackingBefore = await getOrderTrackingDetails(orderNumber, customer.id);
      expect(trackingBefore?.delivery?.hasLiveGps).toBe(false);
      expect(trackingBefore?.delivery?.gps).toBeNull();
      expect(trackingBefore?.referenceHub.key).toBe("douala");

      // 3. CourierA passe en transit avec vraie coordonnée GPS -> commande passe à OUT_FOR_DELIVERY + notif client créée
      await updateCourierDelivery(deliveryId, courierA.id, "COURIER", {
        status: DeliveryStatus.IN_TRANSIT,
        gps: { lat: 4.0285, lng: 9.7012 },
      });

      const trackingTransit = await getOrderTrackingDetails(orderNumber, customer.id);
      expect(trackingTransit?.status).toBe(OrderStatus.OUT_FOR_DELIVERY);
      expect(trackingTransit?.delivery?.hasLiveGps).toBe(true);
      expect(trackingTransit?.delivery?.gps?.lat).toBeCloseTo(4.0285, 4);
      expect(trackingTransit?.canConfirmReceipt).toBe(true);

      // 4. Signalement d'incident persisté + notification cohérente
      await updateCourierDelivery(deliveryId, courierA.id, "COURIER", {
        status: DeliveryStatus.INCIDENT,
        incidentNote: "Pluie intense à Bonapriso, retard de 20 min.",
      });

      const notifCount = await prisma.notification.count({
        where: { userId: customer.id },
      });
      expect(notifCount).toBeGreaterThanOrEqual(2);

      // 5. Confirmation de réception par le client propriétaire (et rejet pour un autre utilisateur)
      await expect(
        confirmOrderReceiptByCustomer(orderNumber, courierB.id)
      ).rejects.toBeInstanceOf(DeliveryAccessError);

      const confirmed = await confirmOrderReceiptByCustomer(
        orderNumber,
        customer.id,
        "Colis bien reçu en parfait état."
      );
      expect(confirmed.status).toBe(OrderStatus.DELIVERED);
    } finally {
      await prisma.auditLog.deleteMany({
        where: { actorId: { in: [courierA.id, courierB.id, customer.id] } },
      });
      await prisma.notification.deleteMany({ where: { userId: customer.id } });
      await prisma.order.delete({ where: { id: order.id } });
      await prisma.user.deleteMany({
        where: { id: { in: [courierA.id, courierB.id, customer.id] } },
      });
    }
  });
});
