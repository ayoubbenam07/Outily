import { asyncHandler } from "../../utils/asyncHandler.js";
import { sendSuccess } from "../../utils/apiResponse.js";
import * as shippingService from "./shipping.service.js";

export const listReady = asyncHandler(async (req, res) => {
  const orders = await shippingService.listReadyToShip(req.validated.query);
  return sendSuccess(res, orders);
});

export const pushCarrier = asyncHandler(async (req, res) => {
  const result = await shippingService.pushOrdersToCarrier(req.body, req.user.id);
  return sendSuccess(res, result);
});

export const generateLabels = asyncHandler(async (req, res) => {
  const labels = await shippingService.generateLabels(req.body);
  return sendSuccess(res, labels);
});

export const carrierWebhook = asyncHandler(async (req, res) => {
  const signature =
    req.headers["x-carrier-signature"] || req.headers["x-webhook-secret"] || "";
  const result = await shippingService.handleCarrierWebhook(
    req.params.carrier,
    req.body,
    String(signature)
  );
  return sendSuccess(res, result);
});

export const listReturns = asyncHandler(async (req, res) => {
  const returns = await shippingService.listReturns(req.validated.query);
  return sendSuccess(res, returns);
});

export const resolveReturn = asyncHandler(async (req, res) => {
  const resolved = await shippingService.resolveReturn(
    req.params.orderId,
    req.body,
    req.user
  );
  return sendSuccess(res, resolved);
});
