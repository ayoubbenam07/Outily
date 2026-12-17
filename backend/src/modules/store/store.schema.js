import { z } from "zod";

export const listStoreProductsSchema = {
  query: z.object({
    category: z.string().trim().optional(),
    useCase: z.string().trim().optional(),
    search: z.string().trim().optional(),
    sort: z.enum(["popular", "price_asc", "price_desc", "newest"]).default("popular"),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(12),
  }),
};

export const getStoreProductBySlugSchema = {
  params: z.object({
    slug: z.string().trim().min(1),
  }),
};

export const createStoreOrderSchema = {
  body: z.object({
    customerName: z.string().trim().min(2, "Nom complet requis.").max(120),
    customerPhone: z.string().trim().min(9, "Numéro de téléphone requis.").max(25),
    wilayaCode: z.coerce.number().int().min(1).max(58),
    commune: z.string().trim().min(2, "Commune requise.").max(100),
    address: z.string().trim().max(300).optional(),
    deliveryType: z.enum(["STOP_DESK", "HOME"]).default("STOP_DESK"),
    items: z
      .array(
        z.object({
          productId: z.string().min(1),
          bundleId: z.string().min(1).optional().nullable(),
          quantity: z.coerce.number().int().min(1).max(20).default(1),
        })
      )
      .min(1, "Au moins un produit est requis."),
    utmSource: z.string().trim().max(100).optional().nullable(),
    utmMedium: z.string().trim().max(100).optional().nullable(),
    utmCampaign: z.string().trim().max(150).optional().nullable(),
    utmContent: z.string().trim().max(150).optional().nullable(),
  }),
};

export const trackOrderSchema = {
  query: z.object({
    ref: z.string().trim().min(3, "Référence commande requise."),
    phone: z.string().trim().min(4, "Téléphone ou 4 derniers chiffres requis."),
  }),
};
