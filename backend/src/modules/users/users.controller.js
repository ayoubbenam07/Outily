import { asyncHandler } from "../../utils/asyncHandler.js";
import { sendCreated, sendSuccess } from "../../utils/apiResponse.js";
import * as usersService from "./users.service.js";

export const listUsers = asyncHandler(async (_req, res) => {
  const users = await usersService.listUsers();
  return sendSuccess(res, users);
});

export const createUser = asyncHandler(async (req, res) => {
  const user = await usersService.createUser(req.body);
  return sendCreated(res, user);
});

export const updateUser = asyncHandler(async (req, res) => {
  const user = await usersService.updateUser(req.params.id, req.body);
  return sendSuccess(res, user);
});
