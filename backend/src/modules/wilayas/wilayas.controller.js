import { asyncHandler } from "../../utils/asyncHandler.js";
import { sendSuccess } from "../../utils/apiResponse.js";
import * as wilayasService from "./wilayas.service.js";

export const listAll = asyncHandler(async (_req, res) => {
  const wilayas = await wilayasService.listAllWilayas();
  return sendSuccess(res, wilayas);
});

export const updateOne = asyncHandler(async (req, res) => {
  const wilaya = await wilayasService.updateWilaya(req.params.code, req.body);
  return sendSuccess(res, wilaya);
});

export const bulkUpdate = asyncHandler(async (req, res) => {
  const updated = await wilayasService.bulkUpdateWilayas(req.body.wilayas);
  return sendSuccess(res, updated);
});
