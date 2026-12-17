import { AppError } from "../utils/AppError.js";

/**
 * Role-Based Access Control middleware.
 * Usage: requireRole("ADMIN") or requireRole("ADMIN", "CONFIRMATEUR")
 *
 * @param  {...string} allowedRoles
 */
export function requireRole(...allowedRoles) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new AppError(401, "UNAUTHORIZED", "Authentification requise."));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new AppError(403, "FORBIDDEN", "Vous n'avez pas les permissions nécessaires pour cette action.")
      );
    }

    next();
  };
}
