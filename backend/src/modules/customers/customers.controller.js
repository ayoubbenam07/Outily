import { asyncHandler } from "../../utils/asyncHandler.js";
import { sendPaginated, sendSuccess } from "../../utils/apiResponse.js";
import * as customersService from "./customers.service.js";

export const listCustomers = asyncHandler(async (req, res) => {
  const result = await customersService.listCustomers(req.validated.query);
  return sendPaginated(res, result.items, {
    page: result.page,
    limit: result.limit,
    total: result.total,
  });
});

export const getCustomerById = asyncHandler(async (req, res) => {
  const customer = await customersService.getCustomerById(req.params.id);
  return sendSuccess(res, customer);
});

export const toggleBlacklist = asyncHandler(async (req, res) => {
  const updated = await customersService.toggleBlacklist(req.params.id, req.body);
  return sendSuccess(res, updated);
});
