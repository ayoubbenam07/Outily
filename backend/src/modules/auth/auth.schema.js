import { z } from "zod";

export const loginSchema = {
  body: z.object({
    email: z.string().trim().email("Email invalide."),
    password: z.string().min(6, "Mot de passe requis (min 6 caractères)."),
  }),
};
