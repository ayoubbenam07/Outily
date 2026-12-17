import { z } from "zod";

const ORDER_STATUS_VALUES = [
  "NEW",
  "ATTEMPT_1",
  "ATTEMPT_2",
  "ATTEMPT_3",
  "CALLBACK_SCHEDULED",
  "CONFIRMED",
  "SHIPPED",
  "IN_TRANSIT",
  "AT_DESK",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
  "RETURN_IN_PROGRESS",
  "RETURNED",
  "CANCELLED",
];

const CANCEL_REASON_VALUES = [
  "NO_ANSWER",
  "TOO_EXPENSIVE",
  "FAKE_NUMBER",
  "CHANGED_MIND",
  "OUT_OF_ZONE",
  "DUPLICATE",
  "OTHER",
];

export const listOrdersSchema = {
  query: z.object({
    status: z.enum([...ORDER_STATUS_VALUES, "ATTEMPTS"]).optional(),
    wilayaCode: z.coerce.number().int().min(1).max(58).optional(),
    deliveryType: z.enum(["STOP_DESK", "HOME"]).optional(),
    productId: z.string().min(1).optional(),
    utmCampaign: z.string().trim().optional(),
    isDuplicate24h: z.enum(["true", "false"]).optional(),
    isSuspectBlacklist: z.enum(["true", "false"]).optional(),
    from: z.string().optional(),
    to: z.string().optional(),
    search: z.string().trim().optional(),
    sortBy: z.enum(["createdAt", "totalDzd", "status"]).default("createdAt"),
    sortOrder: z.enum(["asc", "desc"]).default("desc"),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
  }),
};

export const orderIdParamSchema = {
  params: z.object({
    id: z.string().min(1),
  }),
};

export const createManualOrderSchema = {
  body: z.object({
    customerName: z.string().trim().min(2).max(120),
    customerPhone: z.string().trim().min(9).max(25),
    wilayaCode: z.coerce.number().int().min(1).max(58),
    commune: z.string().trim().min(2).max(100),
    address: z.string().trim().max(300).optional(),
    deliveryType: z.enum(["STOP_DESK", "HOME"]).default("STOP_DESK"),
    discountDzd: z.coerce.number().int().min(0).default(0),
    internalNotes: z.string().trim().max(500).optional(),
    items: z
      .array(
        z.object({
          productId: z.string().min(1),
          bundleId: z.string().min(1).optional().nullable(),
          quantity: z.coerce.number().int().min(1).max(50).default(1),
        })
      )
      .min(1),
  }),
};

export const updateOrderSchema = {
  params: z.object({
    id: z.string().min(1),
  }),
  body: z
    .object({
      customerName: z.string().trim().min(2).max(120).optional(),
      customerPhone: z.string().trim().min(9).max(25).optional(),
      wilayaCode: z.coerce.number().int().min(1).max(58).optional(),
      commune: z.string().trim().min(2).max(100).optional(),
      address: z.string().trim().max(300).optional().nullable(),
      deliveryType: z.enum(["STOP_DESK", "HOME"]).optional(),
      discountDzd: z.coerce.number().int().min(0).optional(),
      internalNotes: z.string().trim().max(1000).optional().nullable(),
      items: z
        .array(
          z.object({
            productId: z.string().min(1),
            bundleId: z.string().min(1).optional().nullable(),
            quantity: z.coerce.number().int().min(1).max(50).default(1),
          })
        )
        .min(1)
        .optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
      message: "Au moins un champ à modifier est requis.",
    }),
};

export const updateOrderStatusSchema = {
  params: z.object({
    id: z.string().min(1),
  }),
  body: z.object({
    status: z.enum(ORDER_STATUS_VALUES),
    cancelReason: z.enum(CANCEL_REASON_VALUES).optional(),
    callbackAt: z.string().datetime({ offset: true }).optional(),
    note: z.string().trim().max(500).optional(),
  }),
};

export const addOrderNoteSchema = {
  params: z.object({
    id: z.string().min(1),
  }),
  body: z.object({
    note: z.string().trim().min(1, "Note requise.").max(500),
  }),
};

export const bulkStatusSchema = {
  body: z.object({
    orderIds: z.array(z.string().min(1)).min(1).max(100),
    status: z.enum(ORDER_STATUS_VALUES),
    cancelReason: z.enum(CANCEL_REASON_VALUES).optional(),
    note: z.string().trim().max(500).optional(),
  }),
};
