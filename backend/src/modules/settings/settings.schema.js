import { z } from "zod";

export const upsertSettingsSchema = {
  body: z.object({
    settings: z
      .array(
        z.object({
          key: z.string().trim().min(1).max(100),
          value: z.string().max(2000),
        })
      )
      .min(1),
  }),
};
