import { z } from "zod";

const dateRangeQuery = z.object({
  from: z.string().datetime({ offset: true }).or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)).optional(),
  to: z.string().datetime({ offset: true }).or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)).optional(),
});

export const kpisQuerySchema = {
  query: dateRangeQuery.extend({
    compare: z.enum(["true", "false"]).optional().default("false"),
  }),
};

export const funnelChartQuerySchema = {
  query: dateRangeQuery.extend({
    granularity: z.enum(["day", "week"]).optional().default("day"),
  }),
};

export const topWilayasQuerySchema = {
  query: dateRangeQuery.extend({
    limit: z.coerce.number().int().min(1).max(58).optional().default(10),
  }),
};
