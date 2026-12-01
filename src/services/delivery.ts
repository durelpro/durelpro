import { DeliveryStatus, OrderStatus, Prisma } from "@prisma/client";
import type { AppRoleCode } from "@/lib/auth/rbac";
import { prisma } from "@/lib/db/prisma";
import { resolveReferenceHub } from "@/lib/maps/providers";
import type { CourierUpdateDeliveryInput } from "@/lib/validation/phase8";
import { awardLoyaltyForConfirmedOrder } from "./loyalty";
import { getRealtimeTransport } from "./realtime";

const TX_OPTIONS = { maxWait: 10000, timeout: 20000 } as const;

export class DeliveryAccessError extends Error {
  readonly statusCode: number;

  constructor(message: string, statusCode = 403) {
    super(message);
    this.name = "DeliveryAccessError";
    this.statusCode = statusCode;
  }
}

export interface TrackingEventRecord {
  status: string;
  at: string;
  note: string;
}

export const ORDER_STATUS_STEPS: ReadonlyArray<{
  status: OrderStatus;
  labelFr: string;
  labelEn: string;
}> = [
  { status: OrderStatus.RECEIVED, labelFr: "Commande reçue", labelEn: "Order received" },
  {
    status: OrderStatus.PAYMENT_CONFIRMED,
    labelFr: "Paiement confirmé",
    labelEn: "Payment confirmed",
  },
  { status: OrderStatus.PREPARING, labelFr: "Préparation", labelEn: "Preparing" },
  { status: OrderStatus.SHIPPED, labelFr: "Expédition", labelEn: "Shipped" },
  {
    status: OrderStatus.OUT_FOR_DELIVERY,
    labelFr: "En cours de livraison",
    labelEn: "Out for delivery",
  },
  { status: OrderStatus.DELIVERED, labelFr: "Livrée", labelEn: "Delivered" },
];

export const ORDER_STATUS_LABELS_FR: Record<OrderStatus, string> = {
  RECEIVED: "Commande reçue",
  PAYMENT_CONFIRMED: "Paiement confirmé",
  PREPARING: "Préparation",
  SHIPPED: "Expédition",
  OUT_FOR_DELIVERY: "En cours de livraison",
  DELIVERED: "Livrée",
  CANCELLED: "Annulée",
};

export const DELIVERY_STATUS_LABELS_FR: Record<DeliveryStatus, string> = {
  PENDING_ASSIGNMENT: "En attente d'attribution livreur",
  ASSIGNED: "Livreur assigné",
  PICKED_UP: "Colis pris en charge",
  IN_TRANSIT: "En cours d'acheminement",
  DELIVERED: "Livré & confirmé",
  INCIDENT: "Incident signalé",
  CANCELLED: "Annulée",
};

function parseTrackingHistory(raw: unknown): TrackingEventRecord[] {
  if (!Array.isArray(raw)) return [];
  const parsed: TrackingEventRecord[] = [];
  for (const entry of raw) {
    if (entry && typeof entry === "object") {
      const rec = entry as Record<string, unknown>;
      const at =
        typeof rec.at === "string"
          ? rec.at
          : typeof rec.timestamp === "string"
          ? rec.timestamp
          : new Date().toISOString();
      const note =
        typeof rec.note === "string"
          ? rec.note
          : typeof rec.label === "string"
          ? rec.label
          : "";
      parsed.push({
        status: typeof rec.status === "string" ? rec.status : "INFO",
        at,
        note,
      });
    }
  }
  return parsed;
}

function maskCustomerName(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length <= 1) return parts[0] ?? "Client";
  return `${parts[0]} ${parts[1]?.[0] ?? ""}.`;
}

export async function getOrderTrackingDetails(
  orderNumber: string,
  requesterUserId?: string | null
) {
  const normalized = orderNumber.trim().toUpperCase();
  const order = await prisma.order.findUnique({
    where: { orderNumber: normalized },
    include: {
      delivery: {
        include: {
          courier: { select: { name: true } },
        },
      },
      payments: {
        orderBy: { createdAt: "desc" },
        take: 1,
        select: { provider: true, status: true, mode: true },
      },
      _count: { select: { items: true } },
    },
  });

  if (!order) return null;

  const isOwner = Boolean(requesterUserId && order.userId === requesterUserId);
  const delivery = order.delivery;
  const hub = resolveReferenceHub(order.shippingSummary);
  const hasRealGps = Boolean(
    delivery?.hasLiveGps &&
      typeof delivery.lastKnownLat === "number" &&
      typeof delivery.lastKnownLng === "number"
  );
  const hasCustomerLocation = Boolean(
    delivery &&
      typeof delivery.customerLat === "number" &&
      typeof delivery.customerLng === "number"
  );

  return {
    orderNumber: order.orderNumber,
    status: order.status,
    statusLabelFr: ORDER_STATUS_LABELS_FR[order.status],
    createdAt: order.createdAt.toISOString(),
    updatedAt: order.updatedAt.toISOString(),
    itemCount: order._count.items,
    totalXaf: order.totalXaf,
    customerDisplayName: isOwner ? order.customerName : maskCustomerName(order.customerName),
    shippingSummary: order.shippingSummary ?? hub.labelFr,
    payment: order.payments[0] ?? null,
    canConfirmReceipt:
      isOwner &&
      (order.status === OrderStatus.OUT_FOR_DELIVERY ||
        order.status === OrderStatus.SHIPPED),
    delivery: delivery
      ? {
          id: delivery.id,
          status: delivery.status,
          statusLabelFr: DELIVERY_STATUS_LABELS_FR[delivery.status],
          courierFirstName: delivery.courier?.name?.split(" ")[0] ?? null,
          estimatedAt: delivery.estimatedAt?.toISOString() ?? null,
          deliveredAt: delivery.deliveredAt?.toISOString() ?? null,
          confirmationNote: delivery.confirmationNote,
          incidentNote: delivery.incidentNote,
          hasLiveGps: hasRealGps,
          gps: hasRealGps
            ? {
                lat: delivery.lastKnownLat as number,
                lng: delivery.lastKnownLng as number,
              }
            : null,
          customerLocation:
            isOwner && hasCustomerLocation
              ? {
                  lat: delivery.customerLat as number,
                  lng: delivery.customerLng as number,
                }
              : null,
          trackingHistory: parseTrackingHistory(delivery.trackingHistory),
        }
      : null,
    referenceHub: hub,
  };
}

export async function listCourierDeliveries(
  userId: string,
  role: AppRoleCode
) {
  const canSeeAll = role === "OWNER" || role === "MANAGER";

  const deliveries = await prisma.delivery.findMany({
    where: canSeeAll ? undefined : { courierId: userId },
    orderBy: [{ updatedAt: "desc" }],
    take: 80,
    include: {
      order: {
        select: {
          id: true,
          orderNumber: true,
          status: true,
          customerName: true,
          customerPhone: true,
          shippingSummary: true,
          totalXaf: true,
          notes: true,
          items: {
            select: {
              id: true,
              productName: true,
              colorName: true,
              size: true,
              quantity: true,
            },
          },
          _count: { select: { items: true } },
        },
      },
      courier: { select: { id: true, name: true, email: true } },
    },
  });

  return deliveries.map((d) => ({
    id: d.id,
    status: d.status,
    statusLabelFr: DELIVERY_STATUS_LABELS_FR[d.status],
    courierId: d.courierId,
    courierName: d.courier?.name ?? d.courier?.email ?? null,
    estimatedAt: d.estimatedAt?.toISOString() ?? null,
    deliveredAt: d.deliveredAt?.toISOString() ?? null,
    confirmationNote: d.confirmationNote,
    incidentNote: d.incidentNote,
    hasLiveGps: d.hasLiveGps,
    lastKnownLat: d.lastKnownLat,
    lastKnownLng: d.lastKnownLng,
    customerLocation:
      typeof d.customerLat === "number" && typeof d.customerLng === "number"
        ? { lat: d.customerLat, lng: d.customerLng }
        : null,
    trackingHistory: parseTrackingHistory(d.trackingHistory),
    referenceHub: resolveReferenceHub(d.order.shippingSummary),
    order: {
      id: d.order.id,
      orderNumber: d.order.orderNumber,
      status: d.order.status,
      customerName: d.order.customerName,
      customerPhone: d.order.customerPhone,
      shippingSummary: d.order.shippingSummary,
      totalXaf: d.order.totalXaf,
      notes: d.order.notes,
      itemCount: d.order._count.items,
      items: d.order.items,
    },
  }));
}

export async function updateCourierDelivery(
  deliveryId: string,
  actorId: string,
  actorRole: AppRoleCode,
  input: CourierUpdateDeliveryInput
) {
  const result = await prisma.$transaction(async (tx) => {
    const existing = await tx.delivery.findUnique({
      where: { id: deliveryId },
      include: { order: true },
    });

    if (!existing) {
      throw new DeliveryAccessError("Mission de livraison introuvable.", 404);
    }

    const canManageAll = actorRole === "OWNER" || actorRole === "MANAGER";
    if (!canManageAll && existing.courierId !== actorId) {
      throw new DeliveryAccessError(
        "Accès refusé : cette mission de livraison n'est pas assignée à votre compte.",
        403
      );
    }

    if (existing.status === DeliveryStatus.CANCELLED) {
      throw new DeliveryAccessError(
        "Impossible de modifier une livraison annulée.",
        409
      );
    }

    const nextStatus = input.status ?? existing.status;
    const history = parseTrackingHistory(existing.trackingHistory);
    const nowIso = new Date().toISOString();

    const eventNote =
      input.incidentNote ||
      input.confirmationNote ||
      (input.gps
        ? `Position GPS réelle transmise (${input.gps.lat.toFixed(4)}, ${input.gps.lng.toFixed(4)})`
        : DELIVERY_STATUS_LABELS_FR[nextStatus]);

    const nextHistory: TrackingEventRecord[] = [
      ...history,
      {
        status: nextStatus,
        at: nowIso,
        note: eventNote,
      },
    ];

    const updatedDelivery = await tx.delivery.update({
      where: { id: deliveryId },
      data: {
        status: nextStatus,
        ...(input.confirmationNote !== undefined
          ? { confirmationNote: input.confirmationNote }
          : {}),
        ...(input.incidentNote !== undefined
          ? { incidentNote: input.incidentNote }
          : {}),
        ...(nextStatus === DeliveryStatus.DELIVERED ? { deliveredAt: new Date() } : {}),
        ...(input.gps
          ? {
              hasLiveGps: true,
              lastKnownLat: input.gps.lat,
              lastKnownLng: input.gps.lng,
            }
          : {}),
        trackingHistory: nextHistory as unknown as Prisma.InputJsonValue,
      },
    });

    let nextOrderStatus = existing.order.status;
    if (nextStatus === DeliveryStatus.PICKED_UP && existing.order.status !== OrderStatus.DELIVERED) {
      nextOrderStatus = OrderStatus.SHIPPED;
    } else if (nextStatus === DeliveryStatus.IN_TRANSIT) {
      nextOrderStatus = OrderStatus.OUT_FOR_DELIVERY;
    } else if (nextStatus === DeliveryStatus.DELIVERED) {
      nextOrderStatus = OrderStatus.DELIVERED;
    }

    if (nextOrderStatus !== existing.order.status) {
      await tx.order.update({
        where: { id: existing.orderId },
        data: { status: nextOrderStatus },
      });
    }

    if (existing.order.userId) {
      await tx.notification.create({
        data: {
          userId: existing.order.userId,
          title:
            nextStatus === DeliveryStatus.INCIDENT
              ? `Incident livraison — ${existing.order.orderNumber}`
              : `Suivi livraison ${existing.order.orderNumber} : ${DELIVERY_STATUS_LABELS_FR[nextStatus]}`,
          body: eventNote,
          linkUrl: `/suivi?commande=${existing.order.orderNumber}`,
        },
      });
    }

    await tx.auditLog.create({
      data: {
        actorId,
        action:
          nextStatus === DeliveryStatus.INCIDENT
            ? "DELIVERY_INCIDENT_REPORTED"
            : "COURIER_DELIVERY_UPDATED",
        entity: "Delivery",
        entityId: deliveryId,
        metadata: {
          orderNumber: existing.order.orderNumber,
          previousStatus: existing.status,
          nextStatus,
          gpsTransmitted: Boolean(input.gps),
        },
      },
    });

    return {
      delivery: updatedDelivery,
      orderNumber: existing.order.orderNumber,
      orderStatus: nextOrderStatus,
    };
  }, TX_OPTIONS);

  getRealtimeTransport().publishOrderUpdate({
    type: "DELIVERY_UPDATED",
    orderNumber: result.orderNumber,
    orderStatus: result.orderStatus,
    deliveryStatus: result.delivery.status,
    hasLiveGps: result.delivery.hasLiveGps,
    timestamp: new Date().toISOString(),
  });

  return result;
}

export async function confirmOrderReceiptByCustomer(
  orderNumber: string,
  userId: string,
  note?: string
) {
  const normalized = orderNumber.trim().toUpperCase();
  const result = await prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({
      where: { orderNumber: normalized },
      include: { delivery: true },
    });
    if (!order) {
      throw new DeliveryAccessError("Commande introuvable.", 404);
    }
    if (order.userId !== userId) {
      throw new DeliveryAccessError(
        "Seul le client propriétaire de cette commande peut confirmer sa réception.",
        403
      );
    }
    if (order.status === OrderStatus.CANCELLED) {
      throw new DeliveryAccessError(
        "Impossible de confirmer la réception d'une commande annulée.",
        409
      );
    }

    const updatedOrder = await tx.order.update({
      where: { id: order.id },
      data: { status: OrderStatus.DELIVERED },
    });

    if (order.delivery) {
      const history = parseTrackingHistory(order.delivery.trackingHistory);
      const confirmationNote =
        note?.trim() || "Réception confirmée par le client.";
      await tx.delivery.update({
        where: { id: order.delivery.id },
        data: {
          status: DeliveryStatus.DELIVERED,
          deliveredAt: new Date(),
          confirmationNote,
          trackingHistory: [
            ...history,
            {
              status: DeliveryStatus.DELIVERED,
              at: new Date().toISOString(),
              note: confirmationNote,
            },
          ] as unknown as Prisma.InputJsonValue,
        },
      });
    }

    await tx.auditLog.create({
      data: {
        actorId: userId,
        action: "CUSTOMER_RECEIPT_CONFIRMED",
        entity: "Order",
        entityId: order.id,
        metadata: { orderNumber: order.orderNumber },
      },
    });

    return updatedOrder;
  }, TX_OPTIONS);

  await awardLoyaltyForConfirmedOrder(result.id).catch((err) =>
    console.error("Loyalty award on receipt error:", err)
  );

  getRealtimeTransport().publishOrderUpdate({
    type: "ORDER_UPDATED",
    orderNumber: result.orderNumber,
    orderStatus: result.status,
    deliveryStatus: DeliveryStatus.DELIVERED,
    timestamp: new Date().toISOString(),
  });

  return result;
}
