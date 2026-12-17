import jwt from "jsonwebtoken";
import prisma from "../config/prisma.js";
import { env } from "../config/env.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

/**
 * Authenticates requests using a Bearer JWT access token.
 * Attaches { id, name, email, role } to `req.user`.
 */
export const authenticate = asyncHandler(async (req, _res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    throw new AppError(401, "UNAUTHORIZED", "Token d'authentification manquant.");
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    throw new AppError(401, "UNAUTHORIZED", "Token d'authentification invalide.");
  }

  let decoded;
  try {
    decoded = jwt.verify(token, env.JWT_ACCESS_SECRET);
  } catch (err) {
    if (err.name === "TokenExpiredError") {
      throw new AppError(401, "TOKEN_EXPIRED", "Session expirée, veuillez rafraîchir le token.");
    }
    throw new AppError(401, "UNAUTHORIZED", "Token invalide.");
  }

  const user = await prisma.user.findUnique({
    where: { id: decoded.sub },
    select: { id: true, name: true, email: true, role: true, isActive: true },
  });

  if (!user || !user.isActive) {
    throw new AppError(401, "UNAUTHORIZED", "Compte utilisateur introuvable ou désactivé.");
  }

  req.user = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };

  next();
});
