import { DeliveryStatus } from "@prisma/client";
import { z } from "zod";

export const courierUpdateDeliverySchema = z.object({
  status: z
    .enum([
      DeliveryStatus.PICKED_UP,
      DeliveryStatus.IN_TRANSIT,
      DeliveryStatus.DELIVERED,
      DeliveryStatus.INCIDENT,
    ])
    .optional(),
  confirmationNote: z.string().trim().max(400).optional(),
  incidentNote: z.string().trim().max(400).optional(),
  gps: z
    .object({
      lat: z.number().min(-90).max(90),
      lng: z.number().min(-180).max(180),
    })
    .optional(),
});

export const customerConfirmReceiptSchema = z.object({
  note: z.string().trim().max(300).optional(),
});

export type CourierUpdateDeliveryInput = z.infer<
  typeof courierUpdateDeliverySchema
>;
export type CustomerConfirmReceiptInput = z.infer<
  typeof customerConfirmReceiptSchema
>;
