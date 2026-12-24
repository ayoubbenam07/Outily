import { z } from "zod";
import { dzPhoneSchema } from "./codOrder.schema";

export const loginSchema = z.object({
  email: z.string().trim().email("Email invalide"),
  password: z.string().min(4, "Mot de passe requis"),
});
export type LoginFormValues = z.infer<typeof loginSchema>;

export const productFormSchema = z.object({
  titleFr: z.string().trim().min(2, "Titre FR requis"),
  titleAr: z.string().trim().optional().or(z.literal("")),
  slug: z
    .string()
    .trim()
    .min(2, "Slug requis")
    .regex(/^[a-z0-9-]+$/, "Slug: minuscules, chiffres et tirets uniquement"),
  sku: z.string().trim().min(2, "SKU requis"),
  category: z.string().trim().min(1, "Catégorie requise"),
  useCases: z.array(z.string()).default([]),
  descriptionFr: z.string().optional().or(z.literal("")),
  descriptionAr: z.string().optional().or(z.literal("")),
  priceDzd: z.coerce.number().int().min(100, "Prix minimum 100 DA"),
  compareAtDzd: z.coerce.number().int().optional().nullable(),
  costDzd: z.coerce.number().int().min(0).default(0),
  packagingCostDzd: z.coerce.number().int().min(0).default(50),
  stock: z.coerce.number().int().min(0).default(0),
  lowStockThreshold: z.coerce.number().int().min(0).default(10),
  status: z.enum(["ACTIVE", "DRAFT", "OUT_OF_STOCK", "ARCHIVED"]).default("DRAFT"),
  adFocusMode: z.boolean().default(true),
});
export type ProductFormValues = z.infer<typeof productFormSchema>;

export const adSpendSchema = z.object({
  date: z.string().min(1, "Date requise"),
  platform: z.enum(["META", "TIKTOK", "OTHER"]).default("META"),
  productId: z.string().optional().or(z.literal("")),
  campaignName: z.string().optional().or(z.literal("")),
  amountForeign: z.coerce.number().positive("Montant requis"),
  currency: z.enum(["USD", "EUR", "DZD"]).default("USD"),
  exchangeRate: z.coerce.number().positive("Taux requis"),
  notes: z.string().optional().or(z.literal("")),
});
export type AdSpendFormValues = z.infer<typeof adSpendSchema>;

export const payoutSchema = z.object({
  carrierName: z.string().min(1, "Transporteur requis"),
  periodStart: z.string().min(1, "Date début requise"),
  periodEnd: z.string().min(1, "Date fin requise"),
  expectedDzd: z.coerce.number().int().min(0),
  receivedDzd: z.coerce.number().int().min(0).default(0),
  status: z.enum(["PENDING", "PARTIAL", "RECONCILED"]).default("PENDING"),
  reference: z.string().optional().or(z.literal("")),
  notes: z.string().optional().or(z.literal("")),
});
export type PayoutFormValues = z.infer<typeof payoutSchema>;

export const manualOrderSchema = z.object({
  customerName: z.string().trim().min(2, "Nom requis"),
  customerPhone: dzPhoneSchema,
  wilayaCode: z.coerce.number().int().min(1).max(58),
  commune: z.string().trim().min(2, "Commune requise"),
  address: z.string().optional().or(z.literal("")),
  deliveryType: z.enum(["STOP_DESK", "HOME"]).default("STOP_DESK"),
  productId: z.string().min(1, "Produit requis"),
  bundleId: z.string().optional().or(z.literal("")),
  quantity: z.coerce.number().int().min(1).default(1),
  internalNotes: z.string().optional().or(z.literal("")),
});
export type ManualOrderFormValues = z.infer<typeof manualOrderSchema>;
