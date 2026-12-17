import { z } from "zod";

const wilayaUpdateFields = z.object({
  homePriceDzd: z.coerce.number().int().min(0).optional(),
  stopDeskPriceDzd: z.coerce.number().int().min(0).optional(),
  returnFeeDzd: z.coerce.number().int().min(0).optional(),
  deliveryDays: z.string().trim().min(1).max(50).optional(),
  isActive: z.boolean().optional(),
  communesJson: z.array(z.string().trim().min(1)).optional(),
});

export const updateWilayaSchema = {
  params: z.object({
    code: z.coerce.number().int().min(1).max(58),
  }),
  body: wilayaUpdateFields.refine((data) => Object.keys(data).length > 0, {
    message: "Au moins un champ à mettre à jour est requis.",
  }),
};

export const bulkUpdateWilayasSchema = {
  body: z.object({
    wilayas: z
      .array(
        wilayaUpdateFields.extend({
          code: z.coerce.number().int().min(1).max(58),
        })
      )
      .min(1, "Au moins une wilaya est requise."),
  }),
};
