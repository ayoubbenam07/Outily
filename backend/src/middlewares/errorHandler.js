import { ZodError } from "zod";
import { AppError } from "../utils/AppError.js";
import { sendError } from "../utils/apiResponse.js";
import { env } from "../config/env.js";

export function notFoundHandler(req, _res, next) {
  next(new AppError(404, "NOT_FOUND", `Route introuvable: ${req.method} ${req.originalUrl}`));
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, _req, res, _next) {
  if (err instanceof AppError) {
    return sendError(res, err.statusCode, err.code, err.message, err.details);
  }

  if (err instanceof ZodError) {
    const details = err.issues.map((issue) => ({
      path: issue.path.join("."),
      message: issue.message,
    }));
    return sendError(res, 400, "VALIDATION_ERROR", "Données de requête invalides.", details);
  }

  // Prisma known request errors
  if (err?.code === "P2002") {
    const target = err.meta?.target?.join(", ") || "champ unique";
    return sendError(
      res,
      409,
      "CONFLICT",
      `Une entrée avec cette valeur existe déjà (${target}).`
    );
  }

  if (err?.code === "P2025") {
    return sendError(res, 404, "NOT_FOUND", "Ressource introuvable.");
  }

  if (err?.code === "P2003") {
    return sendError(res, 400, "FOREIGN_KEY_ERROR", "Référence vers une ressource inexistante.");
  }

  // JWT errors
  if (err?.name === "JsonWebTokenError") {
    return sendError(res, 401, "UNAUTHORIZED", "Token invalide.");
  }
  if (err?.name === "TokenExpiredError") {
    return sendError(res, 401, "TOKEN_EXPIRED", "Token expiré.");
  }

  // Syntax error on malformed JSON body
  if (err?.type === "entity.parse.failed") {
    return sendError(res, 400, "INVALID_JSON", "Corps JSON malformé.");
  }

  console.error("[UnhandledError]", err);

  const message =
    env.NODE_ENV === "production"
      ? "Erreur interne du serveur."
      : err?.message || "Erreur interne du serveur.";

  return sendError(res, 500, "INTERNAL_SERVER_ERROR", message);
}
