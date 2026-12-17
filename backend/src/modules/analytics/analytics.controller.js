import { asyncHandler } from "../../utils/asyncHandler.js";
import { sendSuccess } from "../../utils/apiResponse.js";
import * as analyticsService from "./analytics.service.js";

export const getUtm = asyncHandler(async (req, res) => {
  const data = await analyticsService.getUtmAnalytics(req.validated.query);
  return sendSuccess(res, data);
});

export const getDeliveryModes = asyncHandler(async (req, res) => {
  const data = await analyticsService.getDeliveryModeAnalytics(req.validated.query);
  return sendSuccess(res, data);
});

export const getCancelReasons = asyncHandler(async (req, res) => {
  const data = await analyticsService.getCancelReasons(req.validated.query);
  return sendSuccess(res, data);
});

export const getStaffPerformance = asyncHandler(async (req, res) => {
  const data = await analyticsService.getStaffPerformance(req.validated.query);
  return sendSuccess(res, data);
});
