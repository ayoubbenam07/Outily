import { z } from "zod";

export const createUserSchema = {
  body: z.object({
    name: z.string().trim().min(2, "Nom requis (min 2 caractères).").max(100),
    email: z.string().trim().email("Email invalide."),
    password: z.string().min(8, "Mot de passe requis (min 8 caractères)."),
    role: z.enum(["ADMIN", "CONFIRMATEUR"]).default("CONFIRMATEUR"),
  }),
};

export const updateUserSchema = {
  params: z.object({
    id: z.string().min(1),
  }),
  body: z
    .object({
      name: z.string().trim().min(2).max(100).optional(),
      role: z.enum(["ADMIN", "CONFIRMATEUR"]).optional(),
      password: z.string().min(8).optional(),
      isActive: z.boolean().optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
      message: "Au moins un champ à mettre à jour est requis.",
    }),
};
