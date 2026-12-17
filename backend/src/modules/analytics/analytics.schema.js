import { z } from "zod";

const dateRangeQuery = z.object({
  from: z.string().optional(),
  to: z.string().optional(),
});

export const utmAnalyticsSchema = {
  query: dateRangeQuery.extend({
    groupBy: z.enum(["utmSource", "utmCampaign", "utmContent"]).default("utmCampaign"),
  }),
};

export const dateRangeOnlySchema = {
  query: dateRangeQuery,
};
