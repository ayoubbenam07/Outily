import { z } from "zod";

export const pnlQuerySchema = {
  query: z.object({
    from: z.string().optional(),
    to: z.string().optional(),
    productId: z.string().min(1).optional(),
  }),
};

export const adSpendQuerySchema = {
  query: z.object({
    from: z.string().optional(),
    to: z.string().optional(),
    platform: z.enum(["META", "TIKTOK", "OTHER"]).optional(),
    productId: z.string().min(1).optional(),
  }),
};

export const createAdSpendSchema = {
  body: z.object({
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date au format YYYY-MM-DD requise."),
    platform: z.enum(["META", "TIKTOK", "OTHER"]).default("META"),
    productId: z.string().min(1).optional().nullable(),
    campaignName: z.string().trim().max(150).optional().nullable(),
    amountForeign: z.coerce.number().positive(),
    currency: z.enum(["USD", "EUR", "DZD"]).default("USD"),
    exchangeRate: z.coerce.number().positive(),
    notes: z.string().trim().max(500).optional().nullable(),
  }),
};

export const updateAdSpendSchema = {
  params: z.object({ id: z.string().min(1) }),
  body: createAdSpendSchema.body.partial(),
};

export const idParamSchema = {
  params: z.object({ id: z.string().min(1) }),
};

export const createPayoutSchema = {
  body: z.object({
    carrierName: z.string().trim().min(2).max(50),
    periodStart: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    periodEnd: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    expectedDzd: z.coerce.number().int().min(0).optional(),
    notes: z.string().trim().max(500).optional().nullable(),
  }),
};

export const updatePayoutSchema = {
  params: z.object({ id: z.string().min(1) }),
  body: z.object({
    receivedDzd: z.coerce.number().int().min(0),
    reference: z.string().trim().max(120).optional().nullable(),
    paidAt: z.string().datetime({ offset: true }).optional().nullable(),
    notes: z.string().trim().max(500).optional().nullable(),
  }),
};

export const expensesQuerySchema = {
  query: z.object({
    from: z.string().optional(),
    to: z.string().optional(),
    category: z.string().trim().optional(),
  }),
};

export const createExpenseSchema = {
  body: z.object({
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    category: z.string().trim().min(1).max(60),
    description: z.string().trim().min(1).max(300),
    amountDzd: z.coerce.number().int().min(0),
  }),
};

export const updateExpenseSchema = {
  params: z.object({ id: z.string().min(1) }),
  body: createExpenseSchema.body.partial(),
};
