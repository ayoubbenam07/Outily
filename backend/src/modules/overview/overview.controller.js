import { asyncHandler } from "../../utils/asyncHandler.js";
import { sendSuccess } from "../../utils/apiResponse.js";
import * as overviewService from "./overview.service.js";

export const getKpis = asyncHandler(async (req, res) => {
  const data = await overviewService.getKpis(req.validated.query, req.user.role);
  return sendSuccess(res, data);
});

export const getFunnelChart = asyncHandler(async (req, res) => {
  const data = await overviewService.getFunnelChart(req.validated.query);
  return sendSuccess(res, data);
});

export const getActionQueue = asyncHandler(async (_req, res) => {
  const data = await overviewService.getActionQueue();
  return sendSuccess(res, data);
});

export const getTopWilayas = asyncHandler(async (req, res) => {
  const data = await overviewService.getTopWilayas(req.validated.query, req.user.role);
  return sendSuccess(res, data);
});
