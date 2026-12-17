import { asyncHandler } from "../../utils/asyncHandler.js";
import { sendSuccess } from "../../utils/apiResponse.js";
import * as settingsService from "./settings.service.js";

export const listSettings = asyncHandler(async (_req, res) => {
  const data = await settingsService.listSettings();
  return sendSuccess(res, data);
});

export const upsertSettings = asyncHandler(async (req, res) => {
  const data = await settingsService.upsertSettings(req.body.settings);
  return sendSuccess(res, data);
});
