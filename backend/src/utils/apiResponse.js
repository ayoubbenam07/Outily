/**
 * Standard API response helpers
 * Success: { success: true, data, meta? }
 * Error: { success: false, error: { code, message, details? } }
 */

export function sendSuccess(res, data, statusCode = 200, meta = undefined) {
  const payload = { success: true, data };
  if (meta !== undefined) {
    payload.meta = meta;
  }
  return res.status(statusCode).json(payload);
}

export function sendCreated(res, data) {
  return sendSuccess(res, data, 201);
}

export function sendPaginated(res, data, { page, limit, total }) {
  const totalPages = Math.max(1, Math.ceil(total / limit));
  return sendSuccess(res, data, 200, {
    page,
    limit,
    total,
    totalPages,
  });
}

export function sendError(res, statusCode, code, message, details = undefined) {
  const errorObj = { code, message };
  if (details !== undefined) {
    errorObj.details = details;
  }
  return res.status(statusCode).json({
    success: false,
    error: errorObj,
  });
}
