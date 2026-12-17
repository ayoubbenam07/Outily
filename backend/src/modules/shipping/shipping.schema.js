import { z } from "zod";
import { SUPPORTED_CARRIERS } from "../../config/constants.js";

export const readyOrdersQuerySchema = {
  query: z.object({
    wilayaCode: z.coerce.number().int().min(1).max(58).optional(),
  }),
};

export const pushCarrierSchema = {
  body: z.object({
    orderIds: z.array(z.string().min(1)).min(1).max(100),
    carrierName: z.enum(SUPPORTED_CARRIERS),
  }),
};

export const labelsSchema = {
  body: z.object({
    orderIds: z.array(z.string().min(1)).min(1).max(100),
  }),
};

export const carrierWebhookSchema = {
  params: z.object({
    carrier: z.string().min(1),
  }),
  body: z.object({
    trackingCode: z.string().min(1).optional(),
    reference: z.string().min(1).optional(),
    status: z.string().min(1),
  }).refine((b) => b.trackingCode || b.reference, {
    message: "trackingCode ou reference requis.",
  }),
};

export const listReturnsSchema = {
  query: z.object({
    resolution: z.enum(["PENDING", "RESTOCKED", "DAMAGED_LOSS"]).optional(),
  }),
};

export const resolveReturnSchema = {
  params: z.object({
    orderId: z.string().min(1),
  }),
  body: z.object({
    resolution: z.enum(["RESTOCKED", "DAMAGED_LOSS"]),
    note: z.string().trim().max(500).optional(),
  }),
};
