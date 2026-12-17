import { z } from "zod";

export const signatureQuerySchema = {
  query: z.object({
    folder: z.string().trim().min(1).max(100).optional(),
  }),
};

export const uploadImageBodySchema = {
  body: z.object({
    folder: z.string().trim().min(1).max(100).optional(),
  }),
};

export const deleteImageSchema = {
  body: z.object({
    publicId: z.string().trim().min(1, "publicId requis."),
  }),
};
