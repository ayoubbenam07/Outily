import { z } from "zod";

export const listCustomersSchema = {
  query: z.object({
    search: z.string().trim().optional(),
    wilayaCode: z.coerce.number().int().min(1).max(58).optional(),
    isBlacklisted: z.enum(["true", "false"]).optional(),
    minReturns: z.coerce.number().int().min(0).optional(),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
  }),
};

export const customerIdParamSchema = {
  params: z.object({ id: z.string().min(1) }),
};

export const toggleBlacklistSchema = {
  params: z.object({ id: z.string().min(1) }),
  body: z.object({
    isBlacklisted: z.boolean(),
    notes: z.string().trim().max(500).optional().nullable(),
  }),
};
