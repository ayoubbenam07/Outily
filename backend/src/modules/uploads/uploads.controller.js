import { AppError } from "../../utils/AppError.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { sendCreated, sendSuccess } from "../../utils/apiResponse.js";
import * as uploadsService from "./uploads.service.js";

export const getSignature = asyncHandler(async (req, res) => {
  const data = uploadsService.generateUploadSignature(req.validated.query);
  return sendSuccess(res, data);
});

export const uploadImage = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new AppError(400, "FILE_REQUIRED", "Aucun fichier image fourni (champ 'image').");
  }

  const data = await uploadsService.uploadImageBuffer(req.file.buffer, {
    folder: req.body?.folder,
  });
  return sendCreated(res, data);
});

export const deleteImage = asyncHandler(async (req, res) => {
  const data = await uploadsService.deleteImage(req.body.publicId);
  return sendSuccess(res, data);
});
