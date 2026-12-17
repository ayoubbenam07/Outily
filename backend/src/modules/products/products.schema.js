import { z } from "zod";

const bundleInputSchema = z.object({
  id: z.string().optional(),
  labelFr: z.string().trim().min(1),
  labelAr: z.string().trim().optional().nullable(),
  quantity: z.coerce.number().int().min(1),
  priceDzd: z.coerce.number().int().min(0),
  freeStopDesk: z.boolean().default(false),
  freeHome: z.boolean().default(false),
  isPopular: z.boolean().default(false),
  sortOrder: z.coerce.number().int().default(0),
});

export const productIdParamSchema = {
  params: z.object({
    id: z.string().min(1),
  }),
};

export const createProductSchema = {
  body: z.object({
    slug: z.string().trim().min(2).max(120),
    sku: z.string().trim().min(2).max(60),
    titleFr: z.string().trim().min(2).max(200),
    titleAr: z.string().trim().max(200).optional().nullable(),
    category: z.string().trim().min(1).max(60),
    useCases: z.array(z.string().trim()).default([]),
    descriptionFr: z.string().optional().nullable(),
    descriptionAr: z.string().optional().nullable(),
    priceDzd: z.coerce.number().int().min(0),
    compareAtDzd: z.coerce.number().int().min(0).optional().nullable(),
    costDzd: z.coerce.number().int().min(0),
    packagingCostDzd: z.coerce.number().int().min(0).default(50),
    stock: z.coerce.number().int().min(0).default(0),
    lowStockThreshold: z.coerce.number().int().min(0).default(10),
    status: z.enum(["ACTIVE", "DRAFT", "OUT_OF_STOCK", "ARCHIVED"]).default("DRAFT"),
    adFocusMode: z.boolean().default(true),
    imagesJson: z.array(z.any()).default([]),
    specsJson: z.array(z.any()).optional().nullable(),
    boxContentsJson: z.array(z.string()).optional().nullable(),
    faqJson: z.array(z.any()).optional().nullable(),
    bundles: z.array(bundleInputSchema).default([]),
  }),
};

export const updateProductSchema = {
  params: z.object({ id: z.string().min(1) }),
  body: createProductSchema.body.partial(),
};

export const adjustStockSchema = {
  params: z.object({ id: z.string().min(1) }),
  body: z.object({
    mode: z.enum(["SET", "INCREMENT", "DECREMENT"]),
    quantity: z.coerce.number().int().min(0),
    reason: z.string().trim().max(300).optional(),
  }),
};
