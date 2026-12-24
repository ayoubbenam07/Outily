import { z } from "zod";
import { normalizeDzPhone } from "@/lib/utils";

export const dzPhoneSchema = z
  .string()
  .min(1, "Numéro de téléphone requis")
  .transform((val) => normalizeDzPhone(val))
  .refine((val) => /^(05|06|07)\d{8}$/.test(val), {
    message: "Numéro algérien invalide (ex: 0550 12 34 56)",
  });

export const codOrderSchema = z
  .object({
    customerName: z
      .string()
      .trim()
      .min(2, "Nom complet requis (min. 2 caractères)")
      .max(100),
    customerPhone: dzPhoneSchema,
    wilayaCode: z.coerce
      .number()
      .int()
      .min(1, "Veuillez choisir votre wilaya")
      .max(58, "Wilaya invalide"),
    commune: z.string().trim().min(2, "Commune requise").max(100),
    address: z.string().trim().max(250).optional().or(z.literal("")),
    deliveryType: z.enum(["STOP_DESK", "HOME"]),
  })
  .superRefine((data, ctx) => {
    if (data.deliveryType === "HOME" && (!data.address || data.address.trim().length < 4)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["address"],
        message: "Adresse requise pour la livraison à domicile",
      });
    }
  });

export type CodOrderFormValues = z.infer<typeof codOrderSchema>;
