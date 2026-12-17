import { asyncHandler } from "../../utils/asyncHandler.js";
import { sendCreated, sendPaginated, sendSuccess } from "../../utils/apiResponse.js";
import * as storeService from "./store.service.js";

export const listProducts = asyncHandler(async (req, res) => {
  const result = await storeService.listPublicProducts(req.validated.query);
  return sendPaginated(res, result.items, {
    page: result.page,
    limit: result.limit,
    total: result.total,
  });
});

export const getProductBySlug = asyncHandler(async (req, res) => {
  const product = await storeService.getPublicProductBySlug(req.params.slug);
  return sendSuccess(res, product);
});

export const listWilayas = asyncHandler(async (_req, res) => {
  const wilayas = await storeService.listPublicWilayas();
  return sendSuccess(res, wilayas);
});

export const createOrder = asyncHandler(async (req, res) => {
  const ipAddress =
    (req.headers["x-forwarded-for"]?.toString().split(",")[0] || req.ip || "").trim() || null;
  const userAgent = req.headers["user-agent"] || null;

  const order = await storeService.createPublicOrder(req.body, { ipAddress, userAgent });
  return sendCreated(res, order);
});

export const trackOrder = asyncHandler(async (req, res) => {
  const tracking = await storeService.trackPublicOrder(req.validated.query);
  return sendSuccess(res, tracking);
});

export const getSettings = asyncHandler(async (_req, res) => {
  const settings = await storeService.getPublicSettings();
  return sendSuccess(res, settings);
});
