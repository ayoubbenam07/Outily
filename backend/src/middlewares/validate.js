import { ZodError } from "zod";
import { AppError } from "../utils/AppError.js";

/**
 * Validates request body, query, and/or params against Zod schemas.
 * Stores validated data on `req.validated = { body, query, params }`
 * and also updates `req.body` and `req.params` when present.
 * (In Express 5, `req.query` is read-only getter, so controllers should read `req.validated.query`).
 *
 * @param {{ body?: import("zod").ZodTypeAny, query?: import("zod").ZodTypeAny, params?: import("zod").ZodTypeAny }} schemas
 */
export function validate(schemas) {
  return async (req, _res, next) => {
    try {
      req.validated = req.validated || {};

      if (schemas.params) {
        const parsedParams = await schemas.params.parseAsync(req.params);
        req.validated.params = parsedParams;
        req.params = parsedParams;
      }

      if (schemas.query) {
        const parsedQuery = await schemas.query.parseAsync(req.query);
        req.validated.query = parsedQuery;
      }

      if (schemas.body) {
        const parsedBody = await schemas.body.parseAsync(req.body);
        req.validated.body = parsedBody;
        req.body = parsedBody;
      }

      next();
    } catch (err) {
      if (err instanceof ZodError) {
        const details = err.issues.map((issue) => ({
          path: issue.path.join("."),
          message: issue.message,
        }));
        return next(
          new AppError(400, "VALIDATION_ERROR", "Données de requête invalides.", details)
        );
      }
      next(err);
    }
  };
}
